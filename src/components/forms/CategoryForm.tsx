"use client";

import { useState } from "react";
import type { CategorySummary, LedgerPersist } from "@/types";
import { fetchApi } from "@/lib/client-api";
import { formatCurrency } from "@/lib/format";
import { useDialog } from "@/hooks/useDialog";

interface CategoryFormProps {
  budgetId: string;
  category: CategorySummary;
  totalBudget: number;
  otherAllocated: number;
  currency?: string;
  persist?: LedgerPersist;
  onClose: () => void;
  onSaved: () => void;
}

export function CategoryForm({
  budgetId,
  category,
  totalBudget,
  otherAllocated,
  currency = "INR",
  persist,
  onClose,
  onSaved,
}: CategoryFormProps) {
  const dialogRef = useDialog(onClose);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState(category.name);
  const [allocatedAmount, setAllocatedAmount] = useState(category.allocatedAmount);
  const [newName, setNewName] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  const allocatedTotal = otherAllocated + allocatedAmount;
  const overAllocated = allocatedTotal > totalBudget;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");

    const body = { name, allocatedAmount };
    const result = persist
      ? await persist.saveCategory({ categoryId: category._id, body })
      : await fetchApi(
          `/api/budgets/${budgetId}/categories/${category._id}`,
          "PATCH",
          body
        );

    if (!result.ok) {
      setError(result.error ?? "Could not update category.");
      setLoading(false);
      return;
    }

    onSaved();
  };

  const handleDelete = async () => {
    if (!window.confirm(`Remove "${category.name}" and all its vendors?`)) return;
    if (loading) return;
    setLoading(true);
    const result = persist
      ? await persist.deleteCategory(category._id)
      : await fetchApi(`/api/budgets/${budgetId}/categories/${category._id}`, "DELETE");
    if (result.ok) onSaved();
    else {
      setError(result.error ?? "Could not remove category.");
      setLoading(false);
    }
  };

  const handleAddCategory = async () => {
    if (!newName.trim() || loading) return;
    setLoading(true);
    setError("");
    const result = persist
      ? await persist.addCategory(newName.trim())
      : await fetchApi(`/api/budgets/${budgetId}/categories`, "POST", {
          name: newName.trim(),
          allocatedAmount: 0,
        });
    if (result.ok) onSaved();
    else {
      setError(result.error ?? "Could not add category.");
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/30"
      role="dialog"
      aria-modal="true"
      aria-labelledby="category-form-title"
    >
      <div ref={dialogRef} className="bg-paper w-full sm:max-w-md sm:mx-4 border border-ink/10">
        <form onSubmit={handleSubmit} className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 id="category-form-title" className="font-display text-xl text-ink">
              Edit category
            </h2>
            <button type="button" onClick={onClose} className="btn-ghost" aria-label="Close">
              ✕
            </button>
          </div>

          {error && <p className="error-text mb-4">{error}</p>}

          <div className="space-y-4">
            <div>
              <label htmlFor="cat-name" className="label-text">Category name</label>
              <input
                id="cat-name"
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="cat-allocated" className="label-text">Allocated amount</label>
              <input
                id="cat-allocated"
                type="number"
                min="0"
                value={allocatedAmount}
                onChange={(e) => setAllocatedAmount(Number(e.target.value))}
                className="input-field ledger-mono"
              />
              {overAllocated && (
                <p className="error-text">
                  Categories would total {formatCurrency(allocatedTotal, currency)}, which is more
                  than the {formatCurrency(totalBudget, currency)} budget.
                </p>
              )}
            </div>
            {showAdd && (
              <div>
                <label htmlFor="cat-new-name" className="label-text">New category name</label>
                <div className="flex gap-2">
                  <input
                    id="cat-new-name"
                    type="text"
                    maxLength={100}
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="input-field"
                    placeholder="e.g. Transport"
                  />
                  <button
                    type="button"
                    onClick={handleAddCategory}
                    disabled={loading || !newName.trim()}
                    className="btn-secondary text-sm shrink-0"
                  >
                    Add
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-between mt-6 pt-4 border-t border-ink/10">
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleDelete}
                disabled={loading}
                className="text-sm text-rose hover:underline font-sans"
              >
                Remove
              </button>
              {!showAdd && (
                <button
                  type="button"
                  onClick={() => setShowAdd(true)}
                  disabled={loading}
                  className="text-sm text-ink/70 hover:text-ink font-sans"
                >
                  + Add category
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={onClose} className="btn-secondary text-sm">
                Cancel
              </button>
              <button type="submit" disabled={loading} className="btn-primary text-sm">
                {loading ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
