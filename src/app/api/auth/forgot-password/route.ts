import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { forgotPasswordSchema, firstZodError } from "@/lib/validations";
import { generateResetToken } from "@/lib/tokens";
import { sendPasswordResetEmail } from "@/lib/email";

const RESET_TTL_MS = 60 * 60 * 1000;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = forgotPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: firstZodError(parsed.error) },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await User.findOne({ email: parsed.data.email.toLowerCase() }).select(
      "+passwordResetToken +passwordResetExpires"
    );

    if (user) {
      const { raw, hashed } = generateResetToken();
      user.passwordResetToken = hashed;
      user.passwordResetExpires = new Date(Date.now() + RESET_TTL_MS);
      await user.save();
      await sendPasswordResetEmail(user.email, raw);
    }

    return NextResponse.json({
      message: "If an account exists for that email, we sent a reset link.",
    });
  } catch {
    return NextResponse.json(
      { error: "Could not send a reset email. Try again in a moment." },
      { status: 500 }
    );
  }
}
