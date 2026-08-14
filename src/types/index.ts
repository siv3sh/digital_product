export type VendorStatus = "quoted" | "booked" | "paid" | "overdue";

export interface CategorySummary {
  _id: string;
  name: string;
  allocatedAmount: number;
  sortOrder: number;
  spent: number;
  remaining: number;
  vendorCount: number;
}

export interface VendorSummary {
  _id: string;
  budgetId: string;
  categoryId: string;
  name: string;
  quotedAmount: number;
  depositPaid: number;
  balanceDue: number;
  dueDate: string | null;
  status: VendorStatus;
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  notes?: string;
}

export type NumberFormat = "indian" | "international";

export type PersistResult = { ok: true } | { ok: false; error: string };

export interface LedgerPersist {
  saveVendor: (args: {
    vendorId: string | null;
    body: object;
  }) => Promise<PersistResult>;
  deleteVendor: (vendorId: string) => Promise<PersistResult>;
  saveCategory: (args: {
    categoryId: string;
    body: { name: string; allocatedAmount: number };
  }) => Promise<PersistResult>;
  deleteCategory: (categoryId: string) => Promise<PersistResult>;
  addCategory: (name: string) => Promise<PersistResult>;
}

export interface DashboardData {
  budget: {
    _id: string;
    title: string;
    totalBudget: number;
    currency: string;
    weddingDate: string | null;
    guestCount: number;
    shareToken: string;
  };
  numberFormat: NumberFormat;
  categories: CategorySummary[];
  vendors: VendorSummary[];
  totals: {
    allocated: number;
    spent: number;
    remaining: number;
    totalBudget: number;
  };
  comingDue: VendorSummary[];
}
