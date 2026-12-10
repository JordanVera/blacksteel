"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import {
  INQUIRY_STEP_ORDER,
  INQUIRY_STEPS,
  MAX_INQUIRY_PHOTOS,
  isInquiryPhotoFile,
  isInquiryPhotoUrl,
  projectInquirySchema,
  type InquiryStepId,
  type ProjectInquiryInput,
  type ProjectInquiryParsed,
  type ProjectInquiryResponse,
} from "@/features/contact/schema";
import { decodeFinishIds } from "@/features/finish-board/codec";
import { useTRPC } from "@/server/trpc/client";
import { MovingBorderButton } from "@/components/aceternity/MovingBorderButton";
import { MultiStepLoader } from "@/components/aceternity/MultiStepLoader";
import { SpotlightBeams } from "@/components/aceternity/SpotlightBeams";
import { SteelProgressRail } from "@/components/aceternity/SteelProgressRail";
import {
  clearInquiryDraft,
  readInquiryDraft,
  writeInquiryDraft,
  type StoredInquiryPhoto,
} from "@/components/forms/inquiry/draft";
import { InquiryStepFields } from "@/components/forms/inquiry/InquiryStepFields";
import type { UploadItem } from "@/components/aceternity/FileUploadDropzone";

const RAIL: { id: InquiryStepId; index: string; label: string }[] = [
  { id: "scope", index: "01", label: "Scope" },
  { id: "place", index: "02", label: "Place" },
  { id: "investment", index: "03", label: "Investment" },
  { id: "vision", index: "04", label: "Vision" },
  { id: "contact", index: "05", label: "Review" },
];

const EMPTY_INQUIRY: ProjectInquiryInput = {
  fullName: "",
  email: "",
  phone: "",
  projectLocation: "",
  neighborhood: "",
  propertyType: "",
  projectType: "",
  budgetRange: "",
  timeline: "",
  designStatus: "",
  projectDescription: "",
  photoUrls: [],
  finishBoard: [],
  companyWebsite: "",
};

interface InquiryPhoto extends UploadItem {
  url?: string;
  previewUrl: string;
}

const stepVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction * 36,
    filter: "blur(8px)",
    scale: 0.985,
  }),
  center: {
    opacity: 1,
    x: 0,
    filter: "blur(0px)",
    scale: 1,
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction * -28,
    filter: "blur(8px)",
    scale: 0.985,
  }),
};

function safeUploadName(name: string): string {
  const base = name.split(/[/\\]/).pop() ?? "photo";
  const cleaned = base.replace(/[^A-Za-z0-9._-]/g, "").slice(0, 80);
  return cleaned.length > 0 ? cleaned : "photo.jpg";
}

function contentTypeFor(file: File): string {
  if (file.type) return file.type;
  if (/\.png$/i.test(file.name)) return "image/png";
  if (/\.webp$/i.test(file.name)) return "image/webp";
  if (/\.heic$/i.test(file.name)) return "image/heic";
  if (/\.heif$/i.test(file.name)) return "image/heif";
  return "image/jpeg";
}

function uploadErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : "";
  if (/not connected|token|503/i.test(message)) {
    return "Photograph upload is not connected yet. You can still send the brief.";
  }
  if (/content type|not allowed|invalid/i.test(message)) {
    return "Use a JPG, PNG, WebP, or HEIC image.";
  }
  if (/size|too large|maximum/i.test(message)) {
    return "Each photograph must be 10 MB or smaller.";
  }
  return "This photograph could not be uploaded.";
}

function storedPhotos(photos: readonly InquiryPhoto[]): StoredInquiryPhoto[] {
  return photos.flatMap((photo) =>
    photo.status === "done" && photo.url
      ? [{ id: photo.id, name: photo.name, url: photo.url }]
      : [],
  );
}

export function InquiryWizard({
  initialBoardToken,
  photoUploadsEnabled,
}: {
  initialBoardToken?: string;
  photoUploadsEnabled: boolean;
}) {
  const trpc = useTRPC();
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [photos, setPhotos] = useState<InquiryPhoto[]>([]);
  const [ready, setReady] = useState(false);
  const [phase, setPhase] = useState<"form" | "submitting" | "success">("form");
  const [stage, setStage] = useState(0);
  const [result, setResult] = useState<ProjectInquiryResponse | null>(null);
  const submitted = useRef(false);
  const photosRef = useRef(photos);
  photosRef.current = photos;

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    reset,
    setValue,
    getValues,
    formState: { errors, isSubmitted },
  } = useForm<ProjectInquiryInput, unknown, ProjectInquiryParsed>({
    resolver: zodResolver(projectInquirySchema),
    defaultValues: EMPTY_INQUIRY,
  });

  const values = watch();
  const uploadsInFlight = photos.some((photo) => photo.status === "uploading");
  const stepId = INQUIRY_STEP_ORDER[step] ?? "scope";
  const lastStep = step === INQUIRY_STEP_ORDER.length - 1;

  useEffect(() => {
    const draft = readInquiryDraft();
    if (draft) {
      reset({ ...EMPTY_INQUIRY, ...draft.values, companyWebsite: "" });
      setPhotos(
        draft.photos
          .filter((photo) => photo.url && isInquiryPhotoUrl(photo.url))
          .map((photo) => ({
            id: photo.id,
            name: photo.name,
            url: photo.url,
            previewUrl: photo.url,
            progress: 100,
            status: "done" as const,
          })),
      );
    }
    if (initialBoardToken) {
      setValue("finishBoard", decodeFinishIds(initialBoardToken), {
        shouldDirty: true,
      });
    }
    setReady(true);
  }, [initialBoardToken, reset, setValue]);

  useEffect(() => {
    if (!ready || submitted.current) return;
    writeInquiryDraft({
      values: getValues(),
      photos: storedPhotos(photos),
    });
  }, [ready, values, photos, getValues]);

  useEffect(() => {
    if (!ready) return;
    setValue(
      "photoUrls",
      photos.flatMap((photo) =>
        photo.status === "done" && photo.url ? [photo.url] : [],
      ),
    );
  }, [photos, ready, setValue]);

  useEffect(() => {
    return () => {
      for (const photo of photosRef.current) {
        if (photo.previewUrl.startsWith("blob:")) {
          URL.revokeObjectURL(photo.previewUrl);
        }
      }
    };
  }, []);

  const submitMutation = useMutation(trpc.inquiry.submit.mutationOptions());

  const goTo = (index: number) => {
    if (index < 0 || index >= step) return;
    setDirection(-1);
    setStep(index);
  };

  const goNext = async () => {
    const fields = INQUIRY_STEPS[stepId];
    const valid = await trigger([...fields]);
    if (!valid || uploadsInFlight) return;
    setDirection(1);
    setStep((current) => Math.min(current + 1, INQUIRY_STEP_ORDER.length - 1));
  };

  const onFiles = (files: File[]) => {
    const room = MAX_INQUIRY_PHOTOS - photosRef.current.length;
    for (const file of files.slice(0, room)) {
      const id = crypto.randomUUID();
      const previewUrl = URL.createObjectURL(file);
      if (!isInquiryPhotoFile(file)) {
        setPhotos((current) => [
          ...current,
          {
            id,
            name: file.name,
            previewUrl,
            progress: 0,
            status: "error",
            error:
              file.size > 10 * 1024 * 1024
                ? "Each photograph must be 10 MB or smaller."
                : "Use a JPG, PNG, WebP, or HEIC image.",
          },
        ]);
        continue;
      }
      setPhotos((current) => [
        ...current,
        { id, name: file.name, previewUrl, progress: 0, status: "uploading" },
      ]);
      void uploadPhoto(id, file);
    }
  };

  const uploadPhoto = async (id: string, file: File) => {
    try {
      const { upload } = await import("@vercel/blob/client");
      const blob = await upload(`inquiries/${safeUploadName(file.name)}`, file, {
        access: "private",
        handleUploadUrl: "/api/inquiry-uploads",
        contentType: contentTypeFor(file),
        onUploadProgress: ({ percentage }) => {
          setPhotos((current) =>
            current.map((photo) =>
              photo.id === id ? { ...photo, progress: percentage } : photo,
            ),
          );
        },
      });
      if (!isInquiryPhotoUrl(blob.url)) {
        throw new Error("The studio could not confirm this upload.");
      }
      setPhotos((current) =>
        current.map((photo) =>
          photo.id === id
            ? { ...photo, url: blob.url, progress: 100, status: "done" }
            : photo,
        ),
      );
    } catch (error) {
      setPhotos((current) =>
        current.map((photo) =>
          photo.id === id
            ? { ...photo, status: "error", error: uploadErrorMessage(error) }
            : photo,
        ),
      );
    }
  };

  const onRemovePhoto = (id: string) => {
    setPhotos((current) => {
      const target = current.find((photo) => photo.id === id);
      if (target?.previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return current.filter((photo) => photo.id !== id);
    });
  };

  const onValid = async (parsed: ProjectInquiryParsed) => {
    setPhase("submitting");
    setStage(0);
    const timers = [
      window.setTimeout(() => setStage(1), 550),
      window.setTimeout(() => setStage(2), 1100),
    ];
    const minimum = new Promise((resolve) => window.setTimeout(resolve, 1650));
    try {
      const response = await submitMutation.mutateAsync(parsed);
      await minimum;
      submitted.current = true;
      clearInquiryDraft();
      setResult(response);
      setPhase("success");
    } catch {
      setPhase("form");
    } finally {
      timers.forEach((timer) => window.clearTimeout(timer));
    }
  };

  if (phase === "success" && result) {
    return (
      <InquirySuccess
        result={result}
        onReset={() => {
          submitted.current = false;
          setResult(null);
          setPhase("form");
          setStep(0);
          setPhotos([]);
          reset(EMPTY_INQUIRY);
        }}
      />
    );
  }

  return (
    <form
      onSubmit={(event) => {
        if (!lastStep) {
          event.preventDefault();
          void goNext();
          return;
        }
        void handleSubmit(onValid)(event);
      }}
      noValidate
      className="glass-surface relative overflow-hidden p-6 sm:p-10"
    >
      <div aria-hidden="true" className="hidden">
        <label htmlFor="companyWebsite">Company website</label>
        <input
          id="companyWebsite"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register("companyWebsite")}
        />
      </div>

      <SteelProgressRail steps={RAIL} current={step} onStepSelect={goTo} />

      <div className="relative mt-8 min-h-[28rem]">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={stepId}
            custom={direction}
            variants={reduced ? undefined : stepVariants}
            initial={reduced ? false : "enter"}
            animate="center"
            exit="exit"
            transition={
              reduced
                ? { duration: 0 }
                : { type: "spring", stiffness: 260, damping: 24 }
            }
          >
            <InquiryStepFields
              step={stepId}
              values={values}
              errors={errors}
              register={register}
              setValue={setValue}
              photos={photos}
              uploadsEnabled={photoUploadsEnabled}
              onFiles={onFiles}
              onRemovePhoto={onRemovePhoto}
              onEditStep={(target) => {
                const index = INQUIRY_STEP_ORDER.indexOf(target);
                if (index >= 0) goTo(index);
              }}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {submitMutation.isError ? (
        <p role="alert" className="mt-6 text-sm text-[#B85C5C]">
          {submitMutation.error.message}
        </p>
      ) : null}
      {isSubmitted && lastStep && Object.keys(errors).length > 0 ? (
        <p role="alert" className="mt-6 text-sm text-[#B85C5C]">
          A few answers still need attention. Use Edit to return to them.
        </p>
      ) : null}

      <div className="mt-10 flex flex-col gap-4 border-t border-[#17191B]/12 pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-[#A7A6A3]/20">
        {step > 0 ? (
          <button
            type="button"
            onClick={() => goTo(step - 1)}
            className="inline-flex cursor-pointer items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#5C5B58] dark:text-[#A7A6A3]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back
          </button>
        ) : (
          <p className="text-[11px] leading-[1.6] text-[#5C5B58] dark:text-[#A7A6A3]">
            Private by design. We never share a client brief.
          </p>
        )}

        {lastStep ? (
          <MovingBorderButton
            type="submit"
            disabled={phase === "submitting" || uploadsInFlight}
            variant="obsidian"
          >
            <span>{uploadsInFlight ? "Uploading photographs" : "Submit inquiry"}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </MovingBorderButton>
        ) : (
          <button
            type="button"
            onClick={() => void goNext()}
            disabled={uploadsInFlight}
            className="inline-flex cursor-pointer items-center justify-center gap-2.5 border border-[#17191B] bg-[#17191B] px-7 py-4 font-mono text-[11px] uppercase tracking-[0.2em] text-[#F2F0EC] transition-colors hover:bg-[#34383C] disabled:opacity-50 dark:border-[#F2F0EC] dark:bg-[#F2F0EC] dark:text-[#17191B] dark:hover:bg-[#D8D5CF]"
          >
            {uploadsInFlight ? "Uploading photographs" : "Continue"}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {phase === "submitting" ? <MultiStepLoader stage={stage} /> : null}
    </form>
  );
}

function InquirySuccess({
  result,
  onReset,
}: {
  result: ProjectInquiryResponse;
  onReset: () => void;
}) {
  const reduced = useReducedMotion();

  return (
    <div
      role="status"
      aria-live="polite"
      className="glass-surface relative overflow-hidden p-8 sm:p-12"
    >
      <SpotlightBeams idPrefix="inquiry-success" className="opacity-80" />
      <div className="relative z-10 space-y-6">
        <svg viewBox="0 0 48 48" className="h-12 w-12" aria-hidden="true">
          <motion.circle
            cx="24"
            cy="24"
            r="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            initial={reduced ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: reduced ? 0 : 0.6 }}
          />
          <motion.path
            d="M15 24.5 L21 30.5 L33 17.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduced ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: reduced ? 0 : 0.45, delay: reduced ? 0 : 0.35 }}
          />
        </svg>
        <div className="space-y-3">
          <p className="eyebrow-label text-[#5C5B58] dark:text-[#A7A6A3]">
            Inquiry received
          </p>
          <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
            Your brief is with the studio.
          </h2>
          <p className="font-mono text-sm tracking-[0.18em]">
            {result.referenceId.split("").map((character, index) => (
              <motion.span
                key={`${character}-${index}`}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduced ? 0 : 0.35 + index * 0.05 }}
              >
                {character}
              </motion.span>
            ))}
          </p>
        </div>
        <p className="max-w-[52ch] text-sm leading-[1.72] text-[#34383C] dark:text-[#D8D5CF]">
          {result.message}
        </p>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex cursor-pointer items-center gap-2 border border-[#17191B]/30 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.18em] dark:border-[#F2F0EC]/30"
        >
          Submit another inquiry
        </button>
      </div>
    </div>
  );
}
