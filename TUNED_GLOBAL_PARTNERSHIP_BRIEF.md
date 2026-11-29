# Tuned Global Partnership Brief — Streama

**Prepared for:** Tuned Global Partnerships / Business Development  
**Prepared by:** Streama  
**Purpose:** Evaluate a lawful commercial music and media catalog partnership for Streama’s consumer social streaming application.

## Email Draft

**Subject:** Partnership inquiry: licensed streaming catalog and API platform for Streama

Hello Tuned Global team,

I am building **Streama**, a consumer-facing social music and media application. Streama combines listening and discovery with playlists, messaging, social activity, subscription management, creator/artist community features, video and podcast experiences, and companion-based engagement mechanics.

We are evaluating a rights-safe commercial streaming partner that can provide the licensed catalog and streaming-service foundation while Streama owns the customer experience, community layer, product differentiation, and account relationship. Your public materials describe streaming APIs, catalog rights management, search, recommendations, user and subscription management, analytics, and media support that appear relevant to this model. [1]

We would like to schedule an initial evaluation call to discuss catalogue availability, territories, licensing structure, commercial requirements, API/SDK access, reporting, and a technical pilot. We are specifically interested in understanding the appropriate route for a consumer app with subscription capabilities, social features, possible direct artist uploads, and future video, podcast, and live-event experiences.

Please let us know the appropriate next step, any intake material you require, and whether an NDA is needed before discussing pricing, repertoire, and API documentation.

Thank you,

**Streama Team**

## Product Snapshot

| Area | Streama context |
|---|---|
| Product category | Consumer social music and media application |
| Current product capabilities | Authentication, subscriptions, playlists, likes, listening activity with privacy controls, direct/group chat, collaborative queues, watch parties, video calls, rewards, companion engagement, protected administration, and PWA foundations |
| Content objective | Offer real, permitted music first; then expand to video, podcasts, live events, and direct verified rights-holder uploads where the agreement supports them |
| Catalog principle | No fabricated catalog results; media is shown or played only when Streama has a persisted, authorized source |
| Commercial model under evaluation | Subscription-capable consumer service, with potential artist/rights-holder uploads and future creator tools |
| Streama’s role | Owns product UX, user identity, social graph, community, companion/gamification, and first-party product data within agreed privacy and reporting boundaries |
| Partner role sought | Rights-safe catalog delivery, playback entitlements, reporting, relevant metadata/artwork, and technical platform support |

## Scope to Discuss

The initial discussion should establish a realistic pilot scope instead of assuming a worldwide, full-catalog launch. Streama should ask Tuned Global to scope a permitted first market or territory, catalogue/repertoire coverage, intended media types, and the approved playback model. Tuned Global publicly describes its platform as offering more than 500 streaming-service APIs across metadata, streaming services, authentication, and management, and notes that broader catalogue access is subject to licensing. [1]

| Scope dimension | Streama’s requested decision |
|---|---|
| Territories | Which launch territories are available for a pilot and subsequent expansion? |
| Repertoire | What catalogue/repertoire is available in each territory, including exclusions? |
| Media | Music at minimum; separately identify video, podcasts, live streams, and UGC rights. |
| Playback | Full-length versus previews; on-demand versus programmed/radio; background play; offline use; skip limits; casting. |
| Commercial model | Subscription, ad-supported, or hybrid eligibility; minimum guarantees; usage fees; revenue-share terms. |
| Reporting | Required playback/event fields, cadence, retention, reconciliation, and rightsholder reporting responsibilities. |
| Creator uploads | Whether Streama may combine provider content with direct verified artist/label uploads and how rights sources are distinguished. |
| App-store use | Conditions for iOS, Android, PWA, in-app purchase, and external checkout interactions. |

## Commercial and Licensing Questions

1. Which countries can Streama include in a pilot, and what is the process and timeline for expanding territories?
2. Does the offered repertoire support consumer on-demand playback, programmed listening, or both? What user controls are permitted?
3. Which rights are included for full-length playback, previews, background play, offline use, casting, and video? Which require additional agreements?
4. What commercial structures are available for a subscription-capable consumer application, including minimum commitments, per-user or per-stream fees, and revenue share?
5. What reporting, audit, data-retention, and reconciliation obligations would Streama have?
6. What are the takedown, geo-restriction, catalogue-change, and user-notification expectations?
7. Can Streama operate a verified direct artist/label upload program in parallel? If yes, what source-of-rights separation and reporting requirements apply?
8. What indemnification, service-level, security, privacy, and incident-notification provisions are available?
9. Is a sandbox, limited pilot catalogue, or proof-of-concept agreement available before production licensing?
10. Which app-store, billing, and consumer-disclosure requirements should Streama plan for?

## Technical Discovery Questions

| Topic | Questions for Tuned Global |
|---|---|
| Authentication and entitlement | Which server-side authentication, token exchange, audience, expiration, and entitlement patterns are required? |
| Catalog | Which identifiers are stable? How are tracks, albums, artists, videos, podcasts, artwork, credits, territories, and availability returned? |
| Playback | What SDK/API is required; how are signed URLs, DRM, client restrictions, expiration, and playback error codes handled? |
| Search and discovery | Which APIs cover search, browse, editorial collections, recommendations, and related-content relationships? |
| Events and reporting | What client/server events are mandatory, where must they be sent, and are webhooks supplied? |
| Content changes | How are delistings, territory changes, metadata corrections, and rights changes communicated? |
| Reliability | What rate limits, uptime targets, retry/idempotency requirements, and incident pathways apply? |
| Sandbox | Is there a non-production environment, test catalog, test identities, and documentation portal? |

## Proposed Technical Pilot

Streama should begin with one authorized territory and a limited set of server-owned capabilities: catalog search, item detail, entitlement-aware playback, library/playlist linkage where licensed, and required playback event reporting. The pilot should not enable unrestricted caching, download, casting, or user-generated media until these are expressly authorized.

The Streama implementation will place all provider credentials and signing operations on the server. The client will receive only the minimum time-bound, entitlement-aware data required to render approved catalog records and initiate allowed playback. Streama will retain its present truthful empty and unavailable states until the provider confirms a source is available.

## Inputs Streama Should Prepare Before the Call

| Input | Why it matters |
|---|---|
| Initial launch countries | Rights, repertoire, pricing, and reporting vary by territory. |
| Expected users and usage | The provider will need early MAU, subscriber, listening-hours, and growth assumptions. |
| Product flow diagram | Clarifies where discovery, playback, subscriptions, social features, and direct uploads occur. |
| Playback requirements | Establishes whether on-demand, radio, background playback, offline, or casting are required. |
| Billing and app-store approach | Helps determine subscription and platform-compliance constraints. |
| Direct-upload policy outline | Supports discussion of coexistence between provider content and verified artist content. |
| Security and privacy overview | Speeds review of token handling, data boundaries, and incident processes. |

## Recommended Decision Gate

Proceed to a technical pilot only after Tuned Global provides written confirmation of: the permitted territories; playback model; applicable repertoire; commercial structure; reporting obligations; use of social/community features; app-store model; direct-upload coexistence; and sandbox or pilot access. Legal review should occur before any production catalog is shown to end users.

## Reference

[1]: https://www.tunedglobal.com/streaming-services/streaming-music-api-for-apps "Tuned Global — Streaming Music APIs for Apps"
