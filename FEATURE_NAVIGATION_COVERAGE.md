<!--
PROPRIETARY AND CONFIDENTIAL

Copyright © 2026 Zachary Lafontaine. All rights reserved.
This document is part of MusicStream (Streama) and may be used only for an
authorized Streama build, deployment, validation, or internal review workflow.
No copying, redistribution, sublicensing, resale, or derivative use is
permitted without prior written permission from Zachary Lafontaine.
Licensing inquiries: zlafont95@gmail.com
-->

# Feature navigation coverage

This document records the deterministic navigation baseline for the 99 explicit routes mounted by `client/src/App.tsx`. The catalog is a discoverability layer; it does not replace route guards or the existing shell's `SidebarSection` markup.

## Baseline

The final partition is:

- **87 direct catalog paths**: 77 ordinary feature paths, 9 admin paths, and 1 owner-only external-services path.
- **6 contextual paths**: `/profile` and `/privacy` are linked from the Account surface; `/companion/collectible` is linked from the gated Pet MemeCards flow; `/memecards/market`, `/memecards/trade`, and `/memecards/print` are tabs in `PetMemeCards` while `/memecards` remains the catalog entry.
- **3 true aliases**: `/history` → `/listening-history`, `/friends` → `/friend-sync`, and `/points-dashboard` → `/points`. These aliases intentionally share the mounted component and are not duplicate catalog entries.
- **3 flow/error exclusions**: `/oauth/callback` requires provider callback context, `/payment/success` requires a verified payment result, and `/404` is the not-found boundary.

The coverage test fails if a future explicit `<Route>` is not assigned to exactly one of those groups.

## Genuine gaps and newly accessible routes

The baseline's absent primary paths were not all equivalent. The four DiscoveryBrowse destinations—`/genre-explorer`, `/mood-playlists`, `/new-releases`, and `/trending`—are real mounted routes, but source inspection verified that `Discover.tsx` does not link to them. They are therefore direct searchable catalog entries rather than claimed contextual links. `/explore` and `/playlist-library` are likewise real mounted routes without a primary shell link and are included directly in the catalog.

Six administrator destinations also lacked inbound app navigation: `/admin`, `/admin/users`, `/admin/system`, `/admin/audit-logs`, `/admin/moderation`, and `/admin/creator-catalog`. The owner-only `/admin/external-services` link was transitively unreachable because its Admin Dashboard parent had no navigation entry. These now have separate capability-filtered groups.

The initial comparison found 32 paths absent from the primary navigation sources. The new catalog adds 21 direct sidebar destinations versus the former 66: 20 of those missing paths plus the already avatar-linked Account page for text search. The remaining 12 non-catalog paths are exactly the contextual routes, true aliases, and flow/error exclusions listed above—not unlinked feature pages.

Secondary guides and information/legal routes are now directly discoverable where appropriate: the four `/learn/...` guides, `/subscription-info` (a distinct Subscription route, not a true alias), `/privacy-policy`, and `/terms`. The account root `/account` is also catalog-searchable; the top avatar remains a shell root and is not treated as a contextual replacement for the catalog entry.

## Access and filtering contract

`FeatureAccess` is evaluated before both search and favorites. Ordinary and guest-equivalent access must not surface admin or owner-only routes, including when the query is empty or a favorite ID set contains restricted items. Admin and owner capabilities are independent; possessing one must not imply the other. The catalog's route destinations are checked against the explicit App route set and must be unique.

`auth.me` supplies only server-derived permission booleans; no owner identifier or provider secret is added to its response. The client route gate prevents unauthorized privileged page children from mounting, including during auth loading. Existing backend admin/owner authorization remains authoritative and unchanged. Previously common-menu entries for Payment Analytics, IPFS Upload, and Admin License Portal now live only in the administrator group. Owner service status is independently owner-only.

## Evidence policy

Contextual relationships are source-backed only. The test verifies each parent is a mounted, catalog-reachable page and checks its actual link or rendered tab declaration. It then traverses contextual and alias edges separately for ordinary, admin, owner-only, and combined capabilities. True aliases must share the same App component. Missing, stale, or multiply classified routes fail the test; an unknown future route is not silently assumed to be a catalog entry.

Both NFT product types remain disabled. The collectible route still requires account companion state; navigation is not mint eligibility or transfer permission. Live-pet progression transfer, providers, and external launch approvals remain unresolved and unchanged by this work.

Run the scoped test with:

```bash
pnpm vitest run client/src/components/__tests__/featureNavigationCoverage.test.ts
```

The test is deterministic and performs no live credential or network access.

## Validation checkpoint

- `pnpm check`: passed.
- Focused navigation/access/companion regressions: 9 files, 91 tests passed.
- Final `pnpm release:check`: passed; 282 test files passed, 3 skipped; **1,806 tests passed, 14 skipped, 0 failed**; production build passed.
- The 14 skipped checks are opt-in provider-boundary assertions, including PayPal merchant configuration, live plan verification, and live credential validation. They were explicitly kept disabled; no production merchant values were supplied.
- `git diff --check`: passed.

Build warnings remain nonblocking: missing public logo/analytics substitutions in the local checkout and a chunk larger than 500 kB. This is a repository readiness checkpoint, not evidence that external providers, merchant configuration, legal approvals, NFT policies, or production deployment are ready. Mobile/keyboard interaction contracts and pre-mount access were regression-checked; this pass did not perform physical-device or live-provider validation.
