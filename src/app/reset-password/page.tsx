import { Suspense } from "react";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/login" className="inline-block">
            <h1 className="ledger-heading text-3xl text-ink">The Ledger</h1>
          </Link>
          <p className="text-sm text-ink/70 font-sans mt-2">
            Choose a new password for your account.
          </p>
        </div>
        <Suspense fallback={<div className="text-center text-ink/70">Loading…</div>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
