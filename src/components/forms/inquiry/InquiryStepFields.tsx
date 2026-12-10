"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import type { FieldErrors, UseFormRegister, UseFormSetValue } from "react-hook-form";
import { NEIGHBORHOOD_GUIDES } from "@/content/neighborhoods";
import { getMediaAsset } from "@/content/media";
import { getFinish } from "@/features/finish-board/catalog";
import {
  BUDGET_RANGES,
  DESIGN_STATUSES,
  INQUIRY_PHOTO_ACCEPT,
  MAX_INQUIRY_PHOTOS,
  PROJECT_LOCATIONS,
  PROJECT_TIMELINES,
  PROJECT_TYPES,
  PROPERTY_TYPES,
  type InquiryStepId,
  type ProjectInquiryInput,
} from "@/features/contact/schema";
import { FileUploadDropzone, type UploadItem } from "@/components/aceternity/FileUploadDropzone";
import { FloatingLabelField } from "@/components/aceternity/FloatingLabelField";
import { SelectionCard } from "@/components/aceternity/SelectionCard";
import { TextGenerateHeading } from "@/components/aceternity/TextGenerateHeading";
import { cn } from "@/lib/utils";

const PROJECT_MEDIA: Record<(typeof PROJECT_TYPES)[number], string> = {
  "Whole-Home Remodeling": "residence-pavilion",
  "Luxury Kitchen Renovation": "kitchen-island",
  "Custom Bathroom Renovation": "bath-sanctuary",
  "Custom Cabinetry & Millwork": "hero-kitchen",
  "Structural Renovation / Addition": "residence-dusk",
  "General Contracting": "exterior-charcoal",
  "Commercial Tenant Improvement": "residence-facade",
  "Property Restoration & Reconstruction": "living-fireplace",
};

const PROJECT_NOTES: Record<(typeof PROJECT_TYPES)[number], string> = {
  "Whole-Home Remodeling": "Rooms, systems, and the way the house is lived in.",
  "Luxury Kitchen Renovation": "Cabinetry, stone, and the room the house gathers in.",
  "Custom Bathroom Renovation": "Wet rooms, vanities, and a quieter daily ritual.",
  "Custom Cabinetry & Millwork": "Furniture-grade built-ins, paneling, and stairs.",
  "Structural Renovation / Addition": "Openings, additions, and the bones of the house.",
  "General Contracting": "A coordinated build with the architect already in place.",
  "Commercial Tenant Improvement": "Studios, galleries, and other refined workspaces.",
  "Property Restoration & Reconstruction": "Bringing a damaged or tired property back.",
};

const STEP_COPY: Record<InquiryStepId, { eyebrow: string; title: string; body: string }> = {
  scope: {
    eyebrow: "Scope",
    title: "What are we shaping?",
    body: "Choose the work that leads. We can widen the brief together.",
  },
  place: {
    eyebrow: "Place",
    title: "Where is the residence?",
    body: "Neighborhood and house type tell us how the project should be built.",
  },
  investment: {
    eyebrow: "Investment",
    title: "How should we pace the work?",
    body: "A range is enough. Nothing here is a quote.",
  },
  vision: {
    eyebrow: "Vision",
    title: "Show us the space.",
    body: "A few sentences, a photograph, or a finish board is plenty to begin.",
  },
  contact: {
    eyebrow: "Review",
    title: "How may we reach you?",
    body: "A principal reads every brief. Nothing is sent to a call center.",
  },
};

function PillSelect({
  label,
  value,
  options,
  layoutId,
  onChange,
}: {
  label: string;
  value: string | undefined;
  options: readonly string[];
  layoutId: string;
  onChange: (next: string) => void;
}) {
  const reduced = useReducedMotion();

  return (
    <fieldset className="space-y-3">
      <legend className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#5C5B58] dark:text-[#A7A6A3]">
        {label}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = value === option;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(selected ? "" : option)}
              className={cn(
                "relative cursor-pointer border px-3.5 py-2.5 text-left text-[11px] uppercase tracking-[0.14em] transition-colors",
                selected
                  ? "border-transparent text-[#F2F0EC] dark:text-[#17191B]"
                  : "border-[#17191B]/18 text-[#17191B] hover:border-[#17191B]/45 dark:border-[#A7A6A3]/30 dark:text-[#F2F0EC] dark:hover:border-[#F2F0EC]/50",
              )}
            >
              {selected ? (
                <motion.span
                  layoutId={layoutId}
                  aria-hidden="true"
                  className="absolute inset-0 bg-[#17191B] dark:bg-[#F2F0EC]"
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 260, damping: 24 }
                  }
                />
              ) : null}
              <span className="relative">{option}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function StepIntro({ step }: { step: InquiryStepId }) {
  const copy = STEP_COPY[step];
  return (
    <div className="space-y-3">
      <p className="eyebrow-label text-[#5C5B58] dark:text-[#A7A6A3]">{copy.eyebrow}</p>
      <TextGenerateHeading
        text={copy.title}
        className="text-3xl leading-[1.05] sm:text-4xl"
      />
      <p className="max-w-[48ch] text-sm leading-[1.7] text-[#34383C] dark:text-[#D8D5CF]">
        {copy.body}
      </p>
    </div>
  );
}

export interface InquiryStepFieldsProps {
  step: InquiryStepId;
  values: ProjectInquiryInput;
  errors: FieldErrors<ProjectInquiryInput>;
  register: UseFormRegister<ProjectInquiryInput>;
  setValue: UseFormSetValue<ProjectInquiryInput>;
  photos: readonly UploadItem[];
  uploadsEnabled: boolean;
  onFiles: (files: File[]) => void;
  onRemovePhoto: (id: string) => void;
  onEditStep: (step: InquiryStepId) => void;
}

export function InquiryStepFields({
  step,
  values,
  errors,
  register,
  setValue,
  photos,
  uploadsEnabled,
  onFiles,
  onRemovePhoto,
  onEditStep,
}: InquiryStepFieldsProps) {
  return (
    <div className="space-y-8">
      <StepIntro step={step} />
      {step === "scope" ? <ScopeStep values={values} errors={errors} setValue={setValue} /> : null}
      {step === "place" ? (
        <PlaceStep values={values} errors={errors} register={register} setValue={setValue} />
      ) : null}
      {step === "investment" ? <InvestmentStep values={values} setValue={setValue} /> : null}
      {step === "vision" ? (
        <VisionStep
          errors={errors}
          register={register}
          values={values}
          photos={photos}
          uploadsEnabled={uploadsEnabled}
          onFiles={onFiles}
          onRemovePhoto={onRemovePhoto}
        />
      ) : null}
      {step === "contact" ? (
        <ContactStep
          values={values}
          errors={errors}
          register={register}
          onEditStep={onEditStep}
        />
      ) : null}
    </div>
  );
}

function ScopeStep({
  values,
  errors,
  setValue,
}: Pick<InquiryStepFieldsProps, "values" | "errors" | "setValue">) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {PROJECT_TYPES.map((type) => {
          const media = getMediaAsset(PROJECT_MEDIA[type]);
          return (
            <SelectionCard
              key={type}
              title={type}
              description={PROJECT_NOTES[type]}
              imageSrc={media.src}
              imageAlt={media.alt}
              selected={values.projectType === type}
              onSelect={() =>
                setValue("projectType", type, { shouldValidate: true, shouldDirty: true })
              }
            />
          );
        })}
      </div>
      {errors.projectType?.message ? (
        <p role="alert" className="text-xs text-[#B85C5C]">
          {errors.projectType.message}
        </p>
      ) : null}
    </div>
  );
}

function PlaceStep({
  values,
  errors,
  register,
  setValue,
}: Pick<InquiryStepFieldsProps, "values" | "errors" | "register" | "setValue">) {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {PROJECT_LOCATIONS.map((market) => (
          <SelectionCard
            key={market}
            eyebrow="Market"
            title={market}
            selected={values.projectLocation === market}
            onSelect={() =>
              setValue("projectLocation", market, {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
          />
        ))}
      </div>
      {errors.projectLocation?.message ? (
        <p role="alert" className="text-xs text-[#B85C5C]">
          {errors.projectLocation.message}
        </p>
      ) : null}
      <FloatingLabelField
        id="neighborhood"
        label="Neighborhood"
        autoComplete="address-level3"
        list="blacksteel-neighborhoods"
        hint="River Oaks, Westlake, Tarrytown, or wherever the house sits."
        error={errors.neighborhood?.message}
        {...register("neighborhood")}
      />
      <datalist id="blacksteel-neighborhoods">
        {NEIGHBORHOOD_GUIDES.map((guide) => (
          <option key={guide.slug} value={guide.name} />
        ))}
      </datalist>
      <PillSelect
        label="Property"
        layoutId="property-pill"
        value={values.propertyType ?? ""}
        options={PROPERTY_TYPES}
        onChange={(next) =>
          setValue("propertyType", next as ProjectInquiryInput["propertyType"], {
            shouldDirty: true,
          })
        }
      />
    </div>
  );
}

function InvestmentStep({
  values,
  setValue,
}: Pick<InquiryStepFieldsProps, "values" | "setValue">) {
  return (
    <div className="space-y-8">
      <PillSelect
        label="Approximate investment"
        layoutId="budget-pill"
        value={values.budgetRange ?? ""}
        options={BUDGET_RANGES}
        onChange={(next) =>
          setValue("budgetRange", next as ProjectInquiryInput["budgetRange"], {
            shouldDirty: true,
          })
        }
      />
      <PillSelect
        label="Timing"
        layoutId="timeline-pill"
        value={values.timeline ?? ""}
        options={PROJECT_TIMELINES}
        onChange={(next) =>
          setValue("timeline", next as ProjectInquiryInput["timeline"], {
            shouldDirty: true,
          })
        }
      />
      <PillSelect
        label="Design"
        layoutId="design-pill"
        value={values.designStatus ?? ""}
        options={DESIGN_STATUSES}
        onChange={(next) =>
          setValue("designStatus", next as ProjectInquiryInput["designStatus"], {
            shouldDirty: true,
          })
        }
      />
    </div>
  );
}

function VisionStep({
  values,
  errors,
  register,
  photos,
  uploadsEnabled,
  onFiles,
  onRemovePhoto,
}: Pick<
  InquiryStepFieldsProps,
  | "values"
  | "errors"
  | "register"
  | "photos"
  | "uploadsEnabled"
  | "onFiles"
  | "onRemovePhoto"
>) {
  const finishIds = values.finishBoard ?? [];
  const finishes = finishIds
    .map((id) => getFinish(id))
    .filter((finish) => Boolean(finish));

  return (
    <div className="space-y-8">
      <FloatingLabelField
        id="projectDescription"
        label="Project description"
        multiline
        error={errors.projectDescription?.message}
        {...register("projectDescription")}
      />
      <FileUploadDropzone
        items={photos}
        accept={INQUIRY_PHOTO_ACCEPT}
        maxFiles={MAX_INQUIRY_PHOTOS}
        disabled={!uploadsEnabled}
        disabledMessage="Photograph upload is not connected in this environment. Describe the space, and we will look at images during the consultation."
        onFiles={onFiles}
        onRemove={onRemovePhoto}
      />
      <div className="space-y-4 border-t border-[#17191B]/12 pt-6 dark:border-[#A7A6A3]/20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow-label text-[#5C5B58] dark:text-[#A7A6A3]">Finish board</p>
            <p className="mt-2 text-sm text-[#34383C] dark:text-[#D8D5CF]">
              {finishes.length > 0
                ? `${finishes.length} finish${finishes.length === 1 ? "" : "es"} attached to this brief.`
                : "No palette attached yet."}
            </p>
          </div>
          <Link
            href="/finish-board"
            className="shrink-0 text-[11px] uppercase tracking-[0.16em] underline-offset-4 hover:underline"
          >
            {finishes.length > 0 ? "Edit board" : "Compose a board"}
          </Link>
        </div>
        {finishes.length > 0 ? (
          <ul className="flex gap-2 overflow-x-auto pb-1">
            {finishes.map((finish) =>
              finish ? (
                <li key={finish.id} className="w-24 shrink-0">
                  <div className="relative aspect-square overflow-hidden border border-[#17191B]/15 dark:border-[#A7A6A3]/25">
                    <div className="absolute inset-0" style={{ background: finish.texture }} />
                    <Image
                      src={finish.imageSrc}
                      alt=""
                      fill
                      sizes="96px"
                      className="object-cover"
                      style={{ objectPosition: finish.objectPosition }}
                    />
                    <div
                      className="absolute inset-x-0 bottom-0 h-1"
                      style={{ background: finish.swatch }}
                    />
                  </div>
                  <p className="mt-1.5 truncate font-mono text-[9px] uppercase tracking-[0.14em] text-[#5C5B58] dark:text-[#A7A6A3]">
                    {finish.name}
                  </p>
                </li>
              ) : null,
            )}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

function ContactStep({
  values,
  errors,
  register,
  onEditStep,
}: Pick<InquiryStepFieldsProps, "values" | "errors" | "register" | "onEditStep">) {
  const rows: { label: string; value: string; step: InquiryStepId }[] = [
    { label: "Scope", value: shown(values.projectType), step: "scope" },
    { label: "Market", value: shown(values.projectLocation), step: "place" },
    { label: "Neighborhood", value: shown(values.neighborhood), step: "place" },
    { label: "Property", value: shown(values.propertyType), step: "place" },
    { label: "Investment", value: shown(values.budgetRange), step: "investment" },
    { label: "Timing", value: shown(values.timeline), step: "investment" },
    { label: "Design", value: shown(values.designStatus), step: "investment" },
    {
      label: "Photographs",
      value: `${values.photoUrls?.length ?? 0} attached`,
      step: "vision",
    },
    {
      label: "Finish board",
      value:
        (values.finishBoard?.length ?? 0) > 0
          ? `${values.finishBoard?.length} finishes`
          : "Not attached",
      step: "vision",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
        <FloatingLabelField
          id="fullName"
          label="Full name"
          autoComplete="name"
          error={errors.fullName?.message}
          {...register("fullName")}
        />
        <FloatingLabelField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <div className="sm:col-span-2">
          <FloatingLabelField
            id="phone"
            label="Phone, if you prefer a call"
            type="tel"
            autoComplete="tel"
            error={errors.phone?.message}
            {...register("phone")}
          />
        </div>
      </div>
      <dl className="divide-y divide-[#17191B]/12 border-y border-[#17191B]/12 dark:divide-[#A7A6A3]/20 dark:border-[#A7A6A3]/20">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-4 py-3">
            <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5C5B58] dark:text-[#A7A6A3]">
              {row.label}
            </dt>
            <dd className="flex items-baseline gap-3 text-right text-sm">
              <span>{row.value}</span>
              <button
                type="button"
                onClick={() => onEditStep(row.step)}
                className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.16em] text-[#5C5B58] underline-offset-4 hover:underline dark:text-[#A7A6A3]"
              >
                Edit
              </button>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function shown(value: string | undefined): string {
  return value && value.trim() ? value : "Not specified";
}
