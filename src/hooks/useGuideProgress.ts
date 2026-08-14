"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { GUIDE_LESSONS } from "@/lib/guide-content";

const TOUR_KEY = "ledger-tour-completed";
const WELCOME_KEY = "ledger-welcome-dismissed";

function progressKey(userId: string) {
  return `ledger-guide-progress-${userId}`;
}

export function useGuideProgress() {
  const { data: session } = useSession();
  const userId = session?.user?.id ?? "anonymous";
  const [completed, setCompleted] = useState<string[]>([]);
  const [tourCompleted, setTourCompleted] = useState(true);
  const [welcomeDismissed, setWelcomeDismissed] = useState(true);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(progressKey(userId));
    setCompleted(stored ? JSON.parse(stored) : []);
    setTourCompleted(localStorage.getItem(`${TOUR_KEY}-${userId}`) === "true");
    setWelcomeDismissed(localStorage.getItem(`${WELCOME_KEY}-${userId}`) === "true");
    setLoaded(true);
  }, [userId]);

  const markComplete = useCallback(
    (lessonId: string) => {
      setCompleted((prev) => {
        if (prev.includes(lessonId)) return prev;
        const next = [...prev, lessonId];
        localStorage.setItem(progressKey(userId), JSON.stringify(next));
        return next;
      });
    },
    [userId]
  );

  const markTourComplete = useCallback(() => {
    localStorage.setItem(`${TOUR_KEY}-${userId}`, "true");
    setTourCompleted(true);
  }, [userId]);

  const dismissWelcome = useCallback(() => {
    localStorage.setItem(`${WELCOME_KEY}-${userId}`, "true");
    setWelcomeDismissed(true);
  }, [userId]);

  const resetTour = useCallback(() => {
    localStorage.removeItem(`${TOUR_KEY}-${userId}`);
    setTourCompleted(false);
  }, [userId]);

  const totalLessons = GUIDE_LESSONS.length;
  const completedCount = completed.length;
  const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return {
    completed,
    markComplete,
    tourCompleted,
    markTourComplete,
    resetTour,
    welcomeDismissed,
    dismissWelcome,
    loaded,
    totalLessons,
    completedCount,
    progressPercent,
    isComplete: (lessonId: string) => completed.includes(lessonId),
  };
}
