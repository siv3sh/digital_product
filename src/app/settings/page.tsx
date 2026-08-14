"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { SettingsPanel } from "@/components/settings/SettingsPanel";
import { GuideLink } from "@/components/guide/GuideLink";

export default function SettingsPage() {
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
            {session?.user?.name && (
              <span className="text-sm text-ink/70 font-sans hidden sm:inline">
                {session.user.name}
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="ledger-heading text-2xl sm:text-3xl text-ink mb-2">
          Account settings
        </h1>
        <p className="text-ink/70 font-sans mb-8 text-sm">
          Export your data, choose how amounts are shown, or close your account.
        </p>
        <SettingsPanel />
      </main>
    </div>
  );
}
