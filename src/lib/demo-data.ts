import { computeVendorStatus, recomputeDashboard } from "@/lib/format";
import type { DashboardData, VendorSummary } from "@/types";

function isoDaysFromNow(days: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

const BUDGET_ID = "demo-budget";

function vendor(partial: Omit<VendorSummary, "budgetId" | "status"> & { status?: VendorSummary["status"] }): VendorSummary {
  const dueDate = partial.dueDate;
  return {
    ...partial,
    budgetId: BUDGET_ID,
    status: computeVendorStatus(
      partial.status ?? "quoted",
      dueDate ? new Date(dueDate) : null,
      partial.balanceDue
    ),
  };
}

export function createDemoDashboard(): DashboardData {
  const cats = [
    { _id: "cat-venue", name: "Venue", allocatedAmount: 800000, sortOrder: 0 },
    { _id: "cat-catering", name: "Catering", allocatedAmount: 1000000, sortOrder: 1 },
    { _id: "cat-photo", name: "Photography", allocatedAmount: 250000, sortOrder: 2 },
    { _id: "cat-decor", name: "Decor", allocatedAmount: 350000, sortOrder: 3 },
    { _id: "cat-attire", name: "Attire", allocatedAmount: 200000, sortOrder: 4 },
    { _id: "cat-music", name: "Music", allocatedAmount: 150000, sortOrder: 5 },
    { _id: "cat-mehendi", name: "Makeup & Mehendi", allocatedAmount: 80000, sortOrder: 6 },
    { _id: "cat-misc", name: "Misc", allocatedAmount: 120000, sortOrder: 7 },
  ];

  const vendors: VendorSummary[] = [
    vendor({
      _id: "v-leela",
      categoryId: "cat-venue",
      name: "The Leela Palace",
      quotedAmount: 750000,
      depositPaid: 300000,
      balanceDue: 450000,
      dueDate: isoDaysFromNow(14),
      status: "booked",
      contactName: "Priya Menon",
      contactPhone: "+91 98765 11122",
      contactEmail: "priya@leela.example",
    }),
    vendor({
      _id: "v-spice",
      categoryId: "cat-catering",
      name: "Spice Route Catering",
      quotedAmount: 980000,
      depositPaid: 200000,
      balanceDue: 780000,
      dueDate: isoDaysFromNow(5),
      status: "booked",
      contactName: "Arjun Sethi",
      contactEmail: "arjun@spiceroute.example",
    }),
    vendor({
      _id: "v-saffron",
      categoryId: "cat-photo",
      name: "Studio Saffron",
      quotedAmount: 240000,
      depositPaid: 240000,
      balanceDue: 0,
      dueDate: null,
      status: "paid",
      contactName: "Meera Kapoor",
    }),
    vendor({
      _id: "v-mandap",
      categoryId: "cat-decor",
      name: "Bloom & Mandap Co.",
      quotedAmount: 320000,
      depositPaid: 0,
      balanceDue: 320000,
      dueDate: null,
      status: "quoted",
      contactEmail: "hello@bloommandap.example",
    }),
    vendor({
      _id: "v-atelier",
      categoryId: "cat-attire",
      name: "Atelier Saffron Silk",
      quotedAmount: 180000,
      depositPaid: 90000,
      balanceDue: 90000,
      dueDate: isoDaysFromNow(-3),
      status: "booked",
      contactName: "Diane Wu",
      notes: "Final fitting scheduled",
    }),
    vendor({
      _id: "v-dhol",
      categoryId: "cat-music",
      name: "DJ Rohan & Dhol Ensemble",
      quotedAmount: 140000,
      depositPaid: 70000,
      balanceDue: 70000,
      dueDate: isoDaysFromNow(14),
      status: "booked",
    }),
  ];

  return recomputeDashboard(
    {
      _id: BUDGET_ID,
      title: "Ananya & Rohan — December 2026",
      totalBudget: 3500000,
      currency: "INR",
      weddingDate: new Date("2026-12-12").toISOString(),
      guestCount: 350,
      shareToken: "demo",
    },
    cats,
    vendors,
    "indian"
  );
}
