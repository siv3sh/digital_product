"use client";

import { useEffect, useRef, useState } from "react";
import { formatCurrency } from "@/lib/format";
import type { NumberFormat } from "@/types";

interface RunningTotalProps {
  totalBudget: number;
  spent: number;
  remaining: number;
  currency: string;
  numberFormat?: NumberFormat;
}

export function RunningTotal({
  totalBudget,
  spent,
  remaining,
  currency,
  numberFormat = "indian",
}: RunningTotalProps) {
  const [animate, setAnimate] = useState(false);
  const prevRemaining = useRef(remaining);

  useEffect(() => {
    if (prevRemaining.current !== remaining) {
      setAnimate(true);
      prevRemaining.current = remaining;
      const timer = setTimeout(() => setAnimate(false), 600);
      return () => clearTimeout(timer);
    }
  }, [remaining]);

  return (
    <div className="border-b-2 border-ink/20 pb-4 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-ink/70 font-sans mb-1">
            Balance remaining
          </p>
          <p
            className={`ledger-mono text-3xl sm:text-4xl text-gold font-medium ${
              animate ? "animate-ink-settle" : ""
            }`}
            aria-live="polite"
          >
            {formatCurrency(remaining, currency, numberFormat)}
          </p>
        </div>
        <div className="flex gap-8 text-sm">
          <div>
            <p className="text-ink/70 font-sans mb-0.5">Total budget</p>
            <p className="ledger-mono text-ink">{formatCurrency(totalBudget, currency, numberFormat)}</p>
          </div>
          <div>
            <p className="text-ink/70 font-sans mb-0.5">Spent to date</p>
            <p className="ledger-mono text-ink">{formatCurrency(spent, currency, numberFormat)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
