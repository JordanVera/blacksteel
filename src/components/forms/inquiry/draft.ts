import type { ProjectInquiryInput } from "@/features/contact/schema";

const DRAFT_KEY = "blacksteel-inquiry-draft";

export interface StoredInquiryPhoto {
  id: string;
  name: string;
  url: string;
}

export interface InquiryDraft {
  values: Partial<ProjectInquiryInput>;
  photos: StoredInquiryPhoto[];
}

export function readInquiryDraft(): InquiryDraft | null {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<InquiryDraft>;
    if (!parsed || typeof parsed !== "object") return null;
    return {
      values:
        parsed.values && typeof parsed.values === "object" ? parsed.values : {},
      photos: Array.isArray(parsed.photos) ? parsed.photos : [],
    };
  } catch {
    return null;
  }
}

export function writeInquiryDraft(draft: InquiryDraft): void {
  sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
}

export function clearInquiryDraft(): void {
  sessionStorage.removeItem(DRAFT_KEY);
}
