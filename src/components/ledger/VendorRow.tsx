import type { NumberFormat, VendorSummary } from "@/types";
import { formatCurrency, formatShortDate, daysUntil } from "@/lib/format";

interface VendorRowProps {
  vendor: VendorSummary;
  currency: string;
  numberFormat?: NumberFormat;
  onEdit?: (vendor: VendorSummary) => void;
  readOnly?: boolean;
}

function StatusBadge({ status, dueDate }: { status: VendorSummary["status"]; dueDate: string | null }) {
  const days = dueDate ? daysUntil(dueDate) : null;
  const isDueSoon = days !== null && days >= 0 && days <= 30 && status !== "paid";

  if (status === "overdue") {
    return <span className="status-overdue">Overdue</span>;
  }
  if (status === "paid") {
    return <span className="status-paid">Paid</span>;
  }
  if (status === "booked") {
    return <span className="status-booked">Booked</span>;
  }
  if (isDueSoon) {
    return <span className="status-due-soon">Due soon</span>;
  }
  return <span className="status-quoted">Quoted</span>;
}

export function VendorRow({
  vendor,
  currency,
  numberFormat = "indian",
  onEdit,
  readOnly = false,
}: VendorRowProps) {
  return (
    <div className="ledger-rule grid grid-cols-12 gap-2 sm:gap-4 py-3 items-center text-sm group">
      <div className="col-span-12 sm:col-span-3">
        <button
          type="button"
          onClick={() => onEdit?.(vendor)}
          disabled={readOnly}
          className={`text-left font-display text-ink ${!readOnly ? "hover:text-gold transition-colors" : ""}`}
        >
          {vendor.name}
        </button>
        {vendor.contactName && (
          <p className="text-xs text-ink/70 mt-0.5 font-sans">{vendor.contactName}</p>
        )}
      </div>
      <div className="col-span-4 sm:col-span-2 ledger-mono text-ink/80">
        {formatCurrency(vendor.quotedAmount, currency, numberFormat)}
      </div>
      <div className="col-span-4 sm:col-span-2 ledger-mono text-ink/80">
        {formatCurrency(vendor.depositPaid, currency, numberFormat)}
      </div>
      <div className="col-span-4 sm:col-span-2 ledger-mono text-ink/80">
        {formatCurrency(vendor.balanceDue, currency, numberFormat)}
      </div>
      <div className="col-span-6 sm:col-span-2 ledger-mono text-ink/70 text-xs sm:text-sm">
        {formatShortDate(vendor.dueDate)}
      </div>
      <div className="col-span-6 sm:col-span-1 flex justify-end sm:justify-start">
        <StatusBadge status={vendor.status} dueDate={vendor.dueDate} />
      </div>
    </div>
  );
}

export function VendorTableHeader() {
  return (
    <div className="hidden sm:grid grid-cols-12 gap-4 py-2 border-b border-ink/15 text-xs uppercase tracking-wider text-ink/70 font-sans">
      <div className="col-span-3">Vendor</div>
      <div className="col-span-2">Quoted</div>
      <div className="col-span-2">Deposit</div>
      <div className="col-span-2">Balance</div>
      <div className="col-span-2">Due</div>
      <div className="col-span-1">Status</div>
    </div>
  );
}
