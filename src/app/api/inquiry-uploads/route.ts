import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { extractClientKey, createMemoryRateLimiter } from "@/lib/rate-limit";
import { MAX_INQUIRY_PHOTO_BYTES } from "@/features/contact/schema";

export const runtime = "nodejs";

const ALLOWED_CONTENT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
];

const uploadRateLimiter = createMemoryRateLimiter({
  maxRequests: 20,
  windowMs: 15 * 60 * 1000,
});

function isSafeInquiryPath(pathname: string): boolean {
  if (!pathname.startsWith("inquiries/")) return false;
  if (pathname.includes("..") || pathname.includes("\\")) return false;
  return /^inquiries\/[A-Za-z0-9._-]{1,180}$/.test(pathname);
}

function blobStoreConfigured(): boolean {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID,
  );
}

/**
 * Client-upload token route for private inquiry photographs.
 * Files go directly to Vercel Blob with `access: "private"`; this route
 * only issues a short-lived token. Create the store with:
 * `vercel blob create-store blacksteel-inquiries --access private`
 */
export async function POST(request: Request): Promise<Response> {
  if (!blobStoreConfigured()) {
    return Response.json(
      { error: "Photograph upload is not connected yet." },
      { status: 503 },
    );
  }

  let body: HandleUploadBody;
  try {
    body = (await request.json()) as HandleUploadBody;
  } catch {
    return Response.json({ error: "Invalid upload request." }, { status: 400 });
  }

  if (body.type === "blob.generate-client-token") {
    const limit = uploadRateLimiter.check(
      `inquiry-upload:${extractClientKey(request.headers)}`,
    );
    if (!limit.allowed) {
      return Response.json(
        { error: "Too many photographs from this connection. Please wait a few minutes." },
        { status: 429 },
      );
    }
    if (!isSafeInquiryPath(body.payload.pathname)) {
      return Response.json({ error: "Invalid upload path." }, { status: 400 });
    }
  }

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!isSafeInquiryPath(pathname)) {
          throw new Error("Invalid upload path.");
        }
        return {
          allowedContentTypes: ALLOWED_CONTENT_TYPES,
          maximumSizeInBytes: MAX_INQUIRY_PHOTO_BYTES,
          addRandomSuffix: true,
          allowOverwrite: false,
          validUntil: Date.now() + 15 * 60 * 1000,
        };
      },
    });

    return Response.json(jsonResponse);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Upload could not be started.";
    const missingToken = /token/i.test(message);
    return Response.json(
      {
        error: missingToken
          ? "Photograph upload is not connected yet."
          : "Upload could not be started.",
      },
      { status: missingToken ? 503 : 400 },
    );
  }
}
