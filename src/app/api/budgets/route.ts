import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { requireAuth } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import { Budget } from "@/models/Budget";
import { Category } from "@/models/Category";
import { parseCalendarDate } from "@/lib/format";
import { budgetSchema, firstZodError } from "@/lib/validations";
import {
  DEFAULT_CATEGORIES,
  FREE_BUDGET_LIMIT_MESSAGE,
  canCreateBudget,
} from "@/lib/constants";
import { User } from "@/models/User";

export async function GET() {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const budgets = await Budget.find({ userId: session.user.id })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      budgets.map((b) => ({
        _id: b._id.toString(),
        title: b.title,
        totalBudget: b.totalBudget,
        currency: b.currency,
        weddingDate: b.weddingDate ? b.weddingDate.toISOString() : null,
        guestCount: b.guestCount,
        createdAt: b.createdAt.toISOString(),
      }))
    );
  } catch {
    return NextResponse.json(
      { error: "Could not load budgets. Check your connection and try again." },
      { status: 503 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = budgetSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: firstZodError(parsed.error) },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findById(session.user.id).lean();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const existingCount = await Budget.countDocuments({ userId: session.user.id });
    if (!canCreateBudget(user.plan, existingCount)) {
      return NextResponse.json(
        { error: FREE_BUDGET_LIMIT_MESSAGE },
        { status: 403 }
      );
    }

    const budget = await Budget.create({
      userId: session.user.id,
      title: parsed.data.title,
      totalBudget: parsed.data.totalBudget,
      currency: parsed.data.currency ?? "INR",
      weddingDate: parseCalendarDate(parsed.data.weddingDate),
      guestCount: parsed.data.guestCount,
      shareToken: nanoid(24),
    });

    const categoriesWithBudget = DEFAULT_CATEGORIES.map((cat) => ({
      budgetId: budget._id,
      name: cat.name,
      allocatedAmount: cat.allocatedAmount,
      sortOrder: cat.sortOrder,
    }));

    await Category.insertMany(categoriesWithBudget);

    return NextResponse.json(
      {
        _id: budget._id.toString(),
        title: budget.title,
        totalBudget: budget.totalBudget,
        currency: budget.currency,
        weddingDate: budget.weddingDate ? budget.weddingDate.toISOString() : null,
        guestCount: budget.guestCount,
        shareToken: budget.shareToken,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not create budget. Check your connection and try again." },
      { status: 500 }
    );
  }
}
