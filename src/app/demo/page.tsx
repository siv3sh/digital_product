"use client";

import Link from "next/link";
import { LedgerBook } from "@/components/ledger/LedgerBook";
import { useDemoLedger } from "@/lib/demo-store";

export default function DemoPage() {
  const { data, persist, showSignupPrompt, dismissSignupPrompt, ready } = useDemoLedger();

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-ink/70 font-sans">Opening a sample ledger…</p>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="sticky top-0 z-40 border-b border-gold/40 bg-paper/95 px-4 sm:px-6 py-3">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-sm font-sans text-ink/70">
            This is a sample ledger. It lives in this browser tab and disappears when you close it.
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <Link href="/signup" className="btn-primary text-xs py-1.5 px-3">
              Sign up to keep this
            </Link>
            <Link href="/login" className="btn-ghost text-xs">
              Sign in
            </Link>
          </div>
        </div>
      </div>

      {showSignupPrompt && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/30"
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-return-title"
        >
          <div className="bg-paper w-full sm:max-w-md sm:mx-4 border border-ink/10 p-6">
            <h2 id="demo-return-title" className="font-display text-xl text-ink mb-2">
              Your demo ledger was cleared
            </h2>
            <p className="text-sm text-ink/70 font-sans mb-6">
              Demo budgets only last for this browser session. Sign up to save a wedding budget of your own — it takes a minute.
            </p>
            <div className="flex flex-wrap gap-2 justify-end">
              <button type="button" onClick={dismissSignupPrompt} className="btn-secondary text-sm">
                Keep exploring
              </button>
              <Link href="/signup" className="btn-primary text-sm">
                Create an account
              </Link>
            </div>
          </div>
        </div>
      )}

      <LedgerBook
        data={data}
        budgetId={data.budget._id}
        persist={persist}
        demo
        onRefresh={() => undefined}
      />
    </div>
  );
}
