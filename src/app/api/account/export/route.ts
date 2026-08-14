import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Budget } from "@/models/Budget";
import { Category } from "@/models/Category";
import { Vendor } from "@/models/Vendor";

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

  const budgets = await Budget.find({ userId: user._id }).sort({ createdAt: -1 }).lean();
  const budgetIds = budgets.map((b) => b._id);
  const [categories, vendors] = await Promise.all([
    Category.find({ budgetId: { $in: budgetIds } }).sort({ sortOrder: 1 }).lean(),
    Vendor.find({ budgetId: { $in: budgetIds } }).lean(),
  ]);

  const payload = {
    exportedAt: new Date().toISOString(),
    user: {
      email: user.email,
      name: user.name,
      plan: user.plan,
      numberFormat: user.numberFormat === "international" ? "international" : "indian",
    },
    budgets: budgets.map((budget) => {
      const budgetId = budget._id.toString();
      const budgetCategories = categories.filter(
        (c) => c.budgetId.toString() === budgetId
      );
      const budgetVendors = vendors.filter((v) => v.budgetId.toString() === budgetId);

      return {
        title: budget.title,
        totalBudget: budget.totalBudget,
        currency: budget.currency,
        weddingDate: budget.weddingDate ? budget.weddingDate.toISOString() : null,
        guestCount: budget.guestCount,
        createdAt: budget.createdAt.toISOString(),
        categories: budgetCategories.map((c) => ({
          name: c.name,
          allocatedAmount: c.allocatedAmount,
          sortOrder: c.sortOrder,
        })),
        vendors: budgetVendors.map((v) => ({
          name: v.name,
          category:
            budgetCategories.find((c) => c._id.toString() === v.categoryId.toString())
              ?.name ?? null,
          quotedAmount: v.quotedAmount,
          depositPaid: v.depositPaid,
          balanceDue: v.balanceDue,
          dueDate: v.dueDate ? v.dueDate.toISOString() : null,
          status: v.status,
          contactName: v.contactName ?? null,
          contactPhone: v.contactPhone ?? null,
          contactEmail: v.contactEmail ?? null,
          notes: v.notes ?? null,
        })),
        payments: budgetVendors.map((v) => ({
          vendor: v.name,
          depositPaid: v.depositPaid,
          balanceDue: v.balanceDue,
          dueDate: v.dueDate ? v.dueDate.toISOString() : null,
          status: v.status,
        })),
      };
    }),
  };

  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="the-ledger-export-${date}.json"`,
    },
  });
  } catch {
    return NextResponse.json(
      { error: "Could not export your data. Check your connection and try again." },
      { status: 503 }
    );
  }
}
