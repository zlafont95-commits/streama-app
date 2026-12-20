/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import type { Express } from "express";
import { ENV } from "./env";

/** Serve managed static-storage paths without exposing the Forge credential to browsers. */
export function registerStorageProxy(app: Express) {
  app.get("/manus-storage/{*key}", async (req, res) => {
    const key = (req.params as Record<string, string | undefined>).key;
    if (!key) {
      res.status(400).send("Missing storage key");
      return;
    }
    if (!ENV.forgeApiUrl || !ENV.forgeApiKey) {
      res.status(500).send("Storage proxy not configured");
      return;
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
