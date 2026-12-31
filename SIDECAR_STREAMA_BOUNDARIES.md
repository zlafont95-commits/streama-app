# Sidecar in Streama: Current Boundaries

## What the Streama workspace does

`/sidecar` provides local product and social draft editing, preview, copy, and text download. Those product/social drafts stay in the browser and do not create a product or publish a post. The page also uses Streama's existing four-act Milton story route and adds an authenticated video-generation route. Story responses explicitly report whether Gemini generated the story or a deterministic template was used. The page labels template output as a preview, never as AI-generated output.

The separate Sidecar production Worker and app configuration remain on hold and are not changed by this integration. Sidecar hosting is intended for Render, not Cloudflare. The new Streama video route runs from the Node server, calls Google's Gemini Interactions API using server-only credentials, validates that the provider returned an MP4, uploads those bytes once to configured managed storage, and returns a 15-minute proxy capability bound to the authenticated owner. The proxy only re-signs that exact generated-video key while the capability is valid; arbitrary object keys are denied. It does not call a Cloudflare Worker or change Sidecar's Shopify/app configuration.

## Generation and fallback behavior

- **Story writing:** `storiliMilton.miltonCraftStory` uses `GEMINI_API_KEY` (or `GOOGLE_API_KEY`) to call the configured `SIDECAR_WRITING_MODEL` (default `gemini-3.8-flash`). It validates the four-act response. Missing credentials, provider errors, and invalid JSON return the existing deterministic story template with `source: "template_fallback"`, a specific fallback reason, and no provider/model claim. A valid provider response returns `source: "live_provider"` with provider, model, and timestamp.
- **Video:** `sidecarCreative.generateVideo` is a protected tRPC mutation. It calls the Google Gemini Interactions API with the configurable server-side `SIDECAR_VIDEO_MODEL` (default `gemini-omni-1.2-flash`). It fails closed when credentials are missing, the provider returns an error, or the response is not a playable MP4. Only after a valid provider response is present does it upload video bytes through the existing managed-storage proxy. Playback requires both the owner's authenticated session and a server-signed URL for the exact video key; that capability expires after 15 minutes. Storage alone is never treated as generation.
- **Image generation:** Existing Streama image-generation paths are separate and retain their prior provider/storage boundaries. This Sidecar update does not report an image or a storage object as video generation.
- **Static story motion:** `client/src/lib/storyMedia.ts` still contains shared static fallback motion clips for story playback; they are not per-story video generation and must not be presented as such.
- **Publishing:** Shopify and social accounts are not connected. The local product/social drafts remain unpublished. No external publishing or Worker action is made by the new creative routes.

## Render deployment requirements

Deploy this code as the existing Streama Node service on Render (not as a Cloudflare Worker). The server already binds to `PORT` and serves `/healthz`; the project build/start commands are `pnpm install --frozen-lockfile && pnpm build` and `pnpm start`.

For live story writing and video, configure `GEMINI_API_KEY` or `GOOGLE_API_KEY` as a server secret. `SIDECAR_WRITING_MODEL` is optional and defaults to `gemini-3.8-flash`; `SIDECAR_VIDEO_MODEL` is optional and defaults to `gemini-omni-1.2-flash`. Set either only to a model enabled for the Google API account. For video, also configure `BUILT_IN_FORGE_API_URL` and `BUILT_IN_FORGE_API_KEY` for the existing managed-storage proxy, with upload and signed-download access, and a `JWT_SECRET` of at least 32 bytes for private playback-link signing. Keep all these values server-side; do not put the Gemini key in any `VITE_` variable or browser config. Generation sends the user's submitted prompt to the configured Google provider and may incur charges on that account.

The video route can wait up to 150 seconds for the provider and uses the provider's returned media. Confirm the chosen Render plan and upstream/proxy request timeouts can support that request duration before enabling video for users. Story writing uses a 60-second provider timeout. Missing generation credentials do not prevent app build or local draft editing; the UI reports which setup is missing. A configured key alone does not establish live generation—the provider call, MP4 validation, storage upload, and signed retrieval must all succeed.

## External setup still required

No live Gemini credentials or managed-storage settings were available in the recorded local setup, so live inference and end-to-end Render video generation have not been verified. The local tests mock provider and storage responses and verify the contract; they are not a live provider smoke test. Shopify remains a public-distribution app: its client credentials, approved public listing, and authorized test store are still needed. Social provider accounts and production publishing remain unavailable until their app approvals and authorized accounts are configured and tested.

Official provider references: [Gemini 3.8 Flash model](https://ai.google.dev/gemini-api/docs/models/gemini-3.8-flash), [Gemini Omni Flash video generation](https://aistudio.google.com/docs/omni), and [Gemini API deprecations](https://aistudio.google.com/docs/deprecations).
