"use client";

import { forwardRef, type ReactNode, type TextareaHTMLAttributes, type InputHTMLAttributes } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

type SharedProps = {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
  multiline?: boolean;
};

type FloatingLabelFieldProps = SharedProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, "id"> &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id">;

/**
 * An unboxed field whose label rises on focus and whose underline draws
 * across the baseline. Validation copy eases in with a short shake.
 */
export const FloatingLabelField = forwardRef<
  HTMLInputElement | HTMLTextAreaElement,
  FloatingLabelFieldProps
>(function FloatingLabelField(
  { id, label, error, hint, multiline = false, className, ...props },
  ref,
) {
  const reduced = useReducedMotion();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const fieldClass = cn(
    "peer w-full border-0 bg-transparent px-0 pb-2.5 pt-6 text-sm text-[#17191B] outline-none placeholder:text-transparent dark:text-[#F2F0EC]",
    multiline && "min-h-32 resize-y",
    className,
  );

  return (
    <div className="space-y-2">
      <div className="relative">
        {multiline ? (
          <textarea
            id={id}
            ref={ref as React.Ref<HTMLTextAreaElement>}
            placeholder=" "
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={fieldClass}
            {...(props as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        ) : (
          <input
            id={id}
            ref={ref as React.Ref<HTMLInputElement>}
            placeholder=" "
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={fieldClass}
            {...(props as InputHTMLAttributes<HTMLInputElement>)}
          />
        )}
        <label
          htmlFor={id}
          className="pointer-events-none absolute left-0 top-4 origin-left text-[11px] font-medium uppercase tracking-[0.18em] text-[#5C5B58] transition-all duration-300 peer-focus:top-0 peer-focus:text-[10px] peer-focus:tracking-[0.2em] peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-[10px] dark:text-[#A7A6A3]"
        >
          {label}
        </label>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[#17191B]/20 dark:bg-[#F2F0EC]/25"
        />
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[#17191B] transition-transform duration-300 peer-focus:scale-x-100 dark:bg-[#F2F0EC]",
            error && "scale-x-100 bg-[#B85C5C] dark:bg-[#B85C5C]",
          )}
        />
      </div>
      {hint && !error ? (
        <p id={`${id}-hint`} className="text-xs leading-[1.6] text-[#5C5B58] dark:text-[#A7A6A3]">
          {hint}
        </p>
      ) : null}
      {error ? (
        <motion.p
          id={`${id}-error`}
          role="alert"
          className="text-xs text-[#B85C5C]"
          initial={reduced ? false : { opacity: 0, x: 0 }}
          animate={
            reduced
              ? { opacity: 1 }
              : { opacity: 1, x: [0, -4, 4, -2, 2, 0] }
          }
          transition={{ duration: 0.38 }}
        >
          {error}
        </motion.p>
      ) : null}
    </div>
  );
});
