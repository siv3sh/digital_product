import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  computeVendorStatus,
  daysUntil,
  formatCurrency,
  recomputeDashboard,
  redactForShare,
  selectComingDue,
  serializeVendor,
} from "./format";
import { canCreateBudget } from "./constants";
import type { VendorSummary } from "../types";

const now = new Date(2026, 7, 14);

function vendor(overrides: Partial<VendorSummary> = {}): VendorSummary {
  return {
    _id: "v1",
    budgetId: "b1",
    categoryId: "c1",
    name: "Venue",
    quotedAmount: 1000,
    depositPaid: 200,
    balanceDue: 800,
    dueDate: "2026-08-20T00:00:00.000Z",
    status: "booked",
    ...overrides,
  };
}

describe("daysUntil", () => {
  it("returns 0 for today", () => {
    assert.equal(daysUntil(new Date(2026, 7, 14), now), 0);
  });

  it("returns positive days for future dates", () => {
    assert.equal(daysUntil(new Date(2026, 7, 16), now), 2);
  });

  it("returns negative days for past dates", () => {
    assert.equal(daysUntil(new Date(2026, 7, 10), now), -4);
  });
});

describe("computeVendorStatus", () => {
  it("marks paid when balance is zero", () => {
    assert.equal(computeVendorStatus("booked", null, 0, now), "paid");
  });

  it("keeps paid even with a past due date", () => {
    assert.equal(
      computeVendorStatus("paid", new Date(2026, 7, 1), 0, now),
      "paid"
    );
  });

  it("marks overdue when due date is past and balance remains", () => {
    assert.equal(
      computeVendorStatus("booked", new Date(2026, 7, 1), 500, now),
      "overdue"
    );
  });

  it("keeps booked when due date is in the future", () => {
    assert.equal(
      computeVendorStatus("booked", new Date(2026, 8, 1), 500, now),
      "booked"
    );
  });
});

describe("selectComingDue", () => {
  it("includes overdue and due-soon balances, sorted by date", () => {
    const overdue = vendor({
      _id: "overdue",
      dueDate: "2026-08-01T00:00:00.000Z",
      status: "overdue",
    });
    const soon = vendor({
      _id: "soon",
      dueDate: "2026-08-20T00:00:00.000Z",
    });
    const later = vendor({
      _id: "later",
      dueDate: "2026-10-01T00:00:00.000Z",
    });
    const paid = vendor({
      _id: "paid",
      balanceDue: 0,
      dueDate: "2026-08-15T00:00:00.000Z",
      status: "paid",
    });
    const noDate = vendor({ _id: "nodate", dueDate: null });

    const result = selectComingDue(
      [later, paid, soon, overdue, noDate],
      30,
      now
    );

    assert.deepEqual(
      result.map((v) => v._id),
      ["overdue", "soon"]
    );
  });

  it("includes a due date exactly 30 days ahead", () => {
    const edge = vendor({
      _id: "edge",
      dueDate: "2026-09-13T00:00:00.000Z",
    });
    const result = selectComingDue([edge], 30, now);
    assert.deepEqual(
      result.map((v) => v._id),
      ["edge"]
    );
  });

  it("treats date-only ISO strings as calendar dates", () => {
    const iso = vendor({
      _id: "iso",
      dueDate: "2026-08-14T00:00:00.000Z",
    });
    assert.equal(daysUntil(iso.dueDate!, now), 0);
  });
});

describe("serializeVendor", () => {
  it("computes overdue status and ISO due date", () => {
    const summary = serializeVendor(
      {
        _id: { toString: () => "abc" },
        budgetId: { toString: () => "b1" },
        categoryId: { toString: () => "c1" },
        name: "Florist",
        quotedAmount: 800,
        depositPaid: 100,
        balanceDue: 700,
        dueDate: new Date(2026, 7, 1),
        status: "booked",
      },
      now
    );

    assert.equal(summary._id, "abc");
    assert.equal(summary.status, "overdue");
    assert.equal(summary.dueDate, new Date(2026, 7, 1).toISOString());
  });
});

describe("formatCurrency", () => {
  it("groups INR with lakh/crore separators by default", () => {
    const formatted = formatCurrency(150000, "INR", "indian");
    assert.ok(formatted.includes("1,50,000"), formatted);
    assert.ok(formatted.includes("₹") || formatted.includes("INR"), formatted);
  });

  it("groups a crore with Indian separators", () => {
    const formatted = formatCurrency(10000000, "INR", "indian");
    assert.ok(formatted.includes("1,00,00,000"), formatted);
  });

  it("uses western grouping for the international toggle", () => {
    const formatted = formatCurrency(150000, "INR", "international");
    assert.ok(formatted.includes("150,000"), formatted);
    assert.equal(formatted.includes("1,50,000"), false);
  });
});

describe("canCreateBudget", () => {
  it("allows a free user to create their first budget", () => {
    assert.equal(canCreateBudget("free", 0), true);
  });

  it("rejects a second budget on the free plan", () => {
    assert.equal(canCreateBudget("free", 1), false);
  });

  it("allows pro users to create additional budgets", () => {
    assert.equal(canCreateBudget("pro", 3), true);
  });
});

describe("recomputeDashboard", () => {
  it("totals spent from deposits and remaining from the budget", () => {
    const data = recomputeDashboard(
      {
        _id: "b1",
        title: "Test",
        totalBudget: 500000,
        currency: "INR",
        weddingDate: null,
        guestCount: 100,
        shareToken: "tok",
      },
      [{ _id: "c1", name: "Venue", allocatedAmount: 200000, sortOrder: 0 }],
      [
        vendor({
          categoryId: "c1",
          depositPaid: 50000,
          quotedAmount: 150000,
          balanceDue: 100000,
        }),
      ],
      "indian",
      now
    );

    assert.equal(data.totals.spent, 50000);
    assert.equal(data.totals.remaining, 450000);
    assert.equal(data.categories[0]?.spent, 50000);
    assert.equal(data.numberFormat, "indian");
  });
});

describe("redactForShare", () => {
  it("strips contacts, notes, and the share token", () => {
    const data = recomputeDashboard(
      {
        _id: "b1",
        title: "Test",
        totalBudget: 500000,
        currency: "INR",
        weddingDate: null,
        guestCount: 100,
        shareToken: "secret-token",
      },
      [{ _id: "c1", name: "Venue", allocatedAmount: 200000, sortOrder: 0 }],
      [
        vendor({
          contactName: "Priya",
          contactPhone: "999",
          contactEmail: "a@b.com",
          notes: "private",
        }),
      ],
      "indian",
      now
    );

    const shared = redactForShare(data);
    assert.equal(shared.budget.shareToken, "");
    assert.equal(shared.vendors[0]?.contactName, undefined);
    assert.equal(shared.vendors[0]?.notes, undefined);
    assert.equal(shared.vendors[0]?.name, "Venue");
  });
});
