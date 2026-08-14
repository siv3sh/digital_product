import { DUE_SOON_DAYS, type NumberFormat } from "@/lib/constants";
import type { CategorySummary, DashboardData, VendorStatus, VendorSummary } from "@/types";

export function localeForGrouping(grouping: NumberFormat): string {
  switch (grouping) {
    case "indian":
      return "en-IN";
    case "international":
      return "en-US";
    default: {
      const _exhaustive: never = grouping;
      return _exhaustive;
    }
  }
}

export function roundMoney(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round(amount);
}

export function parseCalendarDate(value: string | Date | null | undefined): Date | null {
  if (value == null || value === "") return null;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return new Date(
      Date.UTC(value.getFullYear(), value.getMonth(), value.getDate())
    );
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (match) {
    return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(
    Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate())
  );
}

export function calendarUtcMs(date: string | Date): number {
  if (typeof date === "string") {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(date);
    if (match) {
      return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    }
    date = new Date(date);
  }
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
}

export function formatCurrency(
  amount: number,
  currency = "INR",
  grouping: NumberFormat = "indian"
): string {
  return new Intl.NumberFormat(localeForGrouping(grouping), {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(roundMoney(amount));
}

export function formatDate(date: string | Date | null): string {
  if (!date) return "—";
  const d = new Date(calendarUtcMs(date));
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatShortDate(date: string | Date | null): string {
  if (!date) return "—";
  const d = new Date(calendarUtcMs(date));
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function daysUntil(date: string | Date, now = new Date()): number {
  return Math.round((calendarUtcMs(date) - calendarUtcMs(now)) / (1000 * 60 * 60 * 24));
}

export function computeVendorStatus(
  status: VendorStatus,
  dueDate: Date | null,
  balanceDue: number,
  now = new Date()
): VendorStatus {
  if (status === "paid" || balanceDue <= 0) return "paid";
  if (dueDate && daysUntil(dueDate, now) < 0 && balanceDue > 0) return "overdue";
  return status;
}

type VendorRecord = {
  _id: { toString(): string };
  budgetId: { toString(): string };
  categoryId: { toString(): string };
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
};

export function serializeVendor(v: VendorRecord, now = new Date()): VendorSummary {
  return {
    _id: v._id.toString(),
    budgetId: v.budgetId.toString(),
    categoryId: v.categoryId.toString(),
    name: v.name,
    quotedAmount: v.quotedAmount,
    depositPaid: v.depositPaid,
    balanceDue: v.balanceDue,
    dueDate: v.dueDate ? v.dueDate.toISOString() : null,
    status: computeVendorStatus(v.status, v.dueDate, v.balanceDue, now),
    contactName: v.contactName,
    contactPhone: v.contactPhone,
    contactEmail: v.contactEmail,
    notes: v.notes,
  };
}

export function selectComingDue(
  vendors: VendorSummary[],
  daysAhead: number,
  now = new Date()
): VendorSummary[] {
  const start = calendarUtcMs(now);
  const dueSoonLimit = start + daysAhead * 24 * 60 * 60 * 1000;

  return vendors
    .filter((v) => {
      if (v.balanceDue <= 0 || !v.dueDate) return false;
      return calendarUtcMs(v.dueDate) <= dueSoonLimit;
    })
    .sort((a, b) => {
      if (!a.dueDate || !b.dueDate) return 0;
      return calendarUtcMs(a.dueDate) - calendarUtcMs(b.dueDate);
    });
}

export function redactForShare(data: DashboardData): DashboardData {
  const strip = (v: VendorSummary): VendorSummary => ({
    ...v,
    contactName: undefined,
    contactPhone: undefined,
    contactEmail: undefined,
    notes: undefined,
  });

  return {
    ...data,
    budget: { ...data.budget, shareToken: "" },
    vendors: data.vendors.map(strip),
    comingDue: data.comingDue.map(strip),
  };
}

export function recomputeDashboard(
  budget: DashboardData["budget"],
  categories: Array<Pick<CategorySummary, "_id" | "name" | "allocatedAmount" | "sortOrder">>,
  vendors: VendorSummary[],
  numberFormat: NumberFormat,
  now = new Date()
): DashboardData {
  const categorySummaries: CategorySummary[] = categories.map((cat) => {
    const catVendors = vendors.filter((v) => v.categoryId === cat._id);
    const spent = catVendors.reduce((sum, v) => sum + v.depositPaid, 0);
    return {
      _id: cat._id,
      name: cat.name,
      allocatedAmount: cat.allocatedAmount,
      sortOrder: cat.sortOrder,
      spent,
      remaining: cat.allocatedAmount - spent,
      vendorCount: catVendors.length,
    };
  });

  const totalSpent = vendors.reduce((sum, v) => sum + v.depositPaid, 0);
  const totalAllocated = categorySummaries.reduce((sum, c) => sum + c.allocatedAmount, 0);

  return {
    budget,
    numberFormat,
    categories: categorySummaries,
    vendors,
    totals: {
      allocated: totalAllocated,
      spent: totalSpent,
      remaining: budget.totalBudget - totalSpent,
      totalBudget: budget.totalBudget,
    },
    comingDue: selectComingDue(vendors, DUE_SOON_DAYS, now),
  };
}
