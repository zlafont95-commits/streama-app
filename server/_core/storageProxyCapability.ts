import { createHmac, timingSafeEqual } from "node:crypto";
import { ENV } from "./env";

export const SIDECAR_VIDEO_PROXY_TTL_SECONDS = 900;
const MIN_SIGNING_SECRET_BYTES = 32;
const SIDECAR_VIDEO_KEY = /^sidecar\/([1-9]\d*)\/video\/([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\.mp4$/i;

export type SidecarVideoCapabilityResult =
  | { valid: true; ownerId: number }
  | { valid: false; reason: "invalid" | "expired" | "signing_not_configured" };

export function hasStorageProxySigningSecret(): boolean {
  return Buffer.byteLength(ENV.cookieSecret ?? "", "utf8") >= MIN_SIGNING_SECRET_BYTES;
}

export function getSidecarVideoOwnerId(key: string): number | null {
  const match = SIDECAR_VIDEO_KEY.exec(key);
  if (!match) return null;
  const ownerId = Number(match[1]);
  return Number.isSafeInteger(ownerId) && ownerId > 0 ? ownerId : null;
}

function signatureFor(key: string, ownerId: number, expiresAt: number): string {
  if (!hasStorageProxySigningSecret()) {
    throw new Error("JWT_SECRET must contain at least 32 bytes to sign private storage URLs");
  }
  return createHmac("sha256", ENV.cookieSecret)
    .update(`GET\n${key}\n${ownerId}\n${expiresAt}`)
    .digest("hex");
}

export function createSidecarVideoProxyUrl(
  key: string,
  ownerId: number,
  expiresInSeconds = SIDECAR_VIDEO_PROXY_TTL_SECONDS,
  nowMs = Date.now(),
): string {
  if (
    getSidecarVideoOwnerId(key) !== ownerId ||
    !Number.isSafeInteger(ownerId) ||
    ownerId <= 0 ||
    !Number.isInteger(expiresInSeconds) ||
    expiresInSeconds < 1 ||
    expiresInSeconds > SIDECAR_VIDEO_PROXY_TTL_SECONDS
  ) {
    throw new Error("Invalid owner, key, or expiry for private video URL");
  }

  const expiresAt = Math.floor(nowMs / 1000) + expiresInSeconds;
  const signature = signatureFor(key, ownerId, expiresAt);
  const encodedKey = encodeURIComponent(key);
  return `/manus-storage/${encodedKey}?expires=${expiresAt}&signature=${signature}`;
}

export function verifySidecarVideoProxyCapability(
  key: string,
  expiresValue: unknown,
  signatureValue: unknown,
  nowMs = Date.now(),
): SidecarVideoCapabilityResult {
  const ownerId = getSidecarVideoOwnerId(key);
  if (ownerId === null || typeof expiresValue !== "string" || typeof signatureValue !== "string") {
    return { valid: false, reason: "invalid" };
  }
  if (!hasStorageProxySigningSecret()) {
    return { valid: false, reason: "signing_not_configured" };
  }
  if (!/^\d{10}$/.test(expiresValue) || !/^[a-f0-9]{64}$/i.test(signatureValue)) {
    return { valid: false, reason: "invalid" };
  }

  const expiresAt = Number(expiresValue);
  if (!Number.isSafeInteger(expiresAt)) return { valid: false, reason: "invalid" };
  const nowSeconds = Math.floor(nowMs / 1000);
  if (expiresAt <= nowSeconds) return { valid: false, reason: "expired" };
  if (expiresAt > nowSeconds + SIDECAR_VIDEO_PROXY_TTL_SECONDS) {
    return { valid: false, reason: "invalid" };
  }

  const expected = Buffer.from(signatureFor(key, ownerId, expiresAt), "hex");
  const actual = Buffer.from(signatureValue, "hex");
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    return { valid: false, reason: "invalid" };
  }

  return { valid: true, ownerId };
}
