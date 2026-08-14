"use client";

import Link from "next/link";
import { useGuideProgress } from "@/hooks/useGuideProgress";

interface GuideLinkProps {
  className?: string;
  showProgress?: boolean;
}

export function GuideLink({ className = "btn-ghost text-xs", showProgress = true }: GuideLinkProps) {
  const { completedCount, totalLessons, loaded } = useGuideProgress();

  if (!loaded) {
    return (
      <Link href="/guide" className={className}>
        Guide
      </Link>
    );
  }

  const inProgress = completedCount > 0 && completedCount < totalLessons;

  return (
    <Link href="/guide" className={`${className} relative`}>
      Guide
      {showProgress && inProgress && (
        <span className="ml-1.5 ledger-mono text-[10px] text-gold">
          {completedCount}/{totalLessons}
        </span>
      )}
      {showProgress && completedCount === totalLessons && (
        <span className="ml-1 text-sage" aria-label="All lessons complete">
          ✓
        </span>
      )}
    </Link>
  );
}
