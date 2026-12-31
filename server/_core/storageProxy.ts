/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import type { Express } from "express";
import { ENV } from "./env";
import { sdk } from "./sdk";
import {
  getSidecarVideoOwnerId,
  hasStorageProxySigningSecret,
  verifySidecarVideoProxyCapability,
} from "./storageProxyCapability";

const PUBLIC_STORAGE_KEYS = new Set([
  "public/literature-storyteller-hero_deb94ddc.mp4",
  "public/it-action-clip-opening_77e94c4b.mp4",
  "streama-companion-lumina_e0d3436d.png",
  "streama-companion-rhythmix_de1e881c.png",
  "streama-companion-sonicwing_9e21188d.png",
  "streama-companion-harmonia_ae7e235c.png",
  "streama-companion-echoform_9d91abb8.png",
  "icon-72_0cd04030.png",
  "icon-96_77042788.png",
  "icon-128_5a539fa7.png",
  "icon-144_b5b4658b.png",
  "icon-152_52815685.png",
  "icon-192_27a0ac1a.png",
  "icon-384_ec49b57b.png",
  "icon-512_03e162a9.png",
  "screenshot-mobile-1_9507185a.png",
  "screenshot-desktop-1_2899671e.png",
]);

/** Serve managed static-storage paths without exposing the Forge credential to browsers. */
export function registerStorageProxy(app: Express) {
  app.get("/manus-storage/{*key}", async (req, res) => {
    const rawKey = (req.params as Record<string, string | string[] | undefined>).key;
    const key = Array.isArray(rawKey) ? rawKey.join("/") : rawKey;
    if (!key) {
      res.status(400).send("Missing storage key");
      return;
    }
    if (!ENV.forgeApiUrl || !ENV.forgeApiKey) {
      res.status(500).send("Storage proxy not configured");
      return;
    }

    if (!PUBLIC_STORAGE_KEYS.has(key)) {
      const ownerId = getSidecarVideoOwnerId(key);
      if (ownerId === null) {
        res.status(404).send("Storage object not found");
        return;
      }

      if (!hasStorageProxySigningSecret()) {
        res.status(503).send("Private storage signing is not configured");
        return;
      }

      const capability = verifySidecarVideoProxyCapability(
        key,
        req.query.expires,
        req.query.signature,
      );
      if (!capability.valid) {
        res.status(capability.reason === "expired" ? 410 : 403).send("Private storage access denied");
        return;
      }

      let user;
      try {
        user = await sdk.authenticateRequest(req);
      } catch {
        res.status(401).send("Authentication required");
        return;
      }
      if (user.id !== ownerId || capability.ownerId !== user.id) {
        res.status(403).send("Private storage access denied");
        return;
      }
    }

    try {
      const forgeUrl = new URL("v1/storage/presign/get", `${ENV.forgeApiUrl.replace(/\/+$/, "")}/`);
      forgeUrl.searchParams.set("path", key);
      const forgeResponse = await fetch(forgeUrl, {
        headers: { Authorization: `Bearer ${ENV.forgeApiKey}` },
      });
      if (!forgeResponse.ok) {
        const body = await forgeResponse.text().catch(() => "");
        console.error(`[StorageProxy] Forge error: ${forgeResponse.status} ${body}`);
        res.status(502).send("Storage backend error");
        return;
      }

      const { url } = (await forgeResponse.json()) as { url?: string };
      if (!url) {
        res.status(502).send("Empty signed URL from storage backend");
        return;
      }

      const upstream = await fetch(url);
      if (!upstream.ok) {
        res.status(502).send("Failed to stream storage object");
        return;
      }
      const contentType = upstream.headers.get("content-type");
      if (contentType) res.set("Content-Type", contentType);
      res.set("Cache-Control", "no-store");
      res.send(Buffer.from(await upstream.arrayBuffer()));
    } catch (error) {
      console.error("[StorageProxy] Request failed:", error);
      res.status(502).send("Storage proxy error");
    }
  });
}
