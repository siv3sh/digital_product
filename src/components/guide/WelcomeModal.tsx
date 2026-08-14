"use client";

import Link from "next/link";
import { useGuideProgress } from "@/hooks/useGuideProgress";

interface WelcomeModalProps {
  onStartTour: () => void;
}

export function WelcomeModal({ onStartTour }: WelcomeModalProps) {
  const { dismissWelcome, loaded, welcomeDismissed } = useGuideProgress();

  if (!loaded || welcomeDismissed) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-title"
    >
      <div className="bg-paper w-full sm:max-w-md border border-ink/10 p-6 sm:p-8">
        <p className="text-xs uppercase tracking-widest text-gold font-sans mb-2">
          New to The Ledger
        </p>
        <h2 id="welcome-title" className="ledger-heading text-2xl text-ink mb-3">
          Welcome to your wedding ledger
        </h2>
        <p className="text-sm text-ink/70 font-sans leading-relaxed mb-6">
          This is where every quote, deposit, and balance due will live. Take a
          quick tour of the dashboard, or read the full guide at your own pace.
        </p>

        <div className="flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            onClick={() => {
              dismissWelcome();
              onStartTour();
            }}
            className="btn-primary text-sm flex-1"
          >
            Take the tour
          </button>
          <Link
            href="/guide"
            onClick={dismissWelcome}
            className="btn-secondary text-sm flex-1 text-center"
          >
            Read the guide
          </Link>
        </div>

        <button
          type="button"
          onClick={dismissWelcome}
          className="w-full mt-3 text-xs text-ink/70 hover:text-ink font-sans py-1"
        >
          Skip — I&apos;ll explore on my own
        </button>
      </div>
    </div>
  );
}
