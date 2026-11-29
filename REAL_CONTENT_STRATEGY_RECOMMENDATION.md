# Streama Real Content Strategy Recommendation

**Recommendation:** Build Streama as a **hybrid, rights-first platform**. Use **Tuned Global** as the target commercial streaming backbone for a full consumer music service, add a **direct artist/rights-holder upload program** as Streama’s differentiated owned catalog, and use **Soundstripe** only as a separately licensed creator soundtrack or UGC layer. This is the strongest long-term model because it combines lawful commercial scale, defensible original supply, and product differentiation without treating metadata APIs or unlicensed media URLs as a streaming catalog.

> A public music-data API can identify tracks, but it does **not** automatically grant on-demand playback or distribution rights. Streama should only display or play media that is either delivered under a provider agreement or uploaded by a verified rights holder under Streama’s content terms.

| Strategic role | Recommended approach | Why it fits Streama | What it does not solve |
|---|---|---|---|
| Commercial listening catalog | **Tuned Global** commercial evaluation | It offers a streaming-platform API suite covering catalog, search, recommendations, user management, rights reporting, and potentially music, video, podcasts, live streams, and UGC; its 100M+ track claim is expressly subject to licensing. [1] | It requires commercial scoping, territory and rights negotiations, and provider credentials. |
| Streama differentiation and independent artists | **Verified direct uploads** | It gives Streama content it can lawfully host under direct agreements, supports the companion/social/gamification proposition, and avoids depending entirely on a third party. | It does not immediately provide a broad commercial repertoire. |
| Creator soundtrack and UGC tools | **Soundstripe partnership/API** | It provides API search, metadata, streaming previews, downloads, and licensing for its royalty-free catalog, including a trial key for evaluation. [2] | It is not a substitute for a general on-demand popular-music service unless the commercial agreement specifically permits that use. |
| Curated radio, fitness, and engagement stations | **Feed.fm** only if this experience becomes central | Feed.fm positions its SDK/API around licensed popular music, curation, compliance, and analytics for app experiences. [3] | It is best evaluated for programmed/curated listening rather than assumed to be a full replacement for a consumer on-demand catalog. |

## Why Tuned Global Is the Best Primary Option

For Streama’s stated ambition—a social music and video platform with subscriptions, discovery, playlists, listening activity, companion progression, and app-store distribution—the best strategic fit is a provider that can support the actual **streaming-service stack**, not merely serve previews or metadata. Tuned Global publicly describes APIs for catalog rights management, full-length or preview playback, search, recommendations, playlists, user management, subscriptions, reporting, and media types including video, podcasts, live streams, and UGC. Its public materials also state that access to a 100M+ track catalog is **upon licensing**. [1]

This means one commercial integration can become the authoritative source for the core media experience while Streama retains its distinctive front-end, community, companion, reward, and social systems. It is a more durable route than attempting to assemble unlicensed playback from public music APIs. It also supports a clean separation: Streama owns user identity, social relationships, rewards, and app experiences; the streaming provider governs permitted catalog delivery and reporting.

## Recommended Operating Model

Streama should launch the commercial workstream and the owned-catalog workstream together. The first is a provider evaluation with Tuned Global, covering target countries, expected monthly active users, subscription model, music versus video/podcast scope, offline requirements, UGC rights, reporting obligations, and app-store delivery. The second is a verified rights-holder onboarding program: artists, labels, and podcasters upload only media for which they have distribution authority, agree to Streama’s rights terms, and supply ownership and takedown contact information.

The direct-upload program is not a fallback. It is how Streama builds a catalog it can curate around independent artists, community events, challenges, companion experiences, and social discovery. The licensed commercial catalog then provides breadth where rights allow it. Soundstripe can be added later for creator-editing and user-generated-video soundtrack workflows, provided the agreement specifically covers Streama’s use case. [2]

## What Streama Should Not Use as Its Primary Catalog

Streama should not treat Spotify, Apple Music, YouTube, public metadata databases, previews, RSS discovery, or scraped links as a standalone license for full playback inside Streama. Those sources may be useful for deep links, discovery, or rights-holder outreach under their terms, but they do not automatically grant Streama the rights to host, stream, cache, or monetize the media.

## Owner Actions to Start This Week

| Priority | Owner action | Expected outcome |
|---|---|---|
| 1 | Request a commercial evaluation from Tuned Global and describe Streama as a subscription-capable social streaming app. | Written confirmation of territory, media scope, pricing, rights, reporting, SDK/API availability, and timelines. |
| 2 | Confirm Streama’s launch catalog policy: verified artist/label uploads, podcast uploads, or both. | A lawful owned-content source independent of commercial catalog negotiations. |
| 3 | Open a Soundstripe API trial only for evaluating the creator/UGC soundtrack experience. | A legally clearer test catalog for non-core creator uses; do not ship it as general consumer streaming without an appropriate agreement. |
| 4 | Decide launch territories and whether offline downloads, background playback, and video are in scope at launch. | Inputs required for a provider to quote and license the service accurately. |
| 5 | Have music counsel review provider terms and Streama’s creator upload, takedown, privacy, and user-content terms before commercial launch. | A rights and compliance baseline appropriate for an app-store product. |

## Integration Principles for the Next Build Phase

The provider token must remain server-side; Streama should never expose it in the browser. Catalog records should include source, provider asset ID, rights territory, playback entitlement, expiration policy, and provider reporting identifiers. The user interface should use Streama’s current truthful empty states until a source is configured and must not turn external previews into full playback. Provider webhooks and reporting should be idempotent and audited.

The current codebase is already better prepared for this approach because it has removed fabricated media responses and displays empty states rather than presenting invented catalog results. The next implementation milestone should therefore be a provider adapter with a single normalized catalog contract, followed by direct-upload ingestion as a second source.

## References

[1]: https://www.tunedglobal.com/streaming-services/streaming-music-api-for-apps "Tuned Global — Streaming Music APIs for Apps"
[2]: https://www.soundstripe.com/api "Soundstripe — Music Partnerships & API"
[3]: https://www.feed.fm/music-streaming-api "Feed.fm — Music Streaming API"
