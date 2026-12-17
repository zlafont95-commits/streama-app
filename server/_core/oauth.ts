import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import type { Express, Request, Response } from "express";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { sdk } from "./sdk";

function getQueryParam(req: Request, key: string): string | undefined {
  const value = req.query[key];
  return typeof value === "string" ? value : undefined;
}

const getBaseUrl = (req: Request) =>
  process.env.PUBLIC_APP_URL || `${req.protocol}://${req.get("host")}`;

async function finalizeOAuthLogin(
  req: Request,
  res: Response,
  profile: { provider: string; providerId: string; email: string; name: string }
) {
  const openId = `${profile.provider}:${profile.providerId}`.slice(0, 64);
  const name = profile.name || profile.email.split("@")[0];
  await db.upsertUser({
    openId,
    name,
    email: profile.email.toLowerCase(),
    loginMethod: profile.provider,
    lastSignedIn: new Date(),
  });
  const sessionToken = await sdk.createSessionToken(openId, {
    name,
    expiresInMs: ONE_YEAR_MS,
  });
  const cookieOptions = getSessionCookieOptions(req);
  res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });
  res.redirect("/");
}

export function registerOAuthRoutes(app: Express) {
  app.post("/api/auth/local-login", async (req: Request, res: Response) => {
    try {
      const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
      const rawName = typeof req.body?.name === "string" ? req.body.name.trim() : "";
      if (!email || !email.includes("@")) {
        res.status(400).json({ error: "Please enter a valid email address." });
        return;
      }
      const openId = `local:${email}`.slice(0, 64);
      const name = rawName || email.split("@")[0];
      await db.upsertUser({
        openId,
        name,
        email,
        loginMethod: "local",
        lastSignedIn: new Date(),
      });
      const sessionToken = await sdk.createSessionToken(openId, {
        name,
        expiresInMs: ONE_YEAR_MS,
      });
      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });
      res.json({ ok: true, user: { openId, name, email } });
    } catch (err) {
      console.error("[Local Login]", err);
      res.status(500).json({ error: "Unable to sign in." });
    }
  });

  // Google OAuth
  app.get("/api/auth/google", (req: Request, res: Response) => {
    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.redirect("/login?error=Google+sign-in+is+not+configured+in+.env");
    }
    const params = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      redirect_uri: `${getBaseUrl(req)}/api/auth/google/callback`,
      response_type: "code",
      scope: "openid email profile",
      prompt: "select_account",
    });
    res.redirect(`https://google.com{params}`);
  });

  app.get("/api/auth/google/callback", async (req: Request, res: Response) => {
    try {
      const code = getQueryParam(req, "code");
      if (!code) return res.redirect("/login?error=Missing+Google+auth+code");
      const tokenRes = await fetch("https://googleapis.com", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code,
          client_id: process.env.GOOGLE_CLIENT_ID!,
          client_secret: process.env.GOOGLE_CLIENT_SECRET!,
          redirect_uri: `${getBaseUrl(req)}/api/auth/google/callback`,
          grant_type: "authorization_code",
        }),
      });
      const tokens = await tokenRes.json();
      const userRes = await fetch("https://googleapis.com", {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });
      const user = await userRes.json();
      if (!user.email) return res.redirect("/login?error=Google+account+has+no+email");
      await finalizeOAuthLogin(req, res, {
        provider: "google",
        providerId: user.sub,
        email: user.email,
        name: user.name || user.email.split("@")[0],
      });
    } catch (err) {
      console.error("[Google OAuth]", err);
      res.redirect("/login?error=Google+sign-in+failed");
    }
  });

  // GitHub OAuth
  app.get("/api/auth/github", (req: Request, res: Response) => {
    if (!process.env.GITHUB_CLIENT_ID) {
      return res.redirect("/login?error=GitHub+sign-in+is+not+configured+in+.env");
    }
    const params = new URLSearchParams({
      client_id: process.env.GITHUB_CLIENT_ID,
      redirect_uri: `${getBaseUrl(req)}/api/auth/github/callback`,
      scope: "read:user user:email",
    });
    res.redirect(`https://github.com{params}`);
  });

  app.get("/api/auth/github/callback", async (req: Request, res: Response) => {
    try {
      const code = getQueryParam(req, "code");
      if (!code) return res.redirect("/login?error=Missing+GitHub+auth+code");
      const tokenRes = await fetch("https://github.com", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          client_id: process.env.GITHUB_CLIENT_ID,
          client_secret: process.env.GITHUB_CLIENT_SECRET,
          code,
          redirect_uri: `${getBaseUrl(req)}/api/auth/github/callback`,
        }),
      });
      const tokens = await tokenRes.json();
      const headers = { Authorization: `Bearer ${tokens.access_token}`, "User-Agent": "Streama-App" };
      const user = await (await fetch("https://github.com", { headers })).json();
      let email = user.email;
      if (!email) {
        const emails = await (await fetch("https://github.com", { headers })).json();
        email = Array.isArray(emails) ? (emails.find((e: any) => e.primary)?.email || emails[0]?.email) : null;
      }
      if (!email) return res.redirect("/login?error=GitHub+account+has+no+email");
      await finalizeOAuthLogin(req, res, {
        provider: "github",
        providerId: String(user.id),
        email,
        name: user.name || user.login,
      });
    } catch (err) {
      console.error("[GitHub OAuth]", err);
      res.redirect("/login?error=GitHub+sign-in+failed");
    }
  });

  // Microsoft OAuth
  app.get("/api/auth/microsoft", (req: Request, res: Response) => {
    if (!process.env.MICROSOFT_CLIENT_ID) {
      return res.redirect("/login?error=Microsoft+sign-in+is+not+configured+in+.env");
    }
    const tenant = process.env.MICROSOFT_TENANT_ID || "common";
    const params = new URLSearchParams({
      client_id: process.env.MICROSOFT_CLIENT_ID,
      response_type: "code",
      redirect_uri: `${getBaseUrl(req)}/api/auth/microsoft/callback`,
      response_mode: "query",
      scope: "openid profile email User.Read",
    });
    res.redirect(`https://microsoftonline.com{tenant}/oauth2/v2.0/authorize?${params}`);
  });

  app.get("/api/auth/microsoft/callback", async (req: Request, res: Response) => {
    try {
      const code = getQueryParam(req, "code");
      if (!code) return res.redirect("/login?error=Missing+Microsoft+auth+code");
      const tenant = process.env.MICROSOFT_TENANT_ID || "common";
      const tokenRes = await fetch(`https://microsoftonline.com{tenant}/oauth2/v2.0/token`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: process.env.MICROSOFT_CLIENT_ID!,
          client_secret: process.env.MICROSOFT_CLIENT_SECRET!,
          code,
          redirect_uri: `${getBaseUrl(req)}/api/auth/microsoft/callback`,
          grant_type: "authorization_code",
        }),
      });
      const tokens = await tokenRes.json();
      const userRes = await fetch("https://microsoft.com", {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });
      const user = await userRes.json();
      const email = user.mail || user.userPrincipalName;
      if (!email) return res.redirect("/login?error=Microsoft+account+has+no+email");
      await finalizeOAuthLogin(req, res, {
        provider: "microsoft",
        providerId: user.id,
        email,
        name: user.displayName || email.split("@")[0],
      });
    } catch (err) {
      console.error("[Microsoft OAuth]", err);
      res.redirect("/login?error=Microsoft+sign-in+failed");
    }
  });
}
