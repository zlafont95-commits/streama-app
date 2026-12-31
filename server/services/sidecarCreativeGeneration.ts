import crypto from "node:crypto";
import { TRPCError } from "@trpc/server";
import { ENV } from "../_core/env";
import {
  createSidecarVideoProxyUrl,
  hasStorageProxySigningSecret,
  SIDECAR_VIDEO_PROXY_TTL_SECONDS,
} from "../_core/storageProxyCapability";
import { storagePut } from "../storage";
import { finishSidecarVideoGeneration, reserveSidecarVideoGeneration } from "./sidecarVideoQuota";
import { validatePlayableMp4 } from "./mp4Validation";

const GOOGLE_INTERACTIONS_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
const GOOGLE_API_ORIGIN = "https://generativelanguage.googleapis.com";
const MAX_PROVIDER_JSON_BYTES = 160 * 1024 * 1024;
const MAX_VIDEO_BYTES = 120 * 1024 * 1024;
const MAX_FILE_METADATA_BYTES = 1024 * 1024;
const SIGNED_URL_SECONDS = SIDECAR_VIDEO_PROXY_TTL_SECONDS;
const REQUEST_TIMEOUT_MS = 240_000;
const GOOGLE_FILE_POLL_INTERVAL_MS = 5_000;

export type SidecarCreativeCapabilities = {
  writing: {
    available: boolean;
    provider: "Google Gemini API";
    model: string;
    reason?: "configure_gemini_api_key";
  };
  video: {
    available: boolean;
    provider: "Google Gemini API";
    model: string;
    storageAvailable: boolean;
    privateSigningAvailable: boolean;
    quotaTrackingConfigured: boolean;
    reason?:
      | "configure_gemini_api_key"
      | "configure_managed_storage"
      | "configure_storage_signing_secret"
      | "configure_video_quota_database";
  };
};

export type GeneratedSidecarVideo = {
  status: "generated";
  source: "live_provider";
  provider: "Google Gemini API";
  model: string;
  mediaType: "video/mp4";
  videoUrl: string;
  signedUrlExpiresInSeconds: number;
  requestedDurationSeconds: number;
  byteLength: number;
  generatedAt: string;
};

type ProviderVideoOutput = { data?: string; uri?: string; status?: string };

function hasManagedStorageConfig() {
  return Boolean(ENV.forgeApiUrl && ENV.forgeApiKey);
}

export function getSidecarCreativeCapabilities(): SidecarCreativeCapabilities {
  const hasGeminiKey = Boolean(ENV.geminiApiKey);
  const storageAvailable = hasManagedStorageConfig();
  const privateSigningAvailable = hasStorageProxySigningSecret();
  const quotaTrackingConfigured = Boolean(ENV.databaseUrl);
  const model = ENV.sidecarVideoModel || "gemini-omni-1.2-flash";
  return {
    writing: {
      available: hasGeminiKey,
      provider: "Google Gemini API",
      model: ENV.sidecarWritingModel || "gemini-3.8-flash",
      ...(hasGeminiKey ? {} : { reason: "configure_gemini_api_key" as const }),
    },
    video: {
      available: hasGeminiKey && storageAvailable && privateSigningAvailable && quotaTrackingConfigured,
      provider: "Google Gemini API",
      model,
      storageAvailable,
      privateSigningAvailable,
      quotaTrackingConfigured,
      ...(!hasGeminiKey
        ? { reason: "configure_gemini_api_key" as const }
        : !storageAvailable
          ? { reason: "configure_managed_storage" as const }
          : !privateSigningAvailable
            ? { reason: "configure_storage_signing_secret" as const }
            : !quotaTrackingConfigured
              ? { reason: "configure_video_quota_database" as const }
              : {}),
    },
  };
}

function readModelVideo(payload: any): ProviderVideoOutput {
  const interaction = payload?.interaction ?? payload;
  const direct = interaction?.output_video ?? interaction?.outputVideo;
  if (direct && typeof direct === "object") {
    return {
      data: typeof direct.data === "string" ? direct.data : undefined,
      uri: typeof direct.uri === "string" ? direct.uri : undefined,
      status: typeof interaction.status === "string" ? interaction.status : undefined,
    };
  }

  const outputContent = Array.isArray(interaction?.steps)
    ? interaction.steps
        .filter((step: any) => step?.type === "model_output")
        .flatMap((step: any) => Array.isArray(step.content) ? step.content : [])
        .find((content: any) => content?.type === "video")
    : undefined;

  return {
    data: typeof outputContent?.data === "string" ? outputContent.data : undefined,
    uri: typeof outputContent?.uri === "string" ? outputContent.uri : undefined,
    status: typeof interaction?.status === "string" ? interaction.status : undefined,
  };
}

function assertBeforeDeadline(deadlineAt: number) {
  const remaining = deadlineAt - Date.now();
  if (remaining <= 0) throw new Error("Video generation exceeded its four-minute end-to-end deadline");
  return remaining;
}

async function readResponseLimited(response: Response, limitBytes: number, deadlineAt: number): Promise<Buffer> {
  const announcedLength = Number(response.headers.get("content-length"));
  if (Number.isFinite(announcedLength) && announcedLength > limitBytes) {
    throw new Error("Provider response exceeded the media size limit");
  }
  if (!response.body) return Buffer.alloc(0);
  const reader = response.body.getReader();
  const chunks: Buffer[] = [];
  let length = 0;
  while (true) {
    assertBeforeDeadline(deadlineAt);
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = Buffer.from(value);
    length += chunk.length;
    if (length > limitBytes) {
      await reader.cancel().catch(() => undefined);
      throw new Error("Provider response exceeded the media size limit");
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, length);
}

function decodeVideoData(data: string): Buffer {
  const encoded = data.startsWith("data:video/mp4;base64,") ? data.slice("data:video/mp4;base64,".length) : data;
  if (!encoded || encoded.length > Math.ceil(MAX_VIDEO_BYTES * 4 / 3) + 16) {
    throw new Error("Provider returned an invalid video payload");
  }
  const bytes = Buffer.from(encoded, "base64");
  if (!bytes.length || bytes.length > MAX_VIDEO_BYTES) throw new Error("Provider returned an invalid video payload");
  return bytes;
}

function parseGoogleDownloadUri(uri: string): { fileId: string; downloadUrl: URL } {
  const url = new URL(uri);
  if (
    url.protocol !== "https:" ||
    url.origin !== GOOGLE_API_ORIGIN ||
    url.username ||
    url.password ||
    url.hash
  ) {
    throw new Error("Provider returned an unsupported media URL");
  }
  const match = url.pathname.match(/^\/v1beta\/files\/([A-Za-z0-9_-]{1,256}):download$/);
  if (!match) throw new Error("Provider returned an unsupported Google video-file path");
  const query = [...url.searchParams.entries()];
  if (query.some(([key, value]) => key !== "alt" || value !== "media") || query.length > 1) {
    throw new Error("Provider returned unsupported Google video download parameters");
  }
  const fileId = match[1];
  return {
    fileId,
    downloadUrl: new URL(`/v1beta/files/${fileId}:download?alt=media`, GOOGLE_API_ORIGIN),
  };
}

const GOOGLE_REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);
const MAX_GOOGLE_REDIRECTS = 5;
const CROSS_ORIGIN_SENSITIVE_HEADERS = [
  "authorization",
  "proxy-authorization",
  "cookie",
  "x-api-key",
  "x-goog-api-key",
];

async function fetchGoogleApi(
  url: string | URL,
  init: RequestInit,
  options: { allowCrossOriginRedirect?: boolean } = {},
): Promise<Response> {
  let currentUrl = new URL(url);
  if (currentUrl.protocol !== "https:" || currentUrl.origin !== GOOGLE_API_ORIGIN) {
    throw new Error("Google API requests must start at the trusted HTTPS origin");
  }

  let method = (init.method ?? "GET").toUpperCase();
  let body = init.body;
  const headers = new Headers(init.headers);
  let credentialsStripped = false;

  for (let redirectCount = 0; ; redirectCount += 1) {
    const requestHeaders = new Headers(headers);
    const response = await fetch(currentUrl, {
      ...init,
      method,
      headers: requestHeaders,
      body,
      redirect: "manual",
    });
    if (!GOOGLE_REDIRECT_STATUSES.has(response.status)) return response;

    const location = response.headers.get("location");
    if (!location) return response;
    if (redirectCount >= MAX_GOOGLE_REDIRECTS) {
      await response.body?.cancel().catch(() => undefined);
      throw new Error("Google API exceeded the redirect limit");
    }

    let nextUrl: URL;
    try {
      nextUrl = new URL(location, currentUrl);
    } catch {
      await response.body?.cancel().catch(() => undefined);
      throw new Error("Google API returned an invalid redirect URL");
    }
    if (nextUrl.protocol !== "https:" || nextUrl.username || nextUrl.password || nextUrl.hash) {
      await response.body?.cancel().catch(() => undefined);
      throw new Error("Google API returned an unsupported redirect URL");
    }

    const crossOrigin = nextUrl.origin !== currentUrl.origin;
    if (crossOrigin) {
      const safeCrossOriginGet = options.allowCrossOriginRedirect && (method === "GET" || method === "HEAD");
      if (!safeCrossOriginGet) {
        await response.body?.cancel().catch(() => undefined);
        throw new Error("Google API credentialed requests cannot redirect off-origin");
      }
      for (const header of CROSS_ORIGIN_SENSITIVE_HEADERS) headers.delete(header);
      credentialsStripped = true;
    }
    if (credentialsStripped) {
      for (const header of CROSS_ORIGIN_SENSITIVE_HEADERS) headers.delete(header);
    }

    if (
      (response.status === 303 && method !== "HEAD") ||
      ((response.status === 301 || response.status === 302) && method === "POST")
    ) {
      method = "GET";
      body = undefined;
      headers.delete("content-encoding");
      headers.delete("content-length");
      headers.delete("content-type");
      headers.delete("transfer-encoding");
    }

    await response.body?.cancel().catch(() => undefined);
    currentUrl = nextUrl;
  }
}

function sleepWithSignal(milliseconds: number, signal: AbortSignal, deadlineAt: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const duration = Math.min(milliseconds, assertBeforeDeadline(deadlineAt));
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, duration);
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal.reason ?? new Error("Video generation was aborted"));
    };
    if (signal.aborted) onAbort();
    else signal.addEventListener("abort", onAbort, { once: true });
  });
}

async function waitForGoogleFileReady(fileId: string, signal: AbortSignal, deadlineAt: number): Promise<void> {
  const metadataUrl = new URL(`/v1beta/files/${fileId}`, GOOGLE_API_ORIGIN);
  while (true) {
    assertBeforeDeadline(deadlineAt);
    const response = await fetchGoogleApi(metadataUrl, {
      method: "GET",
      headers: { "x-goog-api-key": ENV.geminiApiKey },
      signal,
    });
    if (!response.ok) throw new Error(`Google file readiness check failed (${response.status})`);

    const bytes = await readResponseLimited(response, MAX_FILE_METADATA_BYTES, deadlineAt);
    let metadata: { name?: string; state?: string };
    try {
      metadata = JSON.parse(bytes.toString("utf8"));
    } catch {
      throw new Error("Google returned unreadable video-file metadata");
    }
    if (metadata.name && metadata.name !== `files/${fileId}`) {
      throw new Error("Google returned metadata for a different video file");
    }
    if (metadata.state === "ACTIVE") return;
    if (metadata.state === "FAILED") throw new Error("Google reported that the generated video file failed processing");
    if (metadata.state !== "PROCESSING" && metadata.state !== "STATE_UNSPECIFIED") {
      throw new Error("Google returned an unsupported video-file state");
    }
    await sleepWithSignal(GOOGLE_FILE_POLL_INTERVAL_MS, signal, deadlineAt);
  }
}

async function downloadProviderVideo(uri: string, signal: AbortSignal, deadlineAt: number): Promise<Buffer> {
  const { fileId, downloadUrl } = parseGoogleDownloadUri(uri);
  await waitForGoogleFileReady(fileId, signal, deadlineAt);
  assertBeforeDeadline(deadlineAt);
  const response = await fetchGoogleApi(downloadUrl, {
    method: "GET",
    headers: { "x-goog-api-key": ENV.geminiApiKey },
    signal,
  }, { allowCrossOriginRedirect: true });
  if (!response.ok) throw new Error("Provider video download failed");
  return readResponseLimited(response, MAX_VIDEO_BYTES, deadlineAt);
}

function timeoutError(): TRPCError {
  return new TRPCError({
    code: "TIMEOUT",
    message: "Video generation exceeded the four-minute request deadline and was stopped.",
  });
}

function isDeadlineExpired(deadlineAt: number, signal: AbortSignal): boolean {
  return Date.now() >= deadlineAt || signal.aborted;
}

async function generateAndStoreVideo(input: {
  userId: number;
  prompt: string;
  requestedDurationSeconds: number;
  model: string;
  signal: AbortSignal;
  deadlineAt: number;
}): Promise<GeneratedSidecarVideo> {
  const prompt = `${input.prompt.trim()}\n\nCreate a short cinematic video, approximately ${input.requestedDurationSeconds} seconds long. This is a requested target; the provider controls the final duration.`;

  let providerResponse: Response;
  try {
    providerResponse = await fetchGoogleApi(GOOGLE_INTERACTIONS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": ENV.geminiApiKey,
      },
      body: JSON.stringify({
        model: input.model,
        input: prompt,
        response_format: { type: "video", delivery: "uri" },
      }),
      signal: input.signal,
    });
  } catch (error) {
    if (isDeadlineExpired(input.deadlineAt, input.signal)) throw timeoutError();
    throw new TRPCError({ code: "BAD_GATEWAY", message: "The video provider could not be reached. No video was generated." });
  }

  if (!providerResponse.ok) {
    throw new TRPCError({ code: "BAD_GATEWAY", message: `The video provider returned an error (${providerResponse.status}). No video was generated.` });
  }

  let providerPayload: any;
  try {
    const raw = await readResponseLimited(providerResponse, MAX_PROVIDER_JSON_BYTES, input.deadlineAt);
    providerPayload = JSON.parse(raw.toString("utf8"));
  } catch {
    if (isDeadlineExpired(input.deadlineAt, input.signal)) throw timeoutError();
    throw new TRPCError({ code: "BAD_GATEWAY", message: "The video provider returned an unreadable response. No video was generated." });
  }

  const output = readModelVideo(providerPayload);
  if (output.status && output.status !== "completed") {
    throw new TRPCError({ code: "BAD_GATEWAY", message: "The video provider did not finish this request. No video was generated." });
  }

  let videoBytes: Buffer;
  try {
    if (output.data) {
      videoBytes = decodeVideoData(output.data);
    } else if (output.uri) {
      videoBytes = await downloadProviderVideo(output.uri, input.signal, input.deadlineAt);
    } else {
      throw new Error("Provider did not return video data or a file URI");
    }
    assertBeforeDeadline(input.deadlineAt);
    if (!videoBytes.length || videoBytes.length > MAX_VIDEO_BYTES) throw new Error("Provider video exceeded the media size limit");
    await validatePlayableMp4(videoBytes, input.deadlineAt);
  } catch {
    if (isDeadlineExpired(input.deadlineAt, input.signal)) throw timeoutError();
    throw new TRPCError({ code: "BAD_GATEWAY", message: "The provider did not return a valid, fully decodable MP4. No video was saved." });
  }

  assertBeforeDeadline(input.deadlineAt);
  const storageKey = `sidecar/${input.userId}/video/${crypto.randomUUID()}.mp4`;
  try {
    const stored = await storagePut(storageKey, videoBytes, "video/mp4", input.signal);
    assertBeforeDeadline(input.deadlineAt);
    if (stored.key !== storageKey) throw new Error("Storage returned a different media key");
    const videoUrl = createSidecarVideoProxyUrl(storageKey, input.userId, SIGNED_URL_SECONDS);
    return {
      status: "generated",
      source: "live_provider",
      provider: "Google Gemini API",
      model: input.model,
      mediaType: "video/mp4",
      videoUrl,
      signedUrlExpiresInSeconds: SIGNED_URL_SECONDS,
      requestedDurationSeconds: input.requestedDurationSeconds,
      byteLength: videoBytes.length,
      generatedAt: new Date().toISOString(),
    };
  } catch {
    if (isDeadlineExpired(input.deadlineAt, input.signal)) throw timeoutError();
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "The video was generated but could not be saved and verified in managed storage." });
  }
}

export async function generateSidecarVideo(input: {
  userId: number;
  prompt: string;
  requestedDurationSeconds: number;
}): Promise<GeneratedSidecarVideo> {
  if (!ENV.geminiApiKey) {
    throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Video generation is unavailable until the server Gemini API key is configured." });
  }
  if (!hasManagedStorageConfig()) {
    throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Video generation needs managed storage configured on the server." });
  }
  if (!hasStorageProxySigningSecret()) {
    throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Video playback needs a JWT_SECRET of at least 32 bytes for private storage signing." });
  }
  if (!ENV.databaseUrl) {
    throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Video generation needs DATABASE_URL so usage limits can be enforced safely." });
  }

  const deadlineAt = Date.now() + REQUEST_TIMEOUT_MS;
  const signal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  const reservationId = await reserveSidecarVideoGeneration(input.userId, new Date(), deadlineAt);
  let finalStatus: "completed" | "failed" = "failed";
  try {
    const result = await generateAndStoreVideo({
      ...input,
      model: ENV.sidecarVideoModel || "gemini-omni-1.2-flash",
      signal,
      deadlineAt,
    });
    finalStatus = "completed";
    return result;
  } finally {
    await finishSidecarVideoGeneration(reservationId, finalStatus, new Date(), deadlineAt);
  }
}
