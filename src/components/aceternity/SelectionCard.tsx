"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BentoCardSpotlight } from "@/components/aceternity/BentoCardSpotlight";
import { cn } from "@/lib/utils";

interface SelectionCardProps {
  title: string;
  eyebrow?: string;
  description?: string;
  imageSrc?: string;
  imageAlt?: string;
  selected: boolean;
  onSelect: () => void;
  className?: string;
}

function SelectionGlint() {
  const reduced = useReducedMotion();
  if (reduced) return null;

  return (
    <motion.span
      aria-hidden="true"
      animate={{ rotate: 360 }}
      transition={{ duration: 5.5, repeat: Infinity, ease: "linear" }}
      style={{
        background:
          "conic-gradient(from 0deg, transparent 0deg, rgba(242,240,236,0.95) 40deg, rgba(23,25,27,0.9) 70deg, transparent 110deg, transparent 360deg)",
      }}
      className="pointer-events-none absolute inset-[-180%] will-change-transform"
    />
  );
}

/**
 * A spotlight card with a drawn check and a steel perimeter glint
 * when it is the selected choice.
 */
export function SelectionCard({
  title,
  eyebrow,
  description,
  imageSrc,
  imageAlt,
  selected,
  onSelect,
  className,
}: SelectionCardProps) {
  const reduced = useReducedMotion();

  return (
    <div className={cn("relative h-full overflow-hidden p-px", className)}>
      {selected ? (
        <SelectionGlint />
      ) : (
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-[#17191B]/14 dark:bg-[#A7A6A3]/28"
        />
      )}
      <BentoCardSpotlight
        className={cn(
          "relative z-10 h-full border-0",
          selected && "bg-[#F2F0EC] dark:bg-[#17191B]",
        )}
      >
        <button
          type="button"
          onClick={onSelect}
          aria-pressed={selected}
          className="flex h-full w-full cursor-pointer flex-col text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17191B] dark:focus-visible:outline-[#F2F0EC]"
        >
          {imageSrc ? (
            <div className="relative aspect-[16/10] w-full overflow-hidden">
              <Image
                src={imageSrc}
                alt={imageAlt ?? ""}
                fill
                sizes="(min-width: 1024px) 28vw, 50vw"
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#17191B]/55 to-transparent" />
            </div>
          ) : null}
          <div className="flex flex-1 flex-col gap-1.5 p-4 sm:p-5">
            {eyebrow ? (
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5C5B58] dark:text-[#A7A6A3]">
                {eyebrow}
              </p>
            ) : null}
            <p className="font-display text-lg font-semibold tracking-[-0.02em]">
              {title}
            </p>
            {description ? (
              <p className="text-sm leading-[1.6] text-[#34383C] dark:text-[#D8D5CF]">
                {description}
              </p>
            ) : null}
          </div>
          <AnimatePresence>
            {selected ? (
              <motion.span
                key="check"
                initial={reduced ? false : { opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="absolute right-3 top-3 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-[#F2F0EC] text-[#17191B] shadow-sm"
              >
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
                  <motion.path
                    d="M3.5 8.4 L6.6 11.4 L12.6 4.6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={reduced ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: reduced ? 0 : 0.45, ease: "easeOut" }}
                  />
                </svg>
              </motion.span>
            ) : null}
          </AnimatePresence>
        </button>
      </BentoCardSpotlight>
    </div>
  );
}
