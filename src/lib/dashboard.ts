import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Budget } from "@/models/Budget";
import { Category } from "@/models/Category";
import { Vendor } from "@/models/Vendor";
import { User } from "@/models/User";
import { recomputeDashboard, serializeVendor } from "@/lib/format";
import type { DashboardData, NumberFormat } from "@/types";

function normalizeNumberFormat(value: unknown): NumberFormat {
  return value === "international" ? "international" : "indian";
}

export async function getDashboardData(budgetId: string): Promise<DashboardData | null> {
  if (!mongoose.Types.ObjectId.isValid(budgetId)) return null;

  await connectDB();

  const budget = await Budget.findById(budgetId).lean();
  if (!budget) return null;

  const [categories, vendors, user] = await Promise.all([
    Category.find({ budgetId }).sort({ sortOrder: 1 }).lean(),
    Vendor.find({ budgetId }).lean(),
    User.findById(budget.userId).lean(),
  ]);

  const vendorSummaries = vendors.map((v) => serializeVendor(v));

  return recomputeDashboard(
    {
      _id: budget._id.toString(),
      title: budget.title,
      totalBudget: budget.totalBudget,
      currency: budget.currency,
      weddingDate: budget.weddingDate ? budget.weddingDate.toISOString() : null,
      guestCount: budget.guestCount,
      shareToken: budget.shareToken,
    },
    categories.map((cat) => ({
      _id: cat._id.toString(),
      name: cat.name,
      allocatedAmount: cat.allocatedAmount,
      sortOrder: cat.sortOrder,
    })),
    vendorSummaries,
    normalizeNumberFormat(user?.numberFormat)
  );
}
