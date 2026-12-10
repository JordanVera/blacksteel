"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface SteelProgressStep {
  id: string;
  index: string;
  label: string;
}

interface SteelProgressRailProps {
  steps: readonly SteelProgressStep[];
  current: number;
  onStepSelect?: (index: number) => void;
  className?: string;
}

/**
 * A numbered steel rail for multi-step briefs. Completed steps can be
 * revisited; the active marker slides between them.
 */
export function SteelProgressRail({
  steps,
  current,
  onStepSelect,
  className,
}: SteelProgressRailProps) {
  const reduced = useReducedMotion();
  const span = Math.max(steps.length - 1, 1);
  const progress = Math.min(1, Math.max(0, current / span));

  return (
    <nav aria-label="Inquiry progress" className={cn("space-y-4", className)}>
      <ol className="grid grid-cols-5 gap-1">
        {steps.map((step, index) => {
          const status =
            index < current ? "complete" : index === current ? "current" : "upcoming";
          const selectable = status === "complete" && Boolean(onStepSelect);
          return (
            <li key={step.id} className="min-w-0">
              <button
                type="button"
                disabled={!selectable}
                onClick={() => selectable && onStepSelect?.(index)}
                aria-current={status === "current" ? "step" : undefined}
                className={cn(
                  "relative flex w-full flex-col items-start gap-1 pb-3 text-left",
                  selectable ? "cursor-pointer" : "cursor-default",
                  status === "upcoming" && "opacity-40",
                )}
              >
                <span className="font-mono text-[10px] tabular-nums tracking-[0.16em] text-[#5C5B58] dark:text-[#A7A6A3]">
                  [{step.index}]
                </span>
                <span className="truncate text-[10px] font-medium uppercase tracking-[0.14em] sm:text-[11px] sm:tracking-[0.16em]">
                  {step.label}
                </span>
                {status === "current" ? (
                  <motion.span
                    layoutId="inquiry-step-marker"
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 h-1.5 w-1.5 rounded-full bg-[#17191B] dark:bg-[#F2F0EC]"
                    transition={
                      reduced
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 260, damping: 24 }
                    }
                  />
                ) : null}
              </button>
            </li>
          );
        })}
      </ol>
      <div className="relative h-px bg-[#17191B]/15 dark:bg-[#F2F0EC]/20">
        <motion.div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 bg-[#17191B] dark:bg-[#F2F0EC]"
          initial={false}
          animate={{ scaleX: progress }}
          style={{ originX: 0, width: "100%" }}
          transition={
            reduced
              ? { duration: 0 }
              : { type: "spring", stiffness: 260, damping: 24 }
          }
        />
      </div>
    </nav>
  );
}
