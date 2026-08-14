import { NextRequest, NextResponse } from "next/server";
import { getBudgetByShareToken } from "@/lib/session";
import { getDashboardData } from "@/lib/dashboard";
import { redactForShare } from "@/lib/format";

type RouteParams = { params: { token: string } };

export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const budget = await getBudgetByShareToken(params.token);
    if (!budget) {
      return NextResponse.json({ error: "Shared ledger not found" }, { status: 404 });
    }

    const data = await getDashboardData(budget._id.toString());
    if (!data) {
      return NextResponse.json({ error: "Shared ledger not found" }, { status: 404 });
    }

    return NextResponse.json({ ...redactForShare(data), readOnly: true });
  } catch {
    return NextResponse.json(
      { error: "Could not load this shared ledger. Try again in a moment." },
      { status: 503 }
    );
  }
}
