"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { LedgerBook } from "@/components/ledger/LedgerBook";
import type { DashboardData } from "@/types";

export default function SharePage() {
  const { token } = useParams<{ token: string }>();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchShared = useCallback(async () => {
    const res = await fetch(`/api/share/${token}`);
    if (!res.ok) {
      setError("This shared ledger link is invalid or has expired.");
      setLoading(false);
      return;
    }
    const json = await res.json();
    setData(json);
    setLoading(false);
  }, [token]);

  useEffect(() => {
    fetchShared();
  }, [fetchShared]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper">
        <p className="text-ink/70 font-sans">Loading shared ledger…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-paper">
        <h1 className="ledger-heading text-2xl text-ink mb-2">The Ledger</h1>
        <p className="text-ink/70 font-sans mb-6 text-center max-w-sm">{error}</p>
        <Link href="/login" className="btn-secondary text-sm">
          Sign in to your ledger
        </Link>
      </div>
    );
  }

  return (
    <LedgerBook
      data={data}
      budgetId={data.budget._id}
      readOnly
      onRefresh={fetchShared}
    />
  );
}
