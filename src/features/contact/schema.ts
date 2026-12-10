import { z } from "zod";
import { MAX_BOARD_FINISHES } from "@/features/finish-board/catalog";

export const PROJECT_LOCATIONS = ["Houston", "Austin", "Other Texas"] as const;

export const PROJECT_TYPES = [
  "Whole-Home Remodeling",
  "Luxury Kitchen Renovation",
  "Custom Bathroom Renovation",
  "Custom Cabinetry & Millwork",
  "Structural Renovation / Addition",
  "General Contracting",
  "Commercial Tenant Improvement",
  "Property Restoration & Reconstruction",
] as const;

export const BUDGET_RANGES = [
  "$50k – $100k",
  "$100k – $250k",
  "$250k – $500k",
  "$500k – $1M",
  "$1M+",
  "To Be Discussed",
] as const;

export const PROJECT_TIMELINES = [
  "Immediate (1–2 months)",
  "Near Term (3–6 months)",
  "Planning Phase (6–12 months)",
  "Flexible / Exploratory",
] as const;

export const PROPERTY_TYPES = [
  "Single-Family Residence",
  "Estate",
  "Condominium",
  "Commercial",
] as const;

export const DESIGN_STATUSES = [
  "No Designer Yet",
  "Working with a Designer",
  "Plans Drawn",
] as const;

export const MAX_INQUIRY_PHOTOS = 8;
export const MAX_INQUIRY_PHOTO_BYTES = 10 * 1024 * 1024;

const INQUIRY_PHOTO_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
] as const;

export const INQUIRY_PHOTO_ACCEPT = INQUIRY_PHOTO_TYPES.join(",");

export function isInquiryPhotoFile(file: { name: string; type: string; size: number }): boolean {
  if (file.size <= 0 || file.size > MAX_INQUIRY_PHOTO_BYTES) return false;
  if ((INQUIRY_PHOTO_TYPES as readonly string[]).includes(file.type)) return true;
  return file.type === "" && /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name);
}

/** True for BLACKSTEEL inquiry uploads on Vercel Blob, public or private. */
export function isInquiryPhotoUrl(value: string): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    const host = url.hostname;
    const validHost =
      host === "blob.vercel-storage.com" ||
      host.endsWith(".blob.vercel-storage.com");
    if (!validHost) return false;
    const pathname = decodeURIComponent(url.pathname);
    return pathname.startsWith("/inquiries/") && !pathname.includes("..");
  } catch {
    return false;
  }
}

const optionalTrimmedString = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined));

const optionalChoice = <const T extends readonly [string, ...string[]]>(
  values: T,
) =>
  z
    .union([z.enum(values), z.literal("")])
    .optional()
    .transform((val) => (val ? val : undefined));

const requiredChoice = <const T extends readonly [string, ...string[]]>(
  values: T,
  message: string,
) =>
  z.union([z.enum(values), z.literal("")]).refine((val) => val !== "", message);

export const projectInquirySchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(120, "Name must be 120 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(160, "Email address is too long."),
  phone: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || /^[+\d()\-.\s]{7,25}$/.test(val),
      "Please enter a valid phone number or leave this field blank.",
    )
    .transform((val) => (val && val.length > 0 ? val : undefined)),
  projectLocation: requiredChoice(
    PROJECT_LOCATIONS,
    "Please select your project market.",
  ),
  neighborhood: optionalTrimmedString(80),
  propertyType: optionalChoice(PROPERTY_TYPES),
  projectType: requiredChoice(
    PROJECT_TYPES,
    "Please select a primary project scope.",
  ),
  budgetRange: optionalChoice(BUDGET_RANGES),
  timeline: optionalChoice(PROJECT_TIMELINES),
  designStatus: optionalChoice(DESIGN_STATUSES),
  projectDescription: z
    .string()
    .trim()
    .min(
      20,
      "Please share at least a brief overview of your space and goals (20+ characters).",
    )
    .max(3000, "Description must be 3,000 characters or fewer."),
  photoUrls: z
    .array(
      z
        .string()
        .trim()
        .refine(
          isInquiryPhotoUrl,
          "Photos must be uploaded through the studio.",
        ),
    )
    .max(MAX_INQUIRY_PHOTOS, "You can attach up to 8 photographs.")
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined)),
  finishBoard: z
    .array(z.string().trim().min(1).max(40))
    .max(MAX_BOARD_FINISHES, "A finish board can hold up to 24 finishes.")
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined)),
  companyWebsite: optionalTrimmedString(200),
});

export type ProjectInquiryInput = z.input<typeof projectInquirySchema>;
export type ProjectInquiryParsed = z.output<typeof projectInquirySchema>;

export const INQUIRY_STEP_ORDER = [
  "scope",
  "place",
  "investment",
  "vision",
  "contact",
] as const;

export type InquiryStepId = (typeof INQUIRY_STEP_ORDER)[number];

export const INQUIRY_STEPS: Record<
  InquiryStepId,
  readonly (keyof ProjectInquiryInput)[]
> = {
  scope: ["projectType"],
  place: ["projectLocation", "neighborhood", "propertyType"],
  investment: ["budgetRange", "timeline", "designStatus"],
  vision: ["projectDescription", "photoUrls", "finishBoard"],
  contact: ["fullName", "email", "phone"],
};

export interface ProjectInquiryResponse {
  status: "received_demo" | "delivered";
  referenceId: string;
  deliveryConfigured: boolean;
  message: string;
}
