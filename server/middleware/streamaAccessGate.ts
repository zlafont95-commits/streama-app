// Copyright (c) 2026 Streama. All Rights Reserved.
import type { Request, Response, NextFunction } from "express";

const OWNER_EMAIL = "zlafont95@gmail.com";
const STREAMA_CHECKOUT_URL = "/checkout";

const PUBLIC_INGRESS_EGRESS_PATHS = [
  "/login",
  "/healthz",
  "/api/health",
  "/api/oauth",
  "/api/auth/login",
  "/api/auth/logout",
  "/api/auth/callback",
  "/api/webhooks",
  "/api/stripe/webhook",
];

const ALLOWED_USER_API_PREFIXES = [
  "/api/auth/me",
  "/api/content",
  "/api/pet",
  "/api/checkout",
  "/api/stripe",
  "/api/ipfs",
  "/api/playlists",
  "/api/trpc",
];

const ALLOWED_USER_PAGE_PREFIXES = [
  "/",
  "/login",
  "/checkout",
  "/stripe-checkout",
  "/pet-marketplace",
  "/pet-meme-cards",
  "/stream-studio",
  "/pet-arena-studio",
  "/storili",
  "/literature-storyteller",
  "/ai-book-creator",
  "/book-creator",
  "/video-creator",
  "/agent-milton",
  "/pet-arena",
  "/creations-history",
  "/playlists-import",
  "/external-service-settings",
  "/ipfs-upload",
  "/watch-party",
  "/videos",
  "/music",
  "/podcasts",
  "/live-broadcasts",
];

export function streamaAccessGate(req: Request, res: Response, next: NextFunction) {
  const path = req.path;

  if (
    path.startsWith("/assets/") ||
    path.endsWith(".js") ||
    path.endsWith(".css") ||
    path.endsWith(".ico") ||
    path.endsWith(".png") ||
    path.endsWith(".svg")
  ) {
    return next();
  }

  if (PUBLIC_INGRESS_EGRESS_PATHS.some((p) => path === p || path.startsWith(`${p}/`))) {
    return next();
  }

  const user = (req as any).user;

  if (user?.email === OWNER_EMAIL || user?.role === "owner") {
    return next();
  }

  if (!user) {
    if (path.startsWith("/api/")) {
      return res.status(401).json({
        error: "Access Denied: Only authenticated user ingress is permitted.",
        redirect: "/login",
      });
    }
    return res.redirect("/login");
  }

  // Force any external sale attempt back to Streama's Checkout
  if (path.includes("/external-sale") || req.query.externalCheckout === "true") {
    const itemId = encodeURIComponent(String(req.query.itemId || req.body?.itemId || ""));
    const source = encodeURIComponent(String(req.query.source || "external"));
    const redirectUrl = `${STREAMA_CHECKOUT_URL}?finalizeItem=${itemId}&source=${source}`;

    if (path.startsWith("/api/")) {
      return res.status(403).json({
        error: "All sales must be finalized on Streama.",
        redirect: redirectUrl,
      });
    }
    return res.redirect(redirectUrl);
  }

  const isAllowedApi = ALLOWED_USER_API_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`)
  );
  const isAllowedPage = ALLOWED_USER_PAGE_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`)
  );

  if (isAllowedApi || isAllowedPage) {
    return next();
  }

  if (path.startsWith("/api/")) {
    return res.status(403).json({
      error: "Blocked by Streama Access Gate: Action not permitted.",
    });
  }
  return res.redirect("/");
}
