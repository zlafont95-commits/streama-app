// Copyright (c) 2026 Streama. All Rights Reserved.
import type { Request, Response, NextFunction } from "express";
import { sdk } from "../_core/sdk";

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
  "/api/trpc/auth.login",
  "/api/trpc/auth.logout",
  "/api/trpc/auth.me",
  "/api/trpc/user.me",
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
  "/stream-studio",
  "/pet-arena-studio",
  "/storili",
  "/literature-storyteller",
  "/ai-book-creator",
  "/book-creator",
  "/video-creator",
  "/agent-milton",
  "/pet-marketplace",
  "/pet-meme-cards",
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

export async function streamaAccessGate(req: Request, res: Response, next: NextFunction) {
  const path = req.path;

  // 1. Always allow static assets needed to render the login & SPA shell
  if (
    path.startsWith("/assets/") ||
    path.endsWith(".js") ||
    path.endsWith(".css") ||
    path.endsWith(".ico") ||
    path.endsWith(".png") ||
    path.endsWith(".svg") ||
    path.endsWith(".woff2") ||
    path.endsWith(".json")
  ) {
    return next();
  }

  // 2. Allow public user ingress (login/OAuth) and egress (logout) endpoints
  if (PUBLIC_INGRESS_EGRESS_PATHS.some((p) => path === p || path.startsWith(`${p}/`))) {
    return next();
  }

  // 3. Decode real session cookie via Streama SDK
  let user = (req as any).user || null;
  if (!user && req.headers.cookie) {
    try {
      user = await sdk.authenticateRequest(req);
      if (user) {
        (req as any).user = user;
      }
    } catch {
      user = null;
    }
  }

  // 4. Owner bypass
  if (user?.email === OWNER_EMAIL || user?.role === "owner" || (Boolean(process.env.OWNER_OPEN_ID) && user?.openId === process.env.OWNER_OPEN_ID)) {
    return next();
  }

  // 5. Block all unauthenticated API/data requests; allow SPA login shell to render
  if (!user) {
    if (path.startsWith("/api/")) {
      return res.status(401).json({
        error: "Access Denied: Only authenticated user ingress is permitted.",
        redirect: "/login",
      });
    }
    if (path !== "/" && path !== "/login") {
      return res.redirect("/login");
    }
    return next();
  }

  // 6. Intercept any external purchase/sale attempt and force finalization on Streama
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

  // 7. Permit authenticated user actions (content creation, external import, viewing, checkout)
  const isAllowedApi = ALLOWED_USER_API_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`)
  );
  const isAllowedPage = ALLOWED_USER_PAGE_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`)
  );

  if (isAllowedApi || isAllowedPage) {
    return next();
  }

  // 8. Block everything else
  if (path.startsWith("/api/")) {
    return res.status(403).json({
      error: "Blocked by Streama Access Gate: Action not permitted.",
    });
  }
  return res.redirect("/");
}
