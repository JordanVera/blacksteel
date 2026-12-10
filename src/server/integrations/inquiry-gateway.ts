import "server-only";

import { randomBytes } from "node:crypto";
import type {
  ProjectInquiryParsed,
  ProjectInquiryResponse,
} from "@/features/contact/schema";

export interface InquiryDeliveryPayload {
  referenceId: string;
  fullName: string;
  email: string;
  phone: string | null;
  projectLocation: ProjectInquiryParsed["projectLocation"];
  neighborhood: string | null;
  propertyType: ProjectInquiryParsed["propertyType"] | null;
  projectType: ProjectInquiryParsed["projectType"];
  budgetRange: ProjectInquiryParsed["budgetRange"] | null;
  timeline: ProjectInquiryParsed["timeline"] | null;
  designStatus: ProjectInquiryParsed["designStatus"] | null;
  projectDescription: string;
  photoUrls: string[];
  finishBoard: string[];
}

export interface InquiryDeliveryAdapter {
  readonly isConfigured: boolean;
  deliver(payload: InquiryDeliveryPayload): Promise<{ delivered: boolean }>;
}

/**
 * Scaffolded notification & CRM adapter boundary.
 * Replace or extend this gateway when Resend/Postmark and CRM credentials
 * are provisioned in environment variables.
 *
 * Intentionally avoids logging personal inquiry details.
 */
class ScaffoldInquiryAdapter implements InquiryDeliveryAdapter {
  get isConfigured(): boolean {
    return Boolean(
      process.env.RESEND_API_KEY && process.env.INQUIRY_RECIPIENT_EMAIL,
    );
  }

  async deliver(
    payload: InquiryDeliveryPayload,
  ): Promise<{ delivered: boolean }> {
    if (!this.isConfigured || !payload.referenceId) {
      return { delivered: false };
    }

    // Provider integration hook: send `payload` through Resend / Postmark
    // or a CRM webhook once owner-confirmed credentials are configured.
    return { delivered: false };
  }
}

const activeAdapter: InquiryDeliveryAdapter = new ScaffoldInquiryAdapter();

export function createInquiryReferenceId(): string {
  const token = randomBytes(3).toString("hex").toUpperCase();
  return `BS-${token}`;
}

export function serializeInquiry(
  inquiry: ProjectInquiryParsed,
  referenceId: string,
): InquiryDeliveryPayload {
  return {
    referenceId,
    fullName: inquiry.fullName,
    email: inquiry.email,
    phone: inquiry.phone ?? null,
    projectLocation: inquiry.projectLocation,
    neighborhood: inquiry.neighborhood ?? null,
    propertyType: inquiry.propertyType ?? null,
    projectType: inquiry.projectType,
    budgetRange: inquiry.budgetRange ?? null,
    timeline: inquiry.timeline ?? null,
    designStatus: inquiry.designStatus ?? null,
    projectDescription: inquiry.projectDescription,
    photoUrls: inquiry.photoUrls ?? [],
    finishBoard: inquiry.finishBoard ?? [],
  };
}

export async function processProjectInquiry(
  inquiry: ProjectInquiryParsed,
): Promise<ProjectInquiryResponse> {
  const referenceId = createInquiryReferenceId();
  const payload = serializeInquiry(inquiry, referenceId);
  const result = await activeAdapter.deliver(payload);

  if (result.delivered) {
    return {
      status: "delivered",
      referenceId,
      deliveryConfigured: true,
      message:
        "Thank you. Your project inquiry has been received by the BLACKSTEEL studio team.",
    };
  }

  return {
    status: "received_demo",
    referenceId,
    deliveryConfigured: false,
    message:
      "Your brief has been validated under this reference. Email delivery is not connected yet, so a principal will not see it automatically. Please call or write the studio if you do not hear back.",
  };
}
