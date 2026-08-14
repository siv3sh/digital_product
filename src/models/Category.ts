import mongoose, { Schema, models, model } from "mongoose";

export interface ICategory {
  _id: mongoose.Types.ObjectId;
  budgetId: mongoose.Types.ObjectId;
  name: string;
  allocatedAmount: number;
  sortOrder: number;
}

const CategorySchema = new Schema<ICategory>({
  budgetId: { type: Schema.Types.ObjectId, ref: "Budget", required: true, index: true },
  name: { type: String, required: true, trim: true },
  allocatedAmount: { type: Number, default: 0, min: 0 },
  sortOrder: { type: Number, default: 0 },
});

export const Category = models.Category ?? model<ICategory>("Category", CategorySchema);
