"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-paper">
      <h1 className="ledger-heading text-2xl text-ink mb-2">Something went wrong</h1>
      <p className="text-ink/70 font-sans mb-6 text-center max-w-sm">
        Please try again. If this keeps happening, check your connection.
      </p>
      <button type="button" onClick={reset} className="btn-secondary text-sm">
        Try again
      </button>
    </div>
  );
}
