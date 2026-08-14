import { NextRequest, NextResponse } from "next/server";
import { requireAuth, getBudgetForUser } from "@/lib/session";
import { getDashboardData } from "@/lib/dashboard";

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

    const data = await getDashboardData(params.budgetId);
    if (!data) {
      return NextResponse.json({ error: "Budget not found" }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Could not load your ledger. Check your connection and try again." },
      { status: 503 }
    );
  }
}
