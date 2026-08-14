"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { GUIDE_LESSONS, GUIDE_MODULES, getLessonsByModule } from "@/lib/guide-content";
import { useGuideProgress } from "@/hooks/useGuideProgress";

export function GuideIndex() {
  const { data: session } = useSession();
  const { completedCount, totalLessons, progressPercent, isComplete, loaded } = useGuideProgress();

  return (
    <div className="min-h-screen">
      <header className="border-b border-ink/10 px-4 sm:px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link href="/" className="ledger-heading text-xl text-ink">
            The Ledger
          </Link>
          <div className="flex items-center gap-3">
            {session?.user?.name && (
              <span className="text-xs text-ink/70 font-sans hidden sm:inline">
                {session.user.name}
              </span>
            )}
            <Link href="/" className="btn-ghost text-xs">
              Back to ledger
            </Link>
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

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <p className="text-xs uppercase tracking-widest text-gold font-sans mb-2">
          Learning guide
        </p>
        <h1 className="ledger-heading text-3xl sm:text-4xl text-ink mb-3">
          How to use The Ledger
        </h1>
        <p className="text-ink/70 font-sans text-sm leading-relaxed mb-8 max-w-xl">
          Seven short lessons covering everything from your first budget setup to
          sharing with your partner. Work through them in order, or jump to what
          you need.
        </p>

        {loaded && (
          <div className="mb-10 p-4 border border-ink/10">
            <div className="flex justify-between items-baseline mb-2">
              <span className="text-sm font-sans text-ink/70">Your progress</span>
              <span className="ledger-mono text-sm text-gold">
                {completedCount} / {totalLessons} lessons
              </span>
            </div>
            <div className="ledger-progress h-0.5">
              <div
                className="ledger-progress-fill bg-gold"
                style={{ width: `${progressPercent}%` }}
                role="progressbar"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Guide progress"
              />
            </div>
          </div>
        )}

        <div className="space-y-10">
          {GUIDE_MODULES.map((module) => {
            const lessons = getLessonsByModule(module);
            return (
              <section key={module}>
                <h2 className="font-display text-lg text-ink mb-4 pb-2 border-b border-ink/10">
                  {module}
                </h2>
                <ul className="space-y-0">
                  {lessons.map((lesson) => {
                    const done = isComplete(lesson.id);
                    const globalIdx = GUIDE_LESSONS.findIndex((l) => l.id === lesson.id);

                    return (
                      <li key={lesson.id} className="ledger-rule">
                        <Link
                          href={`/guide/${lesson.id}`}
                          className="flex items-start gap-4 py-4 hover:bg-ink/[0.02] -mx-2 px-2 transition-colors group"
                        >
                          <span
                            className={`ledger-mono text-xs mt-1 shrink-0 w-6 ${
                              done ? "text-sage" : "text-ink/30"
                            }`}
                          >
                            {done ? "✓" : String(globalIdx + 1).padStart(2, "0")}
                          </span>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-display text-ink group-hover:text-gold transition-colors">
                              {lesson.title}
                            </h3>
                            <p className="text-sm text-ink/70 font-sans mt-0.5">
                              {lesson.summary}
                            </p>
                          </div>
                          <span className="text-xs text-ink/30 font-sans shrink-0 mt-1">
                            {lesson.duration}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
