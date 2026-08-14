import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Budget } from "@/models/Budget";
import mongoose from "mongoose";

export async function getSession() {
  return getServerSession(authOptions);
}

export async function requireAuth() {
  const session = await getSession();
  if (!session?.user?.id) {
    return null;
  }
  return session;
}

export async function getBudgetForUser(budgetId: string, userId: string) {
  if (!mongoose.Types.ObjectId.isValid(budgetId)) return null;
  await connectDB();
  return Budget.findOne({ _id: budgetId, userId });
}

export async function getBudgetByShareToken(shareToken: string) {
  await connectDB();
  return Budget.findOne({ shareToken });
}
