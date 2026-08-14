"use client";

import { useCallback, useEffect, useState } from "react";
import { TOUR_STEPS } from "@/lib/guide-content";
import { useGuideProgress } from "@/hooks/useGuideProgress";

interface OnboardingTourProps {
  active: boolean;
  onClose: () => void;
}

export function OnboardingTour({ active, onClose }: OnboardingTourProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const { markTourComplete } = useGuideProgress();

  const step = TOUR_STEPS[stepIndex];
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  const updateTarget = useCallback(() => {
    if (!active || !step) return;
    const el = document.querySelector(step.target);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      setTargetRect(el.getBoundingClientRect());
    } else {
      setTargetRect(null);
    }
  }, [active, step]);

  useEffect(() => {
    if (!active) return;
    setStepIndex(0);
  }, [active]);

  useEffect(() => {
    updateTarget();
    window.addEventListener("resize", updateTarget);
    window.addEventListener("scroll", updateTarget, true);
    return () => {
      window.removeEventListener("resize", updateTarget);
      window.removeEventListener("scroll", updateTarget, true);
    };
  }, [updateTarget, stepIndex, active]);

  if (!active || !step) return null;

  const handleNext = () => {
    if (isLast) {
      markTourComplete();
      onClose();
    } else {
      setStepIndex((i) => i + 1);
    }
  };

  const handleSkip = () => {
    markTourComplete();
    onClose();
  };

  const padding = 8;
  const highlightStyle = targetRect
    ? {
        top: targetRect.top - padding,
        left: targetRect.left - padding,
        width: targetRect.width + padding * 2,
        height: targetRect.height + padding * 2,
      }
    : null;

  const tooltipTop = targetRect
    ? Math.min(targetRect.bottom + 16, window.innerHeight - 200)
    : "50%";

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Ledger tour">
      <div className="absolute inset-0 bg-ink/50" onClick={handleSkip} aria-hidden="true" />

      {highlightStyle && (
        <div
          className="absolute border-2 border-gold bg-paper/10 pointer-events-none transition-all duration-300"
          style={highlightStyle}
        />
      )}

      <div
        className="absolute left-4 right-4 sm:left-auto sm:right-8 sm:w-80 bg-paper border border-ink/15 p-5 shadow-none"
        style={{ top: typeof tooltipTop === "number" ? tooltipTop : undefined }}
      >
        <p className="text-xs uppercase tracking-widest text-gold font-sans mb-1">
          Step {stepIndex + 1} of {TOUR_STEPS.length}
        </p>
        <h3 className="font-display text-lg text-ink mb-2">{step.title}</h3>
        <p className="text-sm text-ink/70 font-sans leading-relaxed mb-5">{step.body}</p>

        <div className="flex justify-between items-center">
          <button type="button" onClick={handleSkip} className="btn-ghost text-xs">
            Skip tour
          </button>
          <button type="button" onClick={handleNext} className="btn-primary text-xs py-1.5 px-4">
            {isLast ? "Done" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
