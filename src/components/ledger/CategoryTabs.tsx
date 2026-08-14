import type { CategorySummary, NumberFormat } from "@/types";
import { formatCurrency } from "@/lib/format";

interface CategoryTabsProps {
  categories: CategorySummary[];
  activeId: string;
  onSelect: (id: string) => void;
  currency: string;
  numberFormat?: NumberFormat;
  readOnly?: boolean;
}

export function CategoryTabs({
  categories,
  activeId,
  onSelect,
  currency,
  numberFormat = "indian",
  readOnly = false,
}: CategoryTabsProps) {
  return (
    <nav
      className="flex flex-row lg:flex-col gap-0 overflow-x-auto lg:overflow-visible border-b lg:border-b-0 lg:border-r border-ink/10 lg:min-w-[11rem] shrink-0"
      aria-label="Budget categories"
    >
      {categories.map((cat) => {
        const isActive = cat._id === activeId;
        const progress =
          cat.allocatedAmount > 0
            ? Math.min(100, (cat.spent / cat.allocatedAmount) * 100)
            : 0;

        return (
          <button
            key={cat._id}
            type="button"
            onClick={() => onSelect(cat._id)}
            disabled={readOnly && !isActive}
            className={`group text-left px-4 py-3 lg:py-4 border-b lg:border-b border-ink/5 transition-colors whitespace-nowrap lg:whitespace-normal ${
              isActive
                ? "bg-ink/5 border-l-2 border-l-gold"
                : "hover:bg-ink/[0.03] border-l-2 border-l-transparent"
            } ${readOnly && !isActive ? "cursor-default opacity-60" : ""}`}
            aria-current={isActive ? "page" : undefined}
          >
            <span className="font-display text-sm text-ink block">{cat.name}</span>
            <span className="ledger-mono text-xs text-ink/70 block mt-0.5">
              {formatCurrency(cat.spent, currency, numberFormat)} / {formatCurrency(cat.allocatedAmount, currency, numberFormat)}
            </span>
            <div className="ledger-progress mt-2 hidden lg:block">
              <div
                className="ledger-progress-fill"
                style={{ width: `${progress}%` }}
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${cat.name} spending progress`}
              />
            </div>
          </button>
        );
      })}
    </nav>
  );
}
