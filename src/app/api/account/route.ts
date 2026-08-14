import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Budget } from "@/models/Budget";
import { Category } from "@/models/Category";
import { Vendor } from "@/models/Vendor";
import {
  accountSettingsSchema,
  deleteAccountSchema,
  firstZodError,
} from "@/lib/validations";

export async function GET() {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const user = await User.findById(session.user.id).lean();
    if (!user) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    return NextResponse.json({
      email: user.email,
      name: user.name,
      plan: user.plan === "pro" ? "pro" : "free",
      numberFormat: user.numberFormat === "international" ? "international" : "indian",
    });
  } catch {
    return NextResponse.json(
      { error: "Could not load account. Check your connection and try again." },
      { status: 503 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = accountSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: firstZodError(parsed.error) },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await User.findByIdAndUpdate(
      session.user.id,
      { numberFormat: parsed.data.numberFormat },
      { new: true }
    ).lean();

    if (!user) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    return NextResponse.json({
      email: user.email,
      name: user.name,
      plan: user.plan === "pro" ? "pro" : "free",
      numberFormat: user.numberFormat,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not update settings." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = deleteAccountSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: firstZodError(parsed.error) },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await User.findById(session.user.id);
    if (!user) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    const confirm = parsed.data.confirm.trim();
    const emailOk = confirm.toLowerCase() === user.email.toLowerCase();
    const phraseOk = confirm === "DELETE";
    if (!emailOk && !phraseOk) {
      return NextResponse.json(
        { error: "Type DELETE or your account email to confirm." },
        { status: 400 }
      );
    }

    const budgets = await Budget.find({ userId: user._id }).select("_id").lean();
    const budgetIds = budgets.map((b) => b._id);

    await Promise.all([
      Vendor.deleteMany({ budgetId: { $in: budgetIds } }),
      Category.deleteMany({ budgetId: { $in: budgetIds } }),
      Budget.deleteMany({ userId: user._id }),
      User.deleteOne({ _id: user._id }),
    ]);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Could not delete account." },
      { status: 500 }
    );
  }
}
