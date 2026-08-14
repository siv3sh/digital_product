import mongoose, { Schema, models, model } from "mongoose";
import type { VendorStatus } from "@/types";

export interface IVendor {
  _id: mongoose.Types.ObjectId;
  budgetId: mongoose.Types.ObjectId;
  categoryId: mongoose.Types.ObjectId;
  name: string;
  quotedAmount: number;
  depositPaid: number;
  balanceDue: number;
  dueDate: Date | null;
  status: VendorStatus;
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  notes?: string;
}

const VendorSchema = new Schema<IVendor>({
  budgetId: { type: Schema.Types.ObjectId, ref: "Budget", required: true, index: true },
  categoryId: { type: Schema.Types.ObjectId, ref: "Category", required: true, index: true },
  name: { type: String, required: true, trim: true },
  quotedAmount: { type: Number, default: 0, min: 0 },
  depositPaid: { type: Number, default: 0, min: 0 },
  balanceDue: { type: Number, default: 0, min: 0 },
  dueDate: { type: Date, default: null },
  status: {
    type: String,
    enum: ["quoted", "booked", "paid", "overdue"],
    default: "quoted",
  },
  contactName: { type: String, trim: true },
  contactPhone: { type: String, trim: true },
  contactEmail: { type: String, trim: true, lowercase: true },
  notes: { type: String, trim: true },
});

export const Vendor = models.Vendor ?? model<IVendor>("Vendor", VendorSchema);
