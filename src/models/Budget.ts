import mongoose, { Schema, models, model } from "mongoose";
import { DEFAULT_CURRENCY } from "@/lib/constants";

export interface IBudget {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  title: string;
  totalBudget: number;
  currency: string;
  weddingDate: Date | null;
  guestCount: number;
  shareToken: string;
  createdAt: Date;
}

const BudgetSchema = new Schema<IBudget>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    totalBudget: { type: Number, required: true, min: 0 },
    currency: { type: String, default: DEFAULT_CURRENCY },
    weddingDate: { type: Date, default: null },
    guestCount: { type: Number, default: 0, min: 0 },
    shareToken: { type: String, required: true, unique: true, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Budget = models.Budget ?? model<IBudget>("Budget", BudgetSchema);
