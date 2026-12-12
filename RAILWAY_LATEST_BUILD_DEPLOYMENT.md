# Streama: Deploy the Latest Validated Build to Railway

> **Current validated build:** The latest local release gate passed with **1,806 tests**, fourteen intentionally skipped provider-boundary checks, zero TypeScript errors, and a successful production build. This guide does not deploy or delete anything automatically.

## 1. Restore Railway Dashboard Access

Open [Railway Dashboard](https://railway.com/dashboard) and use the method originally associated with the Railway account: **Continue with GitHub** for a GitHub-linked account or **Log in using email** for a magic-link account. Do not share passwords, magic-link codes, API tokens, or banking information in chat.

If either option fails, capture only the visible non-sensitive error message and use Railway account recovery or support. The deployment cannot proceed until you can open the project dashboard.

## 2. Resolve the 100-Service Capacity Blocker

The existing Streama deployment attempt is blocked by Railway’s project-level **100-service limit**. In the relevant Railway project, open the service list and identify only services that are clearly abandoned, duplicated, failed experiments, or unrelated to any active application.

> Do **not** delete a service that has an active custom domain, database, volume, production environment, or an unclear purpose. Send me the candidate names and their status first; I will help you assess them before you confirm a deletion.

## 3. Create or Select the Streama Service

Once capacity is available, either select the existing Streama service or create **one** new service from the connected Streama GitHub repository. Use the repository’s default branch containing the latest checkpoint. Railway can detect the Node application automatically; there is no `Dockerfile`, `railway.toml`, or `Procfile` that needs to be added for this build.

| Railway setting | Use this value |
|---|---|
| Build command | `pnpm build` |
| Start command | `pnpm start` |
| Runtime | Node.js 22 or newer |
| Health check path | `/healthz` |
| Root directory | Repository root |
| Deploy source | Latest Streama repository branch |

The production start command is `NODE_ENV=production node dist/index.js`; it is already defined by `pnpm start`. Do not hard-code Railway’s `PORT`; Railway supplies it at runtime.

## 4. Configure Production Variables

In the Railway service’s **Variables** page, set values from the secure production secret store—never from a committed `.env` file. At minimum, confirm the application has the existing production values for the following categories.

| Category | Required variables |
|---|---|
| Core runtime | `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET` |
| Authentication | `OAUTH_SERVER_URL`, `VITE_OAUTH_PORTAL_URL`, `VITE_APP_ID` |
| Application identity | `VITE_APP_TITLE`, `VITE_APP_LOGO`, `OWNER_OPEN_ID`, `OWNER_NAME` |
| PayPal | `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_MERCHANT_ID`, `PAYPAL_MERCHANT_EMAIL`, `PAYPAL_PLAN_STUDENT`, `PAYPAL_PLAN_MONTHLY`, `PAYPAL_PLAN_YEARLY`, `PAYPAL_PLAN_FAMILY` |
| Stripe, if enabled at launch | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `VITE_STRIPE_PUBLISHABLE_KEY` |
| LiveKit | `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` |
| Storage and notifications, if enabled | `PINATA_JWT`, Firebase configuration variables, and the existing Forge/OAuth variables |

The known Railway managed-variable failure involved an empty `VITE_FRONTEND_FORGE_API_KEY` being sent as an invalid `--set` argument. Ensure that variable is either populated from the secure production value or omitted from the Railway variable update; do not save it as an empty assignment.

Before constructing a Railway variable command, run the repository preflight with the exact non-empty assignments you intend to submit:

```bash
pnpm deploy:validate-env -- NODE_ENV=production VITE_APP_TITLE=Streama
```

The validator prints variable-count confirmation only; it never prints values. It rejects empty values, missing `=`, duplicate keys, and invalid variable names. It does not repair the managed platform’s own empty injection; that remains a platform-administrator/support action.

## 5. Deploy and Validate Safely

Click **Deploy** in Railway only after the prior steps are complete. Railway should run `pnpm build` and then `pnpm start`. When the deployment completes, open:

1. `https://<your-railway-domain>/healthz` — it should return the public readiness response.
2. The Streama home page — confirm the Onyx glass UI renders.
3. One authenticated route — confirm the OAuth callback works after the external Manus OAuth endpoint is available.

Do not claim payment activation from a return page alone. After a public Railway URL is active, register the PayPal webhook against the deployed HTTPS callback, set `PAYPAL_WEBHOOK_ID`, and perform a controlled subscription approval with server-side provider verification.

## 6. Remaining External Launch Gates

Deployment will not by itself complete these launch prerequisites: the PayPal live webhook, Stripe account/webhook setup if Stripe remains enabled, written Tuned Global licensing terms, real-device PWA validation, and the two-person LiveKit call runbook. Keep the production service private or in controlled testing until those validations are complete.

---

**Copyright © 2026 Zachary Lafontaine. All rights reserved.**  
Streama is proprietary and confidential software.
