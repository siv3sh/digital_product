"use client";

import { useCallback, useEffect, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { LedgerBook } from "@/components/ledger/LedgerBook";
import { UnlockProButton } from "@/components/billing/UnlockProButton";
import type { DashboardData } from "@/types";

export default function BudgetPage() {
  const { budgetId } = useParams<{ budgetId: string }>();
  const { data: session } = useSession();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    const res = await fetch(`/api/budgets/${budgetId}/dashboard`);
    if (!res.ok) {
      setError("Could not load your ledger. Refresh the page to try again.");
      setLoading(false);
      return;
    }
    const json = await res.json();
    setData(json);
    setLoading(false);
  }, [budgetId]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-ink/70 font-sans">Opening your ledger…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <p className="text-ink/70 font-sans mb-4">{error || "Ledger not found."}</p>
        <Link href="/" className="btn-secondary text-sm">
          Back home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-ink/10 bg-paper px-4 sm:px-6 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <Link href="/" className="ledger-heading text-xl text-ink shrink-0">
            The Ledger
          </Link>
          <nav className="flex flex-wrap items-center justify-end gap-1 sm:gap-2" aria-label="Account">
            {session?.user?.name && (
              <span className="text-xs text-ink/70 font-sans hidden sm:inline px-2">
                {session.user.name}
              </span>
            )}
            <UnlockProButton />
            <Link href="/settings" className="btn-ghost text-xs">
              Settings
            </Link>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="btn-ghost text-xs"
            >
              Sign out
            </button>
          </nav>
        </div>
      </header>
      <LedgerBook
        data={data}
        budgetId={budgetId}
        onRefresh={fetchDashboard}
      />
    </div>
  );
}
