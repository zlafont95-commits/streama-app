# Streama Railway Environment Variables: Secure Setup Guide

> **Important:** Enter values only in Railway’s **Variables** page. Do not paste values, screenshots of values, passwords, magic-link codes, API tokens, payment secrets, database URLs, or private keys into chat. Variables beginning with `VITE_` are compiled into the browser bundle; set them before the deployment build and never place a server secret in one.

## Before You Start

Sign in to [Railway](https://railway.com/dashboard), open the Streama project, select the intended **web service**, and open **Variables**. Select the production environment. If the project remains at the 100-service limit, resolve that capacity blocker before creating a new service or deploying.

Use values from the secure production secret store or the existing Manus project settings. Railway supports entering variables individually or through its raw editor. Enter the names exactly as shown, then redeploy so build-time variables are included in the generated client bundle.

## Step 1: Runtime and Authentication Variables

Configure these first. They are required for the server to start, connect to its persisted data, and complete the authenticated application flow.

| Variable | Purpose | Required for initial deployment? |
|---|---|---|
| `NODE_ENV` | Set exactly to `production`. | Yes |
| `DATABASE_URL` | Server-side MySQL/TiDB connection string. | Yes |
| `JWT_SECRET` | Server-side session signing secret. | Yes |
| `OAUTH_SERVER_URL` | Manus OAuth backend URL. | Yes |
| `VITE_OAUTH_PORTAL_URL` | Browser OAuth portal URL. | Yes |
| `VITE_APP_ID` | Browser application identifier. | Yes |
| `OWNER_OPEN_ID` | Streama owner authorization identifier. | Yes |
| `OWNER_NAME` | Owner display/administrative identity. | Yes |
| `VITE_APP_TITLE` | User-visible application title, normally `Streama`. | Yes |
| `VITE_APP_LOGO` | Public logo URL used by the app. | Yes |

Do **not** add `PORT=3000`. Railway injects the port at runtime, and Streama reads it dynamically.

## Step 2: Built-In Platform, Storage, and Notifications

Add these when the corresponding Streama features are active in production.

| Variable group | Variables |
|---|---|
| Built-in platform APIs | `BUILT_IN_FORGE_API_URL`, `BUILT_IN_FORGE_API_KEY` |
| Browser-facing platform integration | `VITE_FRONTEND_FORGE_API_URL`, `VITE_FRONTEND_FORGE_API_KEY` |
| IPFS upload | `PINATA_JWT` |
| Firebase and push | `FIREBASE_SERVICE_ACCOUNT_KEY`, `FIREBASE_WEB_CONFIG`, `VITE_FIREBASE_VAPID_KEY` |
| Analytics | `VITE_ANALYTICS_ENDPOINT`, `VITE_ANALYTICS_WEBSITE_ID` |

> **Critical Railway correction:** Do not submit `VITE_FRONTEND_FORGE_API_KEY=` as an empty variable. The prior Railway deployment failed because an empty value was passed in invalid CLI-variable syntax. Either supply the secure configured value or omit the variable until a valid value is available.

## Step 3: LiveKit Video Calling

Set all three values together; the server issues tokens and must keep the key and secret private.

| Variable | Handling |
|---|---|
| `LIVEKIT_URL` | Public LiveKit server URL for Streama. |
| `LIVEKIT_API_KEY` | Server-only secret; never place in a `VITE_` variable. |
| `LIVEKIT_API_SECRET` | Server-only secret; never place in a `VITE_` variable. |

After deployment, complete the existing two-person call runbook using two separate authenticated accounts. Do not use a token or room URL as a shareable testing shortcut.

## Step 4: PayPal Subscriptions and Webhooks

Use the verified live PayPal account values already configured for Streama. The plan IDs correspond to live active plans and should not be guessed or replaced with test values.

| Variable group | Variables |
|---|---|
| PayPal application | `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_MODE` |
| Merchant identity | `PAYPAL_MERCHANT_ID`, `PAYPAL_MERCHANT_EMAIL` |
| Subscription plans | `PAYPAL_PLAN_STUDENT`, `PAYPAL_PLAN_MONTHLY`, `PAYPAL_PLAN_YEARLY`, `PAYPAL_PLAN_FAMILY` |
| Webhook, set **after** Railway has a public URL | `PAYPAL_WEBHOOK_ID` |

Do not set `PAYPAL_WEBHOOK_ID` until the public Railway HTTPS domain exists and the matching webhook is registered in the PayPal live dashboard. The code verifies provider evidence on the server; do not treat a browser return page as proof of payment.

## Step 5: Stripe, if Stripe Remains Enabled for Launch

Stripe cannot be fully activated until its account connection and webhook are complete. If you intend to offer Stripe at launch, configure:

| Variable | Handling |
|---|---|
| `STRIPE_SECRET_KEY` | Server-only live secret. |
| `STRIPE_WEBHOOK_SECRET` | Server-only webhook signature secret, created after the public URL exists. |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Browser-safe Stripe publishable key only. |

If Stripe is not ready, keep its entry point unavailable rather than inserting placeholder values.

## Step 6: Save, Build, and Validate

After entering variables, save them in Railway and deploy using:

| Railway setting | Value |
|---|---|
| Build command | `pnpm build` |
| Start command | `pnpm start` |
| Health check path | `/healthz` |
| Runtime | Node.js 22 or newer |

When deployment completes, check `https://<railway-domain>/healthz`. Then test the public home page, one authenticated route, and only after the Railway URL is stable, register the PayPal webhook. Do not enable public commercial promotion until the remaining provider, licensing, and real-device release gates are complete.

## Quick Troubleshooting

| Symptom | Safe check |
|---|---|
| Railway rejects a variable update | Check for an empty `KEY=` entry, especially `VITE_FRONTEND_FORGE_API_KEY`; omit it or enter a valid value. |
| App builds but will not start | Confirm `DATABASE_URL`, `JWT_SECRET`, OAuth values, and `NODE_ENV=production`; do not override `PORT`. |
| OAuth redirect fails | Confirm the Railway public URL is listed in the OAuth application callback configuration and that the external OAuth service is currently available. |
| PayPal checkout cannot verify | Confirm live app credentials, plan IDs, merchant identity, then add `PAYPAL_WEBHOOK_ID` only after registering the deployed callback URL. |

---

**Copyright © 2026 Zachary Lafontaine. All rights reserved.**  
Streama is proprietary and confidential software.
