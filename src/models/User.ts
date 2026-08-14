import mongoose, { Schema, models, model } from "mongoose";
import { NUMBER_FORMATS, USER_PLANS, type NumberFormat } from "@/lib/constants";

export type UserPlan = (typeof USER_PLANS)[number];

export interface IUser {
  _id: mongoose.Types.ObjectId;
  email: string;
  passwordHash: string;
  name: string;
  plan: UserPlan;
  stripeCustomerId?: string;
  numberFormat: NumberFormat;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  passwordChangedAt?: Date;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    name: { type: String, required: true, trim: true },
    plan: { type: String, enum: USER_PLANS, default: "free" },
    stripeCustomerId: { type: String },
    numberFormat: { type: String, enum: NUMBER_FORMATS, default: "indian" },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    passwordChangedAt: { type: Date, default: Date.now },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const User = models.User ?? model<IUser>("User", UserSchema);
