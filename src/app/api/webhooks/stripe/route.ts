import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

type FulfillmentEvent =
  | "checkout.session.completed"
  | "checkout.session.async_payment_succeeded";

function isFulfillmentEvent(type: string): type is FulfillmentEvent {
  return (
    type === "checkout.session.completed" ||
    type === "checkout.session.async_payment_succeeded"
  );
}

function shouldActivatePro(
  type: FulfillmentEvent,
  checkoutSession: Stripe.Checkout.Session
) {
  switch (type) {
    case "checkout.session.completed":
      return checkoutSession.payment_status === "paid";
    case "checkout.session.async_payment_succeeded":
      return true;
    default: {
      const _exhaustive: never = type;
      return _exhaustive;
    }
  }
}

async function activatePro(checkoutSession: Stripe.Checkout.Session) {
  const userId =
    checkoutSession.client_reference_id ?? checkoutSession.metadata?.userId;
  if (!userId) return;

  const customerId =
    typeof checkoutSession.customer === "string"
      ? checkoutSession.customer
      : checkoutSession.customer?.id;

  await connectDB();
  await User.findByIdAndUpdate(userId, {
    plan: "pro",
    ...(customerId ? { stripeCustomerId: customerId } : {}),
  });
}

export async function POST(request: NextRequest) {
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: "Webhook not configured." }, { status: 400 });
  }

  const body = await request.text();

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, signature, webhookSecret);
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  if (!isFulfillmentEvent(event.type)) {
    return NextResponse.json({ received: true });
  }

  const checkoutSession = event.data.object as Stripe.Checkout.Session;
  if (shouldActivatePro(event.type, checkoutSession)) {
    await activatePro(checkoutSession);
  }

  return NextResponse.json({ received: true });
}
