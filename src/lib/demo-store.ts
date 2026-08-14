"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createDemoDashboard } from "@/lib/demo-data";
import { computeVendorStatus, parseCalendarDate, recomputeDashboard } from "@/lib/format";
import type { DashboardData, LedgerPersist, VendorStatus, VendorSummary } from "@/types";

const SESSION_KEY = "ledger-demo-v1";
const SEEN_KEY = "ledger-demo-seen";

function readSession(): DashboardData | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DashboardData;
  } catch {
    return null;
  }
}

function writeSession(data: DashboardData) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
}

function rebuild(data: DashboardData): DashboardData {
  return recomputeDashboard(
    data.budget,
    data.categories.map((c) => ({
      _id: c._id,
      name: c.name,
      allocatedAmount: c.allocatedAmount,
      sortOrder: c.sortOrder,
    })),
    data.vendors.map((v) => ({
      ...v,
      status: computeVendorStatus(
        v.status,
        v.dueDate ? new Date(v.dueDate) : null,
        v.balanceDue
      ),
    })),
    data.numberFormat
  );
}

export function useDemoLedger() {
  const [data, setData] = useState<DashboardData>(createDemoDashboard);
  const [showSignupPrompt, setShowSignupPrompt] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const existing = readSession();
    if (existing) {
      setData(rebuild(existing));
    } else {
      const returning = localStorage.getItem(SEEN_KEY) === "1";
      const fresh = createDemoDashboard();
      writeSession(fresh);
      localStorage.setItem(SEEN_KEY, "1");
      setData(fresh);
      setShowSignupPrompt(returning);
    }
    setReady(true);
  }, []);

  const persist: LedgerPersist = useMemo(
    () => ({
      async saveVendor({ vendorId, body }) {
        const record = body as Partial<VendorSummary> & {
          status?: VendorStatus;
          dueDate?: string;
        };
        const parsedDue = parseCalendarDate(record.dueDate ?? null);
        const dueDate = parsedDue ? parsedDue.toISOString() : null;
        let result: { ok: true } | { ok: false; error: string } = { ok: true };
        setData((current) => {
          let vendors: VendorSummary[];
          if (vendorId) {
            const existing = current.vendors.find((v) => v._id === vendorId);
            const nextQuoted = Number(record.quotedAmount ?? existing?.quotedAmount ?? 0);
            const nextDeposit = Number(record.depositPaid ?? existing?.depositPaid ?? 0);
            if (nextDeposit > nextQuoted) {
              result = {
                ok: false,
                error: "Deposit cannot be more than the quoted amount",
              };
              return current;
            }
            vendors = current.vendors.map((v) =>
              v._id === vendorId
                ? {
                    ...v,
                    ...record,
                    dueDate: record.dueDate !== undefined ? dueDate : v.dueDate,
                    quotedAmount: nextQuoted,
                    depositPaid: nextDeposit,
                    balanceDue: Math.max(0, nextQuoted - nextDeposit),
                  }
                : v
            );
          } else {
            const quoted = Number(record.quotedAmount ?? 0);
            const deposit = Number(record.depositPaid ?? 0);
            if (deposit > quoted) {
              result = {
                ok: false,
                error: "Deposit cannot be more than the quoted amount",
              };
              return current;
            }
            vendors = [
              ...current.vendors,
              {
                _id: crypto.randomUUID(),
                budgetId: current.budget._id,
                categoryId: String(record.categoryId ?? current.categories[0]?._id ?? ""),
                name: String(record.name ?? "Vendor"),
                quotedAmount: quoted,
                depositPaid: deposit,
                balanceDue: Math.max(0, quoted - deposit),
                dueDate,
                status: record.status ?? "quoted",
                contactName: record.contactName,
                contactPhone: record.contactPhone,
                contactEmail: record.contactEmail,
                notes: record.notes,
              },
            ];
          }
          const next = rebuild({ ...current, vendors });
          writeSession(next);
          return next;
        });
        return result;
      },
      async deleteVendor(vendorId) {
        setData((current) => {
          const next = rebuild({
            ...current,
            vendors: current.vendors.filter((v) => v._id !== vendorId),
          });
          writeSession(next);
          return next;
        });
        return { ok: true as const };
      },
      async saveCategory({ categoryId, body }) {
        let result: { ok: true } | { ok: false; error: string } = { ok: true };
        setData((current) => {
          const taken = current.categories.some(
            (c) =>
              c._id !== categoryId &&
              c.name.trim().toLowerCase() === body.name.trim().toLowerCase()
          );
          if (taken) {
            result = { ok: false, error: "A category with that name already exists." };
            return current;
          }
          const next = rebuild({
            ...current,
            categories: current.categories.map((c) =>
              c._id === categoryId
                ? { ...c, name: body.name, allocatedAmount: body.allocatedAmount }
                : c
            ),
          });
          writeSession(next);
          return next;
        });
        return result;
      },
      async deleteCategory(categoryId) {
        let result: { ok: true } | { ok: false; error: string } = { ok: true };
        setData((current) => {
          if (current.categories.length <= 1) {
            result = { ok: false, error: "Keep at least one category." };
            return current;
          }
          const next = rebuild({
            ...current,
            categories: current.categories.filter((c) => c._id !== categoryId),
            vendors: current.vendors.filter((v) => v.categoryId !== categoryId),
          });
          writeSession(next);
          return next;
        });
        return result;
      },
      async addCategory(name) {
        let result: { ok: true } | { ok: false; error: string } = { ok: true };
        setData((current) => {
          const taken = current.categories.some(
            (c) => c.name.trim().toLowerCase() === name.trim().toLowerCase()
          );
          if (taken) {
            result = { ok: false, error: "A category with that name already exists." };
            return current;
          }
          const next = rebuild({
            ...current,
            categories: [
              ...current.categories,
              {
                _id: crypto.randomUUID(),
                name,
                allocatedAmount: 0,
                sortOrder: current.categories.length,
                spent: 0,
                remaining: 0,
                vendorCount: 0,
              },
            ],
          });
          writeSession(next);
          return next;
        });
        return result;
      },
    }),
    []
  );

  const dismissSignupPrompt = useCallback(() => setShowSignupPrompt(false), []);

  return { data, persist, showSignupPrompt, dismissSignupPrompt, ready };
}
