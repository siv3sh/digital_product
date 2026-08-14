import type { NumberFormat, VendorSummary } from "@/types";
import { formatCurrency, formatShortDate, daysUntil } from "@/lib/format";

interface ComingDuePanelProps {
  vendors: VendorSummary[];
  currency: string;
  numberFormat?: NumberFormat;
  onSelectVendor?: (vendor: VendorSummary) => void;
}

export function ComingDuePanel({
  vendors,
  currency,
  numberFormat = "indian",
  onSelectVendor,
}: ComingDuePanelProps) {
  if (vendors.length === 0) {
    return (
      <aside className="border border-ink/10 p-4 bg-paper">
        <h2 className="font-display text-sm text-ink mb-2">Coming due</h2>
        <p className="text-sm text-ink/70 font-sans">
          No balances due in the next 30 days.
        </p>
      </aside>
    );
  }

  return (
    <aside className="border border-ink/10 p-4 bg-paper" aria-label="Balances coming due">
      <h2 className="font-display text-sm text-ink mb-3">Coming due</h2>
      <ul className="space-y-0">
        {vendors.map((v) => {
          const days = v.dueDate ? daysUntil(v.dueDate) : null;
          const isOverdue = v.status === "overdue" || (days !== null && days < 0);

          return (
            <li key={v._id} className="ledger-rule py-2.5 last:border-b-0">
              <button
                type="button"
                onClick={() => onSelectVendor?.(v)}
                className="w-full text-left hover:bg-ink/[0.02] -mx-1 px-1 py-0.5 transition-colors"
              >
                <div className="flex justify-between items-start gap-2">
                  <span className="font-display text-sm text-ink">{v.name}</span>
                  <span className="ledger-mono text-sm text-ink shrink-0">
                    {formatCurrency(v.balanceDue, currency, numberFormat)}
                  </span>
                </div>
                <div className="flex justify-between items-center mt-0.5">
                  <span
                    className={`text-xs font-sans ${
                      isOverdue ? "text-rose" : "text-ink/70"
                    }`}
                  >
                    {isOverdue
                      ? `${Math.abs(days ?? 0)} days overdue`
                      : days === 0
                        ? "Due today"
                        : `Due ${formatShortDate(v.dueDate)}`}
                  </span>
                  {isOverdue && <span className="status-overdue">Overdue</span>}
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
