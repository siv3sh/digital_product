import { NextRequest, NextResponse } from "next/server";
import { requireAuth, getBudgetForUser } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import { Budget } from "@/models/Budget";
import { Category } from "@/models/Category";
import { Vendor } from "@/models/Vendor";
import { parseCalendarDate } from "@/lib/format";
import { budgetPatchSchema, firstZodError } from "@/lib/validations";

type RouteParams = { params: { budgetId: string } };

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const budget = await getBudgetForUser(params.budgetId, session.user.id);
    if (!budget) {
      return NextResponse.json({ error: "Budget not found" }, { status: 404 });
    }

    return NextResponse.json({
      _id: budget._id.toString(),
      title: budget.title,
      totalBudget: budget.totalBudget,
      currency: budget.currency,
      weddingDate: budget.weddingDate ? budget.weddingDate.toISOString() : null,
      guestCount: budget.guestCount,
      shareToken: budget.shareToken,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not load budget. Check your connection and try again." },
      { status: 503 }
    );
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const budget = await getBudgetForUser(params.budgetId, session.user.id);
  if (!budget) {
    return NextResponse.json({ error: "Budget not found" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const parsed = budgetPatchSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: firstZodError(parsed.error) },
        { status: 400 }
      );
    }

    if (parsed.data.title !== undefined) budget.title = parsed.data.title;
    if (parsed.data.totalBudget !== undefined) budget.totalBudget = parsed.data.totalBudget;
    if (parsed.data.currency !== undefined) budget.currency = parsed.data.currency;
    if (parsed.data.weddingDate !== undefined) {
      budget.weddingDate = parseCalendarDate(parsed.data.weddingDate);
    }
    if (parsed.data.guestCount !== undefined) budget.guestCount = parsed.data.guestCount;

    await budget.save();

    return NextResponse.json({
      _id: budget._id.toString(),
      title: budget.title,
      totalBudget: budget.totalBudget,
      currency: budget.currency,
      weddingDate: budget.weddingDate ? budget.weddingDate.toISOString() : null,
      guestCount: budget.guestCount,
      shareToken: budget.shareToken,
    });
  } catch {
    return NextResponse.json({ error: "Could not update budget." }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const budget = await getBudgetForUser(params.budgetId, session.user.id);
    if (!budget) {
      return NextResponse.json({ error: "Budget not found" }, { status: 404 });
    }

    await connectDB();
    await Promise.all([
      Vendor.deleteMany({ budgetId: budget._id }),
      Category.deleteMany({ budgetId: budget._id }),
      Budget.deleteOne({ _id: budget._id }),
    ]);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Could not delete budget. Check your connection and try again." },
      { status: 503 }
    );
  }
}
