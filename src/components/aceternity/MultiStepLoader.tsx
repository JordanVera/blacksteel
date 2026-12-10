"use client";

import { motion, useReducedMotion } from "motion/react";

export const INQUIRY_SUBMIT_STAGES = [
  "Validating brief",
  "Securing photos",
  "Routing to principals",
] as const;

interface MultiStepLoaderProps {
  stage: number;
}

/**
 * Adapted from Aceternity UI's Multi Step Loader.
 * A quiet sequence shown while a project brief is submitted.
 */
export function MultiStepLoader({ stage }: MultiStepLoaderProps) {
  const reduced = useReducedMotion();

  return (
    <div
      role="status"
      aria-live="polite"
      className="absolute inset-0 z-30 flex items-center justify-center bg-[#F2F0EC]/90 px-8 backdrop-blur-md dark:bg-[#17191B]/90"
    >
      <ol className="w-full max-w-sm space-y-5">
        {INQUIRY_SUBMIT_STAGES.map((label, index) => {
          const state = index < stage ? "done" : index === stage ? "active" : "wait";
          return (
            <motion.li
              key={label}
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: state === "wait" ? 0.35 : 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 0.35, delay: reduced ? 0 : index * 0.08 }}
              className="flex items-center gap-4"
            >
              <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center">
                <span
                  className={
                    state === "done"
                      ? "h-2.5 w-2.5 rounded-full bg-[#17191B] dark:bg-[#F2F0EC]"
                      : "h-px w-2.5 bg-[#17191B]/40 dark:bg-[#F2F0EC]/40"
                  }
                />
                {state === "active" && !reduced ? (
                  <motion.span
                    aria-hidden="true"
                    className="absolute h-2.5 w-2.5 rounded-full border border-[#17191B] dark:border-[#F2F0EC]"
                    animate={{ scale: [1, 1.8], opacity: [0.7, 0] }}
                    transition={{ duration: 1.1, repeat: Infinity, ease: "easeOut" }}
                  />
                ) : null}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em]">
                {label}
              </span>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
