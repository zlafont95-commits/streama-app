# Streama IPFS Route Audit

Copyright (c) 2026 Zachary Lafontaine. All rights reserved.

This document is proprietary and confidential. It may not be copied, modified, distributed, sublicensed, or used without prior written permission from Zachary Lafontaine and an applicable signed license agreement.

## Scope and Security Boundary

The audited route is [`/ipfs-upload`](client/src/App.tsx), implemented by [`client/src/pages/IPFSUpload.tsx`](client/src/pages/IPFSUpload.tsx) and backed by [`server/routers/ipfs.ts`](server/routers/ipfs.ts). It controls Streama’s shared Pinata project account. All direct project-level operations are now restricted to `adminProcedure`, including file upload, JSON upload, pin-status lookup, pin removal, and provider connectivity checks.

| User type | Available workflow | Boundary |
| --- | --- | --- |
| Administrator | Direct IPFS upload and project-pin removal | The server validates the file after base64 decoding and enforces the 25 MB raw-file limit. |
| Creator or standard user | Creator Catalog submission | Media follows the private managed-storage, rights-attestation, review, and approval workflow; it does not receive direct Pinata project access. |

## Truthful User-State Findings

The page only declares a successful upload after the server returns Pinata’s CID result. Its visual progress bar is explicitly labeled as a local activity indicator rather than a provider-reported transfer percentage. The client uses browser `FileReader` encoding instead of a large character-by-character reduction.

The page presents Pinata availability separately from upload success, disables direct upload while the provider is unavailable, and offers a retry action for the connection check. Uploaded CID entries are accurately labeled as current-session UI state, not a persistent project inventory.

Removing a pin is presented as removal of Streama’s project pin only. The UI makes no claim that content was deleted from all IPFS nodes.

## Validation Evidence

[`ipfsRouteIntegrity.test.ts`](server/routers/__tests__/ipfsRouteIntegrity.test.ts) verifies the administrator boundary, real confirmation wording, absence of simulated progress, unavailable-provider states, session-only listing, and pin-removal semantics. Existing service coverage in [`ipfs.test.ts`](server/routers/__tests__/ipfs.test.ts) remains active. The full suite passed with **139 test files and 1,286 tests**.
