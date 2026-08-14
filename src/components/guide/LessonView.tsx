"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { signOut, useSession } from "next-auth/react";
import { getLessonById, GUIDE_LESSONS } from "@/lib/guide-content";
import { useGuideProgress } from "@/hooks/useGuideProgress";

interface LessonViewProps {
  lessonId: string;
}

export function LessonView({ lessonId }: LessonViewProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const { markComplete, isComplete } = useGuideProgress();
  const lesson = getLessonById(lessonId);

  useEffect(() => {
    if (lesson) {
      markComplete(lesson.id);
    }
  }, [lesson, markComplete]);

  if (!lesson) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <p className="text-ink/70 font-sans mb-4">Lesson not found.</p>
        <Link href="/guide" className="btn-secondary text-sm">
          Back to guide
        </Link>
      </div>
    );
  }

  const currentIndex = GUIDE_LESSONS.findIndex((l) => l.id === lesson.id);
  const prevLesson = currentIndex > 0 ? GUIDE_LESSONS[currentIndex - 1] : null;
  const nextLesson =
    currentIndex < GUIDE_LESSONS.length - 1 ? GUIDE_LESSONS[currentIndex + 1] : null;

  return (
    <div className="min-h-screen">
      <header className="border-b border-ink/10 px-4 sm:px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link href="/guide" className="text-sm text-ink/70 hover:text-ink font-sans">
            ← All lessons
          </Link>
          <div className="flex items-center gap-3">
            {session?.user?.name && (
              <span className="text-xs text-ink/70 font-sans hidden sm:inline">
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

      <article className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <p className="text-xs uppercase tracking-widest text-gold font-sans mb-2">
          {lesson.module} · {lesson.duration}
        </p>
        <h1 className="ledger-heading text-3xl text-ink mb-6">{lesson.title}</h1>

        <div className="space-y-8">
          {lesson.steps.map((step, i) => (
            <section key={step.title} className="ledger-rule pb-8 last:border-b-0">
              <h2 className="font-display text-lg text-ink mb-2">
                <span className="ledger-mono text-gold text-sm mr-2">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {step.title}
              </h2>
              <p className="text-sm text-charcoal font-sans leading-relaxed">{step.body}</p>
            </section>
          ))}
        </div>

        {lesson.tip && (
          <aside className="mt-8 p-4 border-l-2 border-gold bg-gold/5">
            <p className="text-xs uppercase tracking-widest text-gold font-sans mb-1">Tip</p>
            <p className="text-sm text-ink/70 font-sans leading-relaxed">{lesson.tip}</p>
          </aside>
        )}

        {isComplete(lesson.id) && (
          <p className="mt-6 text-sm text-sage font-sans">✓ Lesson complete</p>
        )}

        <nav className="mt-10 pt-6 border-t border-ink/10 flex justify-between gap-4">
          {prevLesson ? (
            <Link
              href={`/guide/${prevLesson.id}`}
              className="btn-ghost text-sm"
            >
              ← {prevLesson.title}
            </Link>
          ) : (
            <span />
          )}
          {nextLesson ? (
            <Link
              href={`/guide/${nextLesson.id}`}
              className="btn-primary text-sm"
            >
              Next: {nextLesson.title} →
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => router.push("/")}
              className="btn-primary text-sm"
            >
              Open your ledger →
            </button>
          )}
        </nav>
      </article>
    </div>
  );
}
