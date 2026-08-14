"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { BudgetSetupForm } from "@/components/forms/BudgetSetupForm";
import { GuideLink } from "@/components/guide/GuideLink";

export default function NewBudgetPage() {
  const { data: session } = useSession();

  return (
    <div className="min-h-screen">
      <header className="border-b border-ink/10 px-4 sm:px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link href="/" className="ledger-heading text-xl text-ink">
            The Ledger
          </Link>
          <div className="flex items-center gap-4">
            <GuideLink />
            <Link href="/settings" className="btn-ghost text-xs">
              Settings
            </Link>
            {session?.user?.name && (
              <span className="text-sm text-ink/70 font-sans hidden sm:inline">
                {session.user.name}
              </span>
            )}
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="btn-ghost text-xs"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="ledger-heading text-2xl sm:text-3xl text-ink mb-2">
          Set up your ledger
        </h1>
        <p className="text-ink/70 font-sans mb-4 text-sm">
          Tell us the basics. We&apos;ll create your categories and open the book.
        </p>
        <p className="text-sm text-ink/70 font-sans mb-8">
          New here?{" "}
          <GuideLink className="text-gold hover:underline inline p-0" showProgress={false} />
          {" "}walks through every feature step by step.
        </p>
        <BudgetSetupForm />
      </main>
    </div>
  );
}
