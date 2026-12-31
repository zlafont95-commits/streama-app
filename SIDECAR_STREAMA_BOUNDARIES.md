# Sidecar in Streama: Current Boundaries

## What this integration does

The `/sidecar` route is a Streama-native creative workspace for editing a product concept and social-post draft. It previews, copies, and downloads plain-text drafts. The draft state is held in the current browser session; it is not saved to Streama or Sidecar servers. No Shopify or social account is connected, and this surface does not create products or publish posts. The editor does not call an AI provider.

The separate Sidecar production Worker and app configuration remain on hold and are not changed by this integration. Sidecar hosting is intended for Render, not Cloudflare. The existing Worker AI path uses a Cloudflare Workers AI binding; no Render-compatible generation provider or live inference has been configured or verified here. Do not describe this workspace as live AI, Shopify, or social-publishing functionality.

## Existing Streama generation paths are separate

- **Verified provider-generated writing or images in this task: none.** A successful-looking template, database row, stored file, or provider configuration alone does not establish a successful inference. A provider-backed result must be generated, stored where applicable, retrieved, and inspected end to end before being counted as verified.
- `storili.storiliMilton.miltonCraftStory` checks `GEMINI_API_KEY` or `GOOGLE_API_KEY` and calls Gemini 2.0 Flash when a key is present. If no key is present, or generation fails, it returns a fixed four-act template that interpolates the submitted story idea. This endpoint is not Sidecar generation and its response must not be represented as verified model output unless the live provider path and response are confirmed.
- `storili.creations.createFromPrompt` is a protected Streama mutation. It sends a styled prompt to `generateVisualScene`, then, if an image URL is returned, stores a user-owned creation record containing the prompt, style, image URL, and image key.
- `generateImage` requires `BUILT_IN_FORGE_API_URL` and `BUILT_IN_FORGE_API_KEY`. It invokes the configured image service and stores returned image bytes through `storagePut`. `generateVisualScene` then fetches that returned URL and attempts another storage upload under a `visuals/...` key; if that second upload fails, it returns the original generated URL but still names the attempted second key. Database persistence occurs afterward in `createFromPrompt`; the mismatch requires resolution before relying on the key.
- The code establishes the storage calls and account association, but this task did not verify provider inference, storage retention/deletion policy, URL access controls or lifespan, or deployment environment configuration. Locally, `GEMINI_API_KEY`, `GOOGLE_API_KEY`, `BUILT_IN_FORGE_API_URL`, and `BUILT_IN_FORGE_API_KEY` were absent. Deployment configuration was not inspected, so local absence says nothing about deployment settings.

## External setup still required

Actual Sidecar generation needs an approved provider integration that is compatible with the Render deployment and verified end-to-end; the old Cloudflare Workers AI binding is not evidence that inference works on Render. No provider credentials or successful live generation were verified.

Shopify remains a public-distribution app. The required Shopify client ID/secret, approved public listing, and authorized test store were not available in the recorded setup. Social publishing likewise remains unavailable: the eight provider integrations lack their configured app credentials, approvals, or authorized accounts. Do not connect or publish until those gates are completed and tested.

## Release wording

Describe the merged surface as **local product and social draft editing, preview, copy, and text download**. Label provider-dependent AI generation, Shopify operations, and social publishing as unavailable or pending setup until their real provider flows have been configured and verified. Keep the separate production Worker/app hold intact.
