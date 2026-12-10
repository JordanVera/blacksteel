"use client";

import { useRef, useState, type DragEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ImagePlus, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface UploadItem {
  id: string;
  name: string;
  previewUrl?: string;
  progress: number;
  status: "uploading" | "done" | "error";
  error?: string;
}

interface FileUploadDropzoneProps {
  items: readonly UploadItem[];
  accept: string;
  maxFiles: number;
  disabled?: boolean;
  disabledMessage?: string;
  onFiles: (files: File[]) => void;
  onRemove: (id: string) => void;
}

function ProgressRing({ progress }: { progress: number }) {
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, progress)) / 100) * circumference;

  return (
    <svg viewBox="0 0 40 40" className="h-10 w-10 -rotate-90" aria-hidden="true">
      <circle cx="20" cy="20" r={radius} fill="none" stroke="rgba(242,240,236,0.35)" strokeWidth="1.5" />
      <circle
        cx="20"
        cy="20"
        r={radius}
        fill="none"
        stroke="#F2F0EC"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
      />
    </svg>
  );
}

/**
 * Adapted from Aceternity UI's File Upload.
 * A blueprint-grid dropzone that lifts under a dragged file. Thumbnails
 * arrive in sequence, each with a steel progress ring.
 */
export function FileUploadDropzone({
  items,
  accept,
  maxFiles,
  disabled = false,
  disabledMessage,
  onFiles,
  onRemove,
}: FileUploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const reduced = useReducedMotion();
  const remaining = Math.max(0, maxFiles - items.length);

  const takeFiles = (list: FileList | File[] | null) => {
    if (!list || disabled || remaining === 0) return;
    onFiles(Array.from(list).slice(0, remaining));
  };

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    takeFiles(event.dataTransfer.files);
  };

  return (
    <div className="space-y-4">
      <motion.label
        onDragEnter={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        animate={
          reduced
            ? undefined
            : { y: dragging ? -6 : 0, scale: dragging ? 1.012 : 1 }
        }
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className={cn(
          "relative flex min-h-36 cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden border border-dashed px-6 py-8 text-center transition-colors",
          dragging
            ? "border-[#17191B] bg-[#17191B]/5 dark:border-[#F2F0EC] dark:bg-[#F2F0EC]/8"
            : "border-[#17191B]/25 dark:border-[#A7A6A3]/35",
          (disabled || remaining === 0) && "cursor-default opacity-70",
        )}
      >
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-arch-dots opacity-70 dark:bg-arch-dots-dark" />
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple
          disabled={disabled || remaining === 0}
          className="sr-only"
          onChange={(event) => {
            takeFiles(event.target.files);
            event.target.value = "";
          }}
        />
        <ImagePlus className="relative h-5 w-5" aria-hidden="true" />
        <span className="relative max-w-sm space-y-1">
          <span className="block font-mono text-[10px] uppercase tracking-[0.2em]">
            {disabled ? "Photographs unavailable" : "Drop photographs of the space"}
          </span>
          <span className="block text-xs leading-[1.6] text-[#5C5B58] dark:text-[#A7A6A3]">
            {disabled
              ? disabledMessage
              : `Up to ${maxFiles} images · JPG, PNG, WebP, or HEIC · 10 MB each`}
          </span>
        </span>
      </motion.label>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <AnimatePresence>
          {items.map((item, index) => (
            <motion.li
              key={item.id}
              layout
              initial={reduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ delay: reduced ? 0 : index * 0.04, duration: 0.35 }}
              className="relative aspect-square overflow-hidden border border-[#17191B]/15 bg-[#17191B] dark:border-[#A7A6A3]/25"
            >
              {item.previewUrl ? (
                // Local object URLs and private blob URLs are not next/image sources.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.previewUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full bg-arch-dots-dark" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#17191B]/80 via-transparent to-[#17191B]/25" />
              {item.status === "uploading" ? (
                <div className="absolute inset-0 flex items-center justify-center">
                  <ProgressRing progress={item.progress} />
                </div>
              ) : null}
              {item.status === "error" ? (
                <p className="absolute inset-x-2 bottom-8 text-[10px] leading-[1.4] text-[#F2F0EC]">
                  {item.error ?? "This photograph could not be sent."}
                </p>
              ) : null}
              <p className="absolute inset-x-2 bottom-2 truncate font-mono text-[9px] uppercase tracking-[0.14em] text-[#F2F0EC]/80">
                {item.name}
              </p>
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                aria-label={`Remove ${item.name}`}
                className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 cursor-pointer items-center justify-center bg-[#17191B]/75 text-[#F2F0EC]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
