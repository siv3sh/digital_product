import Link from "next/link";

export default function UpgradeSuccessPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <p className="text-xs uppercase tracking-widest text-gold font-sans mb-3">
        The Ledger Pro
      </p>
      <h1 className="ledger-heading text-3xl mb-3">Payment received</h1>
      <p className="text-ink/70 font-sans text-sm max-w-md text-center mb-8">
        Your account is unlocking. CSV/PDF export and the rest of the Pro tools
        will appear here as they ship — this charge is recorded.
      </p>
      <Link href="/" className="btn-primary text-sm">
        Back to your ledger
      </Link>
    </div>
  );
}
