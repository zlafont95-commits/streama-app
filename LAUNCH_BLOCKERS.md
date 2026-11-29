# Streama Launch Blockers

## Managed deployment configuration

The managed deployment workflow remains blocked outside the application codebase. The platform has previously attempted to inject an empty `VITE_FRONTEND_FORGE_API_KEY`, which causes the Railway CLI variable command to reject the `KEY=` format. This requires correction in the managed variable-injection layer rather than a source-code change.

## Managed service quota

The deployment workflow is also reporting that the connected Railway project has reached its service limit: **100 services**. Recent managed deployment attempts for `ugkyo4duahzpmf23hufs`, `potlrwmzo5szhkbghcpu`, `atb2chgy5nbajx7x4fja`, `clzuk3dliffmyber5ob4`, `cl7ikrtwbshnlmz6zwie`, `db4zny3yn73tunx7cjkd`, `bnmgjd2crtlcam3flmwa`, `x6er5y2rp5l5eiwvmlfc`, and `vhpyzl7h2xgxxcjmmup4` all failed with Railway’s message: “Too many services in project. Your plan only allows 100 services in a single project.” Further automatic retries are expected to produce the same capacity error until the account state changes and do not indicate a new Streama source-code or build failure. The project owner or platform administrator must remove only explicitly approved unused services, select the intended existing service, or adjust the Railway plan before a new service can be provisioned.

## Railway dashboard authentication

On August 20, 2026, the owner reported being unable to complete Railway dashboard sign-in when reopening the service-audit page. The visible page offers GitHub OAuth and email login, but no client-side console error was present for diagnosis. A read-only Railway CLI authorization check on August 22 also returned `Unauthorized`; no Railway project or service operation was attempted. Credentials, MFA codes, and account-recovery details must remain owner-entered and must not be provided to Streama or this project. The service audit can resume only after the owner completes login in the browser, uses a Railway-supported account recovery path, or authorizes an administrator with access to inspect the project.

## Cloudflare alternative hosting decision

The owner requested evaluation of Cloudflare as an alternative to Railway. The documented recommendation is a **Cloudflare Worker + Container** deployment that preserves Streama’s existing Node/Express server rather than an unvalidated Pages-only deployment or direct Worker rewrite. A read-only August 22 inventory confirmed the Cloudflare account currently has no Worker scripts. It also found `streampointapp.com` in **pending** state: Cloudflare’s assigned nameservers are not yet the observed authoritative nameservers, and the zone is on the Free Website plan. A read-only Containers API request was rejected with Cloudflare error **1000**, confirming that the account lacks Cloudflare Containers access and that deployment requires Workers Paid plan entitlement. After the owner reported Cloudflare ready, a second read-only check confirmed both constraints remain unchanged. No DNS, provider callback, credential, or deployment change has been made; see `CLOUDFLARE_HOSTING_ASSESSMENT.md` for the architecture, migration sequence, and validation gates.

## Preview OAuth validation

During an August 19, 2026 browser check, the unauthenticated Streama preview rendered its glass home shell correctly, but the external Manus OAuth sign-in endpoint then returned a CloudFront **403** before a session could be established. On August 22, an unauthenticated HTTP recheck confirmed the preview application shell returns HTTP 200 with the Streama document title and React root mount point. This is an external authentication-availability issue rather than an application-source failure. Preview sign-in must be revalidated once that endpoint is available.

## Code validation status

These platform constraints are independent of the verified source state. The most recent full release gate has **275 passing test files**, **1,723 passing tests**, three opt-in external provider-validation tests skipped, zero TypeScript errors, and a successful production build. The 66 active feature-router integrations are recorded in `STREAMA_FULL_INTEGRATION_READINESS_MATRIX.md` with verified boundaries and external gates. Pet MemeCard settlement, payouts, print fulfillment, grading, and external provenance verification are intentionally unavailable pending the gates in `PET_MEMECARD_ACTIVATION_GATES.md`. The August 22 production dependency audit reported zero vulnerabilities after the Capacitor CLI was reclassified as development tooling; its prior UUID finding was in the non-runtime native build path. On August 22, the running preview’s unauthenticated `/healthz` endpoint returned HTTP 200 with `Cache-Control: no-store`, the expected JSON response size, and the configured security headers. The application must still be validated in a browser context that exposes the real DOM and console before production launch.

## Owner-managed provider follow-up

The configured payment, LiveKit, and Pinata credentials are present in the restored environment. The configured PayPal Client ID has been confirmed to match the account supplied by the owner, and a token-only live OAuth validation succeeded without creating payment activity. On August 18, 2026, the newly rotated PayPal live account was configured with four **ACTIVE** Streama billing plans—Student Monthly (USD 4.99), Premium Monthly (USD 9.19), Premium Yearly (USD 89.19), and Family Monthly (USD 14.99)—and the exact IDs were stored in the corresponding `PAYPAL_PLAN_*` server environment variables. A read-only PayPal API test verifies all four plan IDs, statuses, currencies, intervals, and server-owned prices without creating a customer subscription. `PAYPAL_WEBHOOK_ID` remains unavailable; the owner must register the deployed PayPal callback URL in the selected PayPal environment and provide its webhook ID before signed PayPal webhook verification can be activated. A real authorized two-user LiveKit call and real-device PWA install/offline test also remain manual release checks. Companion battle and breeding outcomes remain fail-closed pending the owner/legal policy draft and transactional activation gates.

## Provider synchronization boundary

Platform synchronization is intentionally unavailable until Streama has a provider-approved OAuth integration, server-managed durable credential storage, and a deployed durable scheduled execution path. The prior in-memory timer and browser token path were removed because they would not survive restarts and could not perform a real provider sync safely.
