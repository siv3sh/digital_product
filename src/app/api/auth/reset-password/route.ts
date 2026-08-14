import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { resetPasswordSchema, firstZodError } from "@/lib/validations";
import { hashResetToken } from "@/lib/tokens";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = resetPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: firstZodError(parsed.error) },
        { status: 400 }
      );
    }

    await connectDB();
    const hashed = hashResetToken(parsed.data.token);
    const user = await User.findOne({
      passwordResetToken: hashed,
      passwordResetExpires: { $gt: new Date() },
    }).select("+passwordHash +passwordResetToken +passwordResetExpires");

    if (!user) {
      return NextResponse.json(
        { error: "This reset link is invalid or has expired. Request a new one." },
        { status: 400 }
      );
    }

    user.passwordHash = await bcrypt.hash(parsed.data.password, 12);
    user.passwordChangedAt = new Date();
    await user.save();
    await User.updateOne(
      { _id: user._id },
      { $unset: { passwordResetToken: 1, passwordResetExpires: 1 } }
    );

    return NextResponse.json({ message: "Password updated. You can sign in now." });
  } catch {
    return NextResponse.json(
      { error: "Could not reset password. Try again in a moment." },
      { status: 500 }
    );
  }
}
