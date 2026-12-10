"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

interface TextGenerateHeadingProps {
  text: string;
  className?: string;
  id?: string;
}

/**
 * Adapted from Aceternity UI's Text Generate Effect.
 * Each word of a step title settles out of a soft blur.
 */
export function TextGenerateHeading({
  text,
  className,
  id,
}: TextGenerateHeadingProps) {
  const reduced = useReducedMotion();
  const words = text.split(" ");

  return (
    <h2 id={id} className={cn("font-display font-semibold tracking-[-0.03em]", className)}>
      {words.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          className="inline-block"
          initial={reduced ? false : { opacity: 0, y: 8, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{
            duration: reduced ? 0 : 0.45,
            delay: reduced ? 0 : index * 0.06,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {word}
          {index < words.length - 1 ? "\u00A0" : ""}
        </motion.span>
      ))}
    </h2>
  );
}
