import { filterKnownFinishIds } from "@/features/finish-board/catalog";

function toBase64Url(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "");
}

function fromBase64Url(value: string): string {
  const padded =
    value.replaceAll("-", "+").replaceAll("_", "/") +
    "=".repeat((4 - (value.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** Compact, URL-safe encoding of an ordered finish id list. */
export function encodeFinishIds(ids: readonly string[]): string {
  const known = filterKnownFinishIds(ids);
  if (known.length === 0) return "";
  return toBase64Url(known.join(","));
}

/** Returns known finish ids. Invalid tokens and unknown ids are dropped. */
export function decodeFinishIds(token: string | null | undefined): string[] {
  if (!token) return [];
  try {
    const decoded = fromBase64Url(token.trim());
    if (!decoded || /[^a-z0-9,-]/.test(decoded)) return [];
    return filterKnownFinishIds(decoded.split(",").filter(Boolean));
  } catch {
    return [];
  }
}
