export const DEFAULT_CATEGORIES = [
  { name: "Venue", allocatedAmount: 0, sortOrder: 0 },
  { name: "Catering", allocatedAmount: 0, sortOrder: 1 },
  { name: "Photography", allocatedAmount: 0, sortOrder: 2 },
  { name: "Attire", allocatedAmount: 0, sortOrder: 3 },
  { name: "Flowers", allocatedAmount: 0, sortOrder: 4 },
  { name: "Music", allocatedAmount: 0, sortOrder: 5 },
  { name: "Stationery", allocatedAmount: 0, sortOrder: 6 },
  { name: "Misc", allocatedAmount: 0, sortOrder: 7 },
] as const;

export const VENDOR_STATUSES = ["quoted", "booked", "paid", "overdue"] as const;

export const DUE_SOON_DAYS = 30;

export const USER_PLANS = ["free", "pro"] as const;

export const NUMBER_FORMATS = ["indian", "international"] as const;

export type NumberFormat = (typeof NUMBER_FORMATS)[number];

export const DEFAULT_CURRENCY = "INR";

export const FREE_BUDGET_LIMIT = 1;

export const FREE_BUDGET_LIMIT_MESSAGE =
  "Free accounts include 1 wedding budget — upgrade for more";

export const STRIPE_PRO_UNIT_AMOUNT = 2900;
export const STRIPE_PRO_PRODUCT_NAME = "The Ledger Pro";

export function canCreateBudget(plan: string, existingCount: number): boolean {
  if (plan !== "free") return true;
  return existingCount < FREE_BUDGET_LIMIT;
}
