# Streama Behavioral Scan Classification

**Copyright © 2026 Zachary Lafontaine. All rights reserved.**

## Scope

This record classifies the residual `Math.random`, `Array.from`, `Date.now`, browser-storage, and timer findings from the active-source no-mock scan. These expressions are permitted only where they do not create user-visible business, catalog, identity, entitlement, activity, payment, points, or provider data.

| Surface | Finding | Classification | Data boundary |
|---|---|---|---|
| `CompanionExperience` | CSS-only reduced-motion-aware roaming; per-account defer, quiet, and hide preferences | Presentation-only movement and user-owned UI preferences | Does not create or alter companion identity, appearance, skills, levels, XP, affinity, or outcomes; roaming opt-in stays server-authoritative |
| Skeleton, sidebar, slider components | Generated DOM placeholders and widths | Loading/layout rendering only | Does not render real content rows or persist data |
| Theme and sidebar layout | Browser storage | User-owned appearance and layout preference | Not an account statistic, provider result, or notification state |
| Recently visited hook | Browser storage and current timestamp | User’s actual local navigation history | Records only the current route visit, never generated catalog or account activity |
| Authentication hook | Browser storage | Auth session transport state | Stores provider-issued authentication data only |
| Cache and realtime provider services | Current timestamps | Cache TTL and expiration comparison | Operates on persisted/provider data; no response rows are generated |
| Image generation and SDK | Current timestamps | Server-side storage key and issued-at value | Identifier/authorization metadata, not displayed content data |
| Analytics, invitations, companion services | Current timestamps | Query windows, expiry, and cooldown enforcement | Evaluates persisted records only |
| Consented presence router | Current timestamp | Five-minute freshness comparison for explicit friends-only foreground heartbeats | Evaluates server-recorded authenticated presence; never generates accounts, activity, or status rows |
| Upload, referral, swipe UI | Timers | Temporary visual-feedback state | Does not create persisted business records |
| Dialog, input, textarea, tier progress, animation helpers | Timers | UI transition, feedback, debounce, or throttle control | Does not create business, catalog, identity, or provider records |
| Legacy notification and social services | Recurring timers | Unmounted and unimported legacy modules retained only for isolated regression coverage | These modules cannot schedule production work until they are explicitly re-architected and connected through an approved runtime boundary |

## Prohibited Patterns

Active server routers may not generate result lists with `Array.from({ length ... })`, and explicit-unavailable routers may not generate identifiers or clock-derived records. Browser-local generated data modules, including the historical streak, push, connectivity, and page-content modules, are retired and guarded by tests.

Any future behavioral-scan finding must be classified in this record or removed before it can be treated as production-ready.
