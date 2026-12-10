"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

type MovingBorderCommon = {
  children: ReactNode;
  variant?: "ivory" | "obsidian";
  className?: string;
};

type MovingBorderButtonProps =
  | (MovingBorderCommon & {
      href: string;
      type?: never;
      disabled?: never;
      onClick?: never;
    })
  | (MovingBorderCommon & {
      href?: undefined;
      type?: "button" | "submit";
      disabled?: boolean;
      onClick?: () => void;
    });

function BorderGlint({ variant }: { variant: "ivory" | "obsidian" }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.span
      aria-hidden="true"
      animate={prefersReducedMotion ? undefined : { rotate: 360 }}
      transition={{ duration: 5.5, repeat: Infinity, ease: "linear" }}
      style={{
        background:
          variant === "obsidian"
            ? "conic-gradient(from 0deg, transparent 0deg, rgba(242,240,236,0.92) 48deg, transparent 105deg, transparent 360deg)"
            : "conic-gradient(from 0deg, transparent 0deg, rgba(23,25,27,0.85) 48deg, transparent 105deg, transparent 360deg)",
      }}
      className="pointer-events-none absolute inset-[-180%] will-change-transform"
    />
  );
}

/**
 * Adapted from Aceternity UI's MovingBorder.
 * Channels a continuous monochrome silver-steel glint around the control's
 * architectural perimeter without flashy color gradients.
 * Pass `href` for a link, or omit it to render a button.
 */
export function MovingBorderButton(props: MovingBorderButtonProps) {
  const variant = props.variant ?? "obsidian";
  const frameClass = cn(
    "group relative inline-flex overflow-hidden p-[1px] focus-visible:outline-offset-4",
    props.className,
  );
  const inner = (
    <>
      <BorderGlint variant={variant} />
      <span
        className={cn(
          "relative z-10 inline-flex w-full items-center justify-center gap-2.5 px-7 py-4 font-mono text-[11px] font-medium uppercase tracking-[0.2em] transition-colors duration-300",
          variant === "obsidian"
            ? "bg-[#17191B] text-[#F2F0EC] group-hover:bg-[#222528]"
            : "bg-[#F2F0EC] text-[#17191B] group-hover:bg-[#E8E5DF]",
        )}
      >
        {props.children}
      </span>
    </>
  );

  if (props.href) {
    return (
      <Link href={props.href} className={frameClass}>
        {inner}
      </Link>
    );
  }

  return (
    <button
      type={props.type ?? "button"}
      disabled={props.disabled}
      onClick={props.onClick}
      className={cn(
        frameClass,
        "cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
      )}
    >
      {inner}
    </button>
  );
}
