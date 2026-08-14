import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-paper">
      <h1 className="ledger-heading text-2xl text-ink mb-2">Page not found</h1>
      <p className="text-ink/70 font-sans mb-6 text-center max-w-sm">
        That page doesn&apos;t exist or you don&apos;t have access to it.
      </p>
      <Link href="/" className="btn-secondary text-sm">
        Back home
      </Link>
    </div>
  );
}
