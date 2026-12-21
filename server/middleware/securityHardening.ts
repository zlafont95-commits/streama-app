// Copyright (c) 2026 Streama. All Rights Reserved.
import type { Request, Response, NextFunction } from "express";

const ALLOWED_ORIGINS = new Set([
  "https://streampointapp.com",
  "https://www.streampointapp.com",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]);

// Sliding-window in-memory rate limiter (per IP + route bucket)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

export function securityHardening(req: Request, res: Response, next: NextFunction) {
  // 1. Remove fingerprinting header
  res.removeHeader("X-Powered-By");

  // 2. Strict defensive HTTP security headers
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(self), microphone=(self), geolocation=(self), payment=(self)");
  res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
  res.setHeader(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://stripe.com",
      "style-src 'self' 'unsafe-inline' https://googleapis.com",
      "font-src 'self' https://gstatic.com data:",
      "img-src 'self' data: blob: https:",
      "media-src 'self' blob: https:",
      "connect-src 'self' https://stripe.com wss: https:",
      "frame-src 'self' https://stripe.com https://stripe.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self' https://stripe.com",
    ].join("; ")
  );

  // 3. Block path traversal & null-byte injection attempts
  let decodedPath = req.path;
  try {
    decodedPath = decodeURIComponent(req.path);
  } catch {
    return res.status(400).json({ error: "Malformed request path." });
  }
  if (decodedPath.includes("..") || decodedPath.includes("\0")) {
    return res.status(400).json({ error: "Invalid path sequence blocked." });
  }

  // 4. CSRF / Origin enforcement on mutating API calls (excluding Stripe webhooks)
  const isMutation = ["POST", "PUT", "PATCH", "DELETE"].includes(req.method.toUpperCase());
  const isWebhook = decodedPath.startsWith("/api/webhooks") || decodedPath.startsWith("/api/stripe/webhook");

  if (isMutation && decodedPath.startsWith("/api/") && !isWebhook) {
    const origin = req.headers.origin;
    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return res.status(403).json({ error: "Cross-origin mutation blocked by Streama CSRF policy." });
    }
  }

  // 5. Endpoint-specific rate limiting
  const clientIp = req.ip || req.socket.remoteAddress || "unknown";
  if (decodedPath.startsWith("/api/oauth") || decodedPath.startsWith("/api/auth")) {
    if (!checkRateLimit(`auth:${clientIp}`, 30, 60_000)) {
      return res.status(429).json({ error: "Too many authentication requests. Try again shortly." });
    }
  } else if (decodedPath.startsWith("/api/content/import")) {
    if (!checkRateLimit(`import:${clientIp}`, 20, 60_000)) {
      return res.status(429).json({ error: "Import rate limit exceeded. Try again shortly." });
    }
  } else if (decodedPath.startsWith("/api/checkout") || decodedPath.startsWith("/api/stripe")) {
    if (!checkRateLimit(`pay:${clientIp}`, 25, 60_000)) {
      return res.status(429).json({ error: "Payment request rate limit exceeded." });
    }
  }

  return next();
}
