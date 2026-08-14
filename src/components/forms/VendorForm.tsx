"use client";

import { useCallback, useState } from "react";
import type { VendorSummary, CategorySummary, VendorStatus, LedgerPersist } from "@/types";
import { fetchApi } from "@/lib/client-api";
import { useDialog } from "@/hooks/useDialog";

interface VendorFormProps {
  budgetId: string;
  categories: CategorySummary[];
  defaultCategoryId: string;
  vendor?: VendorSummary | null;
  persist?: LedgerPersist;
  onClose: () => void;
  onSaved: () => void;
}

export function VendorForm({
  budgetId,
  categories,
  defaultCategoryId,
  vendor,
  persist,
  onClose,
  onSaved,
}: VendorFormProps) {
  const dialogRef = useDialog(onClose);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    categoryId: vendor?.categoryId ?? defaultCategoryId,
    name: vendor?.name ?? "",
    quotedAmount: vendor?.quotedAmount ?? 0,
    depositPaid: vendor?.depositPaid ?? 0,
    dueDate: vendor?.dueDate ? vendor.dueDate.split("T")[0] : "",
    status: vendor?.status ?? "quoted",
    contactName: vendor?.contactName ?? "",
    contactPhone: vendor?.contactPhone ?? "",
    contactEmail: vendor?.contactEmail ?? "",
    notes: vendor?.notes ?? "",
  });

  const balanceDue = Math.max(0, form.quotedAmount - form.depositPaid);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");

    const body = { ...form, balanceDue };
    const result = persist
      ? await persist.saveVendor({ vendorId: vendor?._id ?? null, body })
      : await fetchApi(
          vendor
            ? `/api/budgets/${budgetId}/vendors/${vendor._id}`
            : `/api/budgets/${budgetId}/vendors`,
          vendor ? "PATCH" : "POST",
          body
        );

    if (!result.ok) {
      setError(result.error ?? "Could not save vendor.");
      setLoading(false);
      return;
    }

    onSaved();
  };

  const handleDelete = async () => {
    if (!vendor || !window.confirm("Remove this vendor from your ledger?")) return;
    if (loading) return;
    setLoading(true);
    const result = persist
      ? await persist.deleteVendor(vendor._id)
      : await fetchApi(`/api/budgets/${budgetId}/vendors/${vendor._id}`, "DELETE");
    if (result.ok) onSaved();
    else {
      setError(result.error ?? "Could not remove vendor.");
      setLoading(false);
    }
  };

  const setMoney = useCallback((field: "quotedAmount" | "depositPaid", value: number) => {
    setForm((current) => ({ ...current, [field]: value }));
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/30"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vendor-form-title"
    >
      <div ref={dialogRef} className="bg-paper w-full sm:max-w-lg sm:mx-4 max-h-[90vh] overflow-y-auto border border-ink/10 shadow-none">
        <form onSubmit={handleSubmit} className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 id="vendor-form-title" className="font-display text-xl text-ink">
              {vendor ? "Edit vendor" : "Add a vendor"}
            </h2>
            <button type="button" onClick={onClose} className="btn-ghost" aria-label="Close">
              ✕
            </button>
          </div>

          {error && <p className="error-text mb-4">{error}</p>}

          <div className="space-y-4">
            <div>
              <label htmlFor="vendor-category" className="label-text">Category</label>
              <select
                id="vendor-category"
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="input-field"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="vendor-name" className="label-text">Vendor name</label>
              <input
                id="vendor-name"
                type="text"
                required
                maxLength={200}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
                placeholder="e.g. Rosewood Manor"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="vendor-quoted" className="label-text">Quoted</label>
                <input
                  id="vendor-quoted"
                  type="number"
                  min="0"
                  value={form.quotedAmount}
                  onChange={(e) => setMoney("quotedAmount", Number(e.target.value))}
                  className="input-field ledger-mono"
                />
              </div>
              <div>
                <label htmlFor="vendor-deposit" className="label-text">Deposit</label>
                <input
                  id="vendor-deposit"
                  type="number"
                  min="0"
                  max={form.quotedAmount}
                  value={form.depositPaid}
                  onChange={(e) => setMoney("depositPaid", Number(e.target.value))}
                  className="input-field ledger-mono"
                />
              </div>
              <div>
                <label htmlFor="vendor-balance" className="label-text">Balance</label>
                <input
                  id="vendor-balance"
                  type="number"
                  readOnly
                  value={balanceDue}
                  className="input-field ledger-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="vendor-due" className="label-text">Due date</label>
                <input
                  id="vendor-due"
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label htmlFor="vendor-status" className="label-text">Status</label>
                <select
                  id="vendor-status"
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as VendorStatus })
                  }
                  className="input-field"
                >
                  <option value="quoted">Quoted</option>
                  <option value="booked">Booked</option>
                  <option value="paid">Paid</option>
                </select>
              </div>
            </div>

            <details className="group">
              <summary className="text-sm text-ink/70 cursor-pointer hover:text-ink font-sans">
                Contact details
              </summary>
              <div className="mt-3 space-y-3">
                <div>
                  <label htmlFor="vendor-contact-name" className="label-text">Contact name</label>
                  <input
                    id="vendor-contact-name"
                    type="text"
                    maxLength={100}
                    placeholder="Contact name"
                    value={form.contactName}
                    onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label htmlFor="vendor-contact-phone" className="label-text">Phone</label>
                  <input
                    id="vendor-contact-phone"
                    type="tel"
                    maxLength={40}
                    placeholder="Phone"
                    value={form.contactPhone}
                    onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label htmlFor="vendor-contact-email" className="label-text">Email</label>
                  <input
                    id="vendor-contact-email"
                    type="email"
                    placeholder="Email"
                    value={form.contactEmail}
                    onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label htmlFor="vendor-notes" className="label-text">Notes</label>
                  <textarea
                    id="vendor-notes"
                    placeholder="Notes"
                    maxLength={2000}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    className="input-field min-h-[4rem] resize-y"
                    rows={2}
                  />
                </div>
              </div>
            </details>
          </div>

          <div className="flex justify-between mt-6 pt-4 border-t border-ink/10">
            {vendor ? (
              <button
                type="button"
                onClick={handleDelete}
                disabled={loading}
                className="text-sm text-rose hover:underline font-sans"
              >
                Remove vendor
              </button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <button type="button" onClick={onClose} className="btn-secondary text-sm">
                Cancel
              </button>
              <button type="submit" disabled={loading} className="btn-primary text-sm">
                {loading ? "Saving…" : vendor ? "Save changes" : "Add vendor"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
