# Streama Entity Card

## Identity and Scope

| Field | Evidence-based assessment |
|---|---|
| Common name | Streama (project title: `musicstream`) |
| Legal / registered entity | Not provided; treat as unverified |
| Listing status | Private, pre-revenue / pre-launch project; no public ticker or exchange listing is known |
| Reporting currency | USD for the configured Stripe and PayPal subscription catalog |
| Fiscal year end | Not provided; no fiscal-period forecast is used in this audit |
| Industry | Consumer music, video, social streaming, creator catalog, digital subscriptions, and companion-gamification software |
| Operating model | Authenticated web application with database-backed social and creator features, payment integrations, PWA capability, and external licensed-catalog dependency |
| Reference date | 15 August 2026 PDT |

## Verified Operating Evidence

| Area | Current evidence |
|---|---|
| Product readiness | Restored release baseline has 1,288 passing tests and a passing production build. |
| Payments | The owner-provided PayPal live Client ID is configured and token-only OAuth validation has succeeded. Four live billing plans and `PAYPAL_WEBHOOK_ID` remain pending. Stripe integration is present, but the user paused the account-connection flow. |
| Catalog strategy | Creator catalog is approval-gated; commercial catalog access depends on Tuned Global commercial terms and credentials. |
| Deployment | Managed deployment remains blocked by empty `VITE_FRONTEND_FORGE_API_KEY` injection and a Railway 100-service project limit. A support request has been submitted. |
| Manual release checks | Real-device PWA/offline test and authorized two-user LiveKit test remain outstanding. |

## Forecast Boundary

This audit is an operating-outcome scenario analysis, not a valuation, revenue forecast, or investment recommendation. Streama has no verified historical revenue, active-user, conversion, retention, catalog-cost, or marketing-spend data in the project record. Therefore, the report will not fabricate market share, revenue, user counts, valuation, or probability-weighted financial returns.
