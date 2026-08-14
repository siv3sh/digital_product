import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { isStripeConfigured } from "@/lib/stripe";

export async function GET() {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const user = await User.findById(session.user.id).lean();

    return NextResponse.json({
      plan: user?.plan === "pro" ? "pro" : "free",
      enabled: isStripeConfigured(),
    });
  } catch {
    return NextResponse.json(
      { error: "Could not load billing status. Try again in a moment." },
      { status: 503 }
    );
  }
}
