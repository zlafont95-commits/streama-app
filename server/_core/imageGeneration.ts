/**
 * PROPRIETARY AND CONFIDENTIAL
 * 
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * 
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * 
 * OWNERSHIP AND RIGHTS:
 * - All code, features, files, and intellectual property contained herein are the sole 
 *   and exclusive property of Zachary Lafontaine.
 * - This software and all associated documentation are proprietary and confidential.
 * 
 * LICENSING AND USAGE:
 * - Unauthorized access, use, modification, reproduction, or distribution of this software 
 *   is strictly prohibited without explicit written permission from Zachary Lafontaine.
 * - Any use of this software, its code, features, or files requires:
 *   1. Explicit written permission from Zachary Lafontaine
 *   2. An agreed-upon payment to Zachary Lafontaine
 *   3. A signed licensing agreement
 * 
 * RESTRICTIONS:
 * - You may not copy, modify, merge, publish, distribute, sublicense, or sell copies 
 *   of this software without explicit written consent and payment.
 * - You may not reverse engineer, decompile, or attempt to derive the source code.
 * - You may not use this software for any commercial purpose without authorization.
 * 
 * DISCLAIMER:
 * This software is provided "as is" without warranty of any kind. Zachary Lafontaine 
 * shall not be liable for any damages arising from the use or inability to use this software.
 * 
 * For licensing inquiries, contact: zlafont95@gmail.com
 * 
 * Last Updated: April 17, 2026
 */

/**
 * Image generation helper using internal ImageService
 *
 * Example usage:
 *   const { url: imageUrl } = await generateImage({
 *     prompt: "A serene landscape with mountains"
 *   });
 *
 * For editing:
 *   const { url: imageUrl } = await generateImage({
 *     prompt: "Add a rainbow to this landscape",
 *     originalImages: [{
 *       url: "https://example.com/original.jpg",
 *       mimeType: "image/jpeg"
 *     }]
 *   });
 */
import { storagePut } from "server/storage";
import { ENV } from "./env";

export type GenerateImageOptions = {
  prompt: string;
  /** Server-selected private/ key prefix; private results never return a stable public URL. */
  storageKey?: string;
  originalImages?: Array<{
    url?: string;
    b64Json?: string;
    mimeType?: string;
  }>;
};

export type GenerateImageResponse = {
  url?: string;
  key?: string;
  mimeType?: string;
};

export async function generateImage(
  options: GenerateImageOptions
): Promise<GenerateImageResponse> {
  if (!ENV.forgeApiUrl) {
    throw new Error("BUILT_IN_FORGE_API_URL is not configured");
  }
  if (!ENV.forgeApiKey) {
    throw new Error("BUILT_IN_FORGE_API_KEY is not configured");
  }

  // Build the full URL by appending the service path to the base URL
  const baseUrl = ENV.forgeApiUrl.endsWith("/")
    ? ENV.forgeApiUrl
    : `${ENV.forgeApiUrl}/`;
  const fullUrl = new URL(
    "images.v1.ImageService/GenerateImage",
    baseUrl
  ).toString();

  const response = await fetch(fullUrl, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "connect-protocol-version": "1",
      authorization: `Bearer ${ENV.forgeApiKey}`,
    },
    body: JSON.stringify({
      prompt: options.prompt,
      original_images: options.originalImages || [],
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Image generation request failed (${response.status} ${response.statusText})${detail ? `: ${detail}` : ""}`
    );
  }

  const result = (await response.json()) as {
    image?: { b64Json?: string; url?: string; mimeType?: string };
  };
  const image = result.image;
  if (!image) throw new Error("Image generation returned no image");
  let mimeType = image.mimeType?.split(";")[0]?.trim().toLowerCase() ?? "";
  let buffer: Buffer;
  if (image.b64Json) {
    if (image.b64Json.length > 14_000_000) throw new Error("Generated image exceeds the private artwork size limit");
    buffer = Buffer.from(image.b64Json, "base64");
  } else if (image.url) {
    const generatedUrl = new URL(image.url);
    if (generatedUrl.protocol !== "https:" || generatedUrl.username || generatedUrl.password) {
      throw new Error("Image generation returned an unsupported image URL");
    }
    const imageResponse = await fetch(generatedUrl);
    if (!imageResponse.ok) throw new Error("Generated image could not be retrieved");
    const contentLength = Number(imageResponse.headers.get("content-length") ?? 0);
    if (contentLength > 10 * 1024 * 1024) throw new Error("Generated image exceeds the private artwork size limit");
    mimeType = imageResponse.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() || mimeType;
    buffer = Buffer.from(await imageResponse.arrayBuffer());
  } else {
    throw new Error("Image generation returned no image bytes");
  }
  if (!buffer.length || buffer.length > 10 * 1024 * 1024) throw new Error("Generated image exceeds the private artwork size limit");
  if (!["image/png", "image/jpeg", "image/webp"].includes(mimeType)) {
    throw new Error("Image generation returned an unsupported image format");
  }
  if (options.storageKey && !/^private\/[A-Za-z0-9/_-]+$/.test(options.storageKey)) {
    throw new Error("Private image storage requires a server-controlled private/ key");
  }
  const extension = mimeType === "image/jpeg" ? "jpg" : mimeType.split("/")[1];
  const keyPrefix = options.storageKey ?? `generated/${Date.now()}`;
  const { key, url } = await storagePut(`${keyPrefix}.${extension}`, buffer, mimeType);
  return options.storageKey ? { key, mimeType } : { key, url, mimeType };
}
