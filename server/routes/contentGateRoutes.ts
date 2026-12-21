// Copyright (c) 2026 Streama. All Rights Reserved.
import { Router } from "express";

const router = Router();

function isSafeExternalHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;

    const host = parsed.hostname.toLowerCase();
    // Block localhost, loopback, link-local, and RFC1918 internal networks (SSRF protection)
    if (
      host === "localhost" ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      host === "0.0.0.0" ||
      host === "::1" ||
      host.startsWith("127.") ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      host.startsWith("169.254.") ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

router.post("/import", async (req, res) => {
  const user = (req as any).user;
  if (!user) {
    return res.status(401).json({ error: "User ingress required." });
  }

  const { sourceUrl, visibility = "personal", forSale = false } = req.body ?? {};

  if (!sourceUrl || typeof sourceUrl !== "string" || !isSafeExternalHttpsUrl(sourceUrl.trim())) {
    return res.status(400).json({
      error: "Blocked: External imports must use a valid public HTTPS URL.",
    });
  }

  const cleanUrl = sourceUrl.trim();
  const checkoutRedirect = forSale
    ? `/checkout?finalizeImport=${encodeURIComponent(cleanUrl)}&seller=${encodeURIComponent(String(user.id))}`
    : null;

  return res.json({
    status: "imported",
    ownerId: user.id,
    sourceUrl: cleanUrl,
    visibility: visibility === "public" ? "public" : "personal",
    checkoutRedirect,
  });
});

export default router;
