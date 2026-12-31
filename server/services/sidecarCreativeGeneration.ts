import crypto from "node:crypto";
import { TRPCError } from "@trpc/server";
import { ENV } from "../_core/env";
import {
  createSidecarVideoProxyUrl,
  hasStorageProxySigningSecret,
  SIDECAR_VIDEO_PROXY_TTL_SECONDS,
} from "../_core/storageProxyCapability";
import { storagePut } from "../storage";

const GOOGLE_INTERACTIONS_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
const GOOGLE_API_ORIGIN = "https://generativelanguage.googleapis.com";
const MAX_PROVIDER_JSON_BYTES = 160 * 1024 * 1024;
const MAX_VIDEO_BYTES = 120 * 1024 * 1024;
const SIGNED_URL_SECONDS = SIDECAR_VIDEO_PROXY_TTL_SECONDS;
const REQUEST_TIMEOUT_MS = 150_000;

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
    reason?: "configure_gemini_api_key" | "configure_managed_storage" | "configure_storage_signing_secret";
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

function hasManagedStorageConfig() {
  return Boolean(ENV.forgeApiUrl && ENV.forgeApiKey);
}

export function getSidecarCreativeCapabilities(): SidecarCreativeCapabilities {
  const hasGeminiKey = Boolean(ENV.geminiApiKey);
  const storageAvailable = hasManagedStorageConfig();
  const privateSigningAvailable = hasStorageProxySigningSecret();
  const model = ENV.sidecarVideoModel || "gemini-omni-1.2-flash";
  return {
    writing: {
      available: hasGeminiKey,
      provider: "Google Gemini API",
      model: ENV.sidecarWritingModel || "gemini-3.8-flash",
      ...(hasGeminiKey ? {} : { reason: "configure_gemini_api_key" as const }),
    },
    video: {
      available: hasGeminiKey && storageAvailable && privateSigningAvailable,
      provider: "Google Gemini API",
      model,
      storageAvailable,
      privateSigningAvailable,
      ...(!hasGeminiKey
        ? { reason: "configure_gemini_api_key" as const }
        : !storageAvailable
          ? { reason: "configure_managed_storage" as const }
          : !privateSigningAvailable
            ? { reason: "configure_storage_signing_secret" as const }
          : {}),
    },
  };
}

function readModelVideo(payload: any): { data?: string; uri?: string; status?: string } {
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

async function readResponseLimited(response: Response, limitBytes: number): Promise<Buffer> {
  const announcedLength = Number(response.headers.get("content-length"));
  if (Number.isFinite(announcedLength) && announcedLength > limitBytes) {
    throw new Error("Provider response exceeded the media size limit");
  }
  if (!response.body) return Buffer.alloc(0);
  const reader = response.body.getReader();
  const chunks: Buffer[] = [];
  let length = 0;
  while (true) {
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

function assertMp4(bytes: Buffer) {
  if (bytes.length < 12 || bytes.toString("ascii", 4, 8) !== "ftyp") {
    throw new Error("Provider response was not a playable MP4 file");
  }
}

async function downloadProviderVideo(uri: string): Promise<Buffer> {
  const url = new URL(uri);
  if (url.protocol !== "https:" || url.origin !== GOOGLE_API_ORIGIN || url.username || url.password) {
    throw new Error("Provider returned an unsupported media URL");
  }
  const response = await fetch(url, {
    method: "GET",
    headers: { "x-goog-api-key": ENV.geminiApiKey },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error("Provider video download failed");
  return readResponseLimited(response, MAX_VIDEO_BYTES);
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

  const model = ENV.sidecarVideoModel || "gemini-omni-1.2-flash";
  const prompt = `${input.prompt.trim()}\n\nCreate a short cinematic video, approximately ${input.requestedDurationSeconds} seconds long. This is a requested target; the provider controls the final duration.`;

  let providerResponse: Response;
  try {
    providerResponse = await fetch(GOOGLE_INTERACTIONS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": ENV.geminiApiKey,
      },
      body: JSON.stringify({
        model,
        input: prompt,
        response_format: { type: "video", delivery: "uri" },
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new TRPCError({ code: "BAD_GATEWAY", message: "The video provider could not be reached. No video was generated." });
  }

  if (!providerResponse.ok) {
    throw new TRPCError({ code: "BAD_GATEWAY", message: `The video provider returned an error (${providerResponse.status}). No video was generated.` });
  }

  let providerPayload: any;
  try {
    const raw = await readResponseLimited(providerResponse, MAX_PROVIDER_JSON_BYTES);
    providerPayload = JSON.parse(raw.toString("utf8"));
  } catch {
    throw new TRPCError({ code: "BAD_GATEWAY", message: "The video provider returned an unreadable response. No video was generated." });
  }

  const output = readModelVideo(providerPayload);
  if (output.status && output.status !== "completed") {
    throw new TRPCError({ code: "BAD_GATEWAY", message: "The video provider did not finish this request. No video was generated." });
  }

  let videoBytes: Buffer;
  try {
    videoBytes = output.data ? decodeVideoData(output.data) : output.uri ? await downloadProviderVideo(output.uri) : Buffer.alloc(0);
    assertMp4(videoBytes);
  } catch {
    throw new TRPCError({ code: "BAD_GATEWAY", message: "The provider did not return a valid playable MP4. No video was saved." });
  }

  const storageKey = `sidecar/${input.userId}/video/${crypto.randomUUID()}.mp4`;
  try {
    const stored = await storagePut(storageKey, videoBytes, "video/mp4");
    if (stored.key !== storageKey) throw new Error("Storage returned a different media key");
    const videoUrl = createSidecarVideoProxyUrl(storageKey, input.userId, SIGNED_URL_SECONDS);
    return {
      status: "generated",
      source: "live_provider",
      provider: "Google Gemini API",
      model,
      mediaType: "video/mp4",
      videoUrl,
      signedUrlExpiresInSeconds: SIGNED_URL_SECONDS,
      requestedDurationSeconds: input.requestedDurationSeconds,
      byteLength: videoBytes.length,
      generatedAt: new Date().toISOString(),
    };
  } catch {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "The video was generated but could not be saved and verified in managed storage." });
  }
}
