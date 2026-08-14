"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FREE_BUDGET_LIMIT_MESSAGE } from "@/lib/constants";

export function BudgetSetupForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [blocked, setBlocked] = useState(false);
  const [existingBudgetId, setExistingBudgetId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    totalBudget: 2500000,
    currency: "INR",
    weddingDate: "",
    guestCount: 120,
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/budgets").then((r) => (r.ok ? r.json() : [])),
      fetch("/api/account").then((r) => (r.ok ? r.json() : null)),
    ]).then(([budgets, account]) => {
      if (account?.plan === "free" && Array.isArray(budgets) && budgets.length >= 1) {
        setBlocked(true);
        setExistingBudgetId(budgets[0]?._id ?? null);
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/budgets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Could not create budget.");
      setLoading(false);
      return;
    }

    const budget = await res.json();
    router.push(`/budget/${budget._id}`);
  };

  if (blocked) {
    return (
      <div className="max-w-md space-y-4">
        <p className="text-ink/70 font-sans">{FREE_BUDGET_LIMIT_MESSAGE}</p>
        {existingBudgetId && (
          <Link href={`/budget/${existingBudgetId}`} className="btn-primary inline-flex">
            Open your ledger
          </Link>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-md">
      {error && <p className="error-text">{error}</p>}

      <div>
        <label htmlFor="title" className="label-text">Wedding title</label>
        <input
          id="title"
          type="text"
          required
          placeholder="e.g. Ananya & Rohan — December 2026"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="input-field"
        />
      </div>

      <div>
        <label htmlFor="totalBudget" className="label-text">Total budget (₹)</label>
        <input
          id="totalBudget"
          type="number"
          required
          min="0"
          value={form.totalBudget}
          onChange={(e) => setForm({ ...form, totalBudget: Number(e.target.value) })}
          className="input-field ledger-mono"
        />
      </div>

      <div>
        <label htmlFor="weddingDate" className="label-text">Wedding date</label>
        <input
          id="weddingDate"
          type="date"
          value={form.weddingDate}
          onChange={(e) => setForm({ ...form, weddingDate: e.target.value })}
          className="input-field"
        />
      </div>

      <div>
        <label htmlFor="guestCount" className="label-text">Guest count</label>
        <input
          id="guestCount"
          type="number"
          min="0"
          value={form.guestCount}
          onChange={(e) => setForm({ ...form, guestCount: Number(e.target.value) })}
          className="input-field ledger-mono"
        />
      </div>

      <button type="submit" disabled={loading} className="btn-primary">
        {loading ? "Creating ledger…" : "Open your ledger"}
      </button>
    </form>
  );
}
