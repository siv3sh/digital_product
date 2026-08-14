import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { requireAuth, getBudgetForUser } from "@/lib/session";

type RouteParams = { params: { budgetId: string } };

export async function POST(_request: NextRequest, { params }: RouteParams) {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const budget = await getBudgetForUser(params.budgetId, session.user.id);
    if (!budget) {
      return NextResponse.json({ error: "Budget not found" }, { status: 404 });
    }

    budget.shareToken = nanoid(24);
    await budget.save();

    return NextResponse.json({ shareToken: budget.shareToken });
  } catch {
    return NextResponse.json(
      { error: "Could not update the share link. Try again in a moment." },
      { status: 503 }
    );
  }
}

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

    return NextResponse.json({ shareToken: budget.shareToken });
  } catch {
    return NextResponse.json(
      { error: "Could not load the share link. Try again in a moment." },
      { status: 503 }
    );
  }
}
