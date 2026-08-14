import { NextResponse } from "next/server";
import { customAlphabet } from "nanoid";
import { requireAuth } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { STRIPE_PRO_PRODUCT_NAME, STRIPE_PRO_UNIT_AMOUNT } from "@/lib/constants";

const integrationSuffix = customAlphabet("abcdefghijklmnopqrstuvwxyz", 8);

export async function POST() {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: "Payments are not configured yet." },
      { status: 503 }
    );
  }

  await connectDB();
  const user = await User.findById(session.user.id);
  if (!user) {
    return NextResponse.json({ error: "Account not found." }, { status: 404 });
  }

  if (user.plan === "pro") {
    return NextResponse.json({ error: "You already have Pro." }, { status: 409 });
  }

  const origin = process.env.NEXTAUTH_URL?.replace(/\/$/, "");
  if (!origin) {
    return NextResponse.json(
      { error: "Payments are not configured yet." },
      { status: 503 }
    );
  }

  try {
    const stripe = getStripe();
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      client_reference_id: session.user.id,
      ...(user.stripeCustomerId
        ? { customer: user.stripeCustomerId }
        : {
            ...(session.user.email ? { customer_email: session.user.email } : {}),
            customer_creation: "always" as const,
          }),
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: STRIPE_PRO_UNIT_AMOUNT,
            product_data: {
              name: STRIPE_PRO_PRODUCT_NAME,
              description: "One-time unlock for upcoming Pro tools (CSV/PDF export).",
            },
          },
        },
      ],
      metadata: { userId: session.user.id },
      success_url: `${origin}/upgrade/success`,
      cancel_url: `${origin}/`,
      integration_identifier: `the-ledger-pro-${integrationSuffix()}`,
    });

    if (!checkoutSession.url) {
      return NextResponse.json(
        { error: "Could not start checkout. Try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({ url: checkoutSession.url });
  } catch {
    return NextResponse.json(
      { error: "Could not start checkout. Try again." },
      { status: 500 }
    );
  }
}
