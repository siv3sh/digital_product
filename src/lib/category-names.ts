import mongoose from "mongoose";
import { Category } from "@/models/Category";

export async function categoryNameTaken(
  budgetId: mongoose.Types.ObjectId,
  name: string,
  exceptId?: string
): Promise<boolean> {
  const rows = await Category.find({ budgetId }).select("_id name").lean();
  const needle = name.trim().toLowerCase();
  return rows.some((row) => {
    if (exceptId && row._id.toString() === exceptId) return false;
    return row.name.trim().toLowerCase() === needle;
  });
}
