import { z } from "zod";
import { DEFAULT_CURRENCY, NUMBER_FORMATS, VENDOR_STATUSES } from "./constants";
import { roundMoney } from "./format";

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be 72 characters or fewer");

const moneyAmount = z.coerce
  .number()
  .min(0, "Amount must be zero or more")
  .finite()
  .transform(roundMoney);

export const signupSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email("Enter a valid email address"),
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required").max(72),
});

export const budgetSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  totalBudget: moneyAmount,
  currency: z.string().default(DEFAULT_CURRENCY),
  weddingDate: z.string().optional().nullable(),
  guestCount: z.coerce.number().min(0, "Guest count must be zero or more").int().default(0),
});

export const budgetPatchSchema = z.object({
  title: z.string().min(1, "Title is required").max(200).optional(),
  totalBudget: moneyAmount.optional(),
  currency: z.string().optional(),
  weddingDate: z.string().optional().nullable(),
  guestCount: z.coerce.number().min(0, "Guest count must be zero or more").int().optional(),
});

export const categorySchema = z.object({
  name: z.string().min(1, "Category name is required").max(100),
  allocatedAmount: moneyAmount.default(0),
});

export const categoryPatchSchema = z.object({
  name: z.string().min(1, "Category name is required").max(100).optional(),
  allocatedAmount: moneyAmount.optional(),
});

export const vendorFieldsSchema = z.object({
  categoryId: z.string().min(1, "Category is required"),
  name: z.string().min(1, "Vendor name is required").max(200),
  quotedAmount: moneyAmount.default(0),
  depositPaid: moneyAmount.default(0),
  balanceDue: moneyAmount.default(0),
  dueDate: z.string().optional().nullable(),
  status: z.enum(VENDOR_STATUSES).default("quoted"),
  contactName: z.string().max(100).optional(),
  contactPhone: z.string().max(40).optional(),
  contactEmail: z.string().email("Enter a valid email").optional().or(z.literal("")),
  notes: z.string().max(2000).optional(),
});

export const vendorSchema = vendorFieldsSchema.refine(
  (data) => data.depositPaid <= data.quotedAmount,
  {
    message: "Deposit cannot be more than the quoted amount",
    path: ["depositPaid"],
  }
);

export const vendorPatchSchema = z.object({
  categoryId: z.string().min(1, "Category is required").optional(),
  name: z.string().min(1, "Vendor name is required").max(200).optional(),
  quotedAmount: moneyAmount.optional(),
  depositPaid: moneyAmount.optional(),
  balanceDue: moneyAmount.optional(),
  dueDate: z.string().optional().nullable(),
  status: z.enum(VENDOR_STATUSES).optional(),
  contactName: z.string().max(100).optional(),
  contactPhone: z.string().max(40).optional(),
  contactEmail: z.string().email("Enter a valid email").optional().or(z.literal("")),
  notes: z.string().max(2000).optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Reset token is missing"),
  password: passwordSchema,
});

export const deleteAccountSchema = z.object({
  confirm: z.string().min(1, "Type DELETE or your email to confirm"),
});

export const accountSettingsSchema = z.object({
  numberFormat: z.enum(NUMBER_FORMATS),
});

export function firstZodError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Invalid input";
}
