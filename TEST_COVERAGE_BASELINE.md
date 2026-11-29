# Streama Test Coverage Baseline

**Copyright © 2026 Zachary Lafontaine. All rights reserved.**

## Measurement

Streama now provides a reproducible coverage command:

```bash
pnpm test:coverage
```

The command runs the existing Vitest suite with the V8 coverage provider and emits text, JSON-summary, and HTML reports under `coverage/`. Coverage artifacts are local build evidence and are not committed as production assets.

## Current Baseline

The first measured full-suite baseline reported **3.97% line and statement coverage**, **9.75% function coverage**, and **15.20% branch coverage** across the configured repository-wide instrumented surface. After direct provider-verified payment-fulfillment, protected creator-media, payment-webhook, and LiveKit join-token tests were added, a prior measured snapshot reached **4.57% line and statement coverage**, **12.13% function coverage**, and **24.18% branch coverage**. The latest reproducible full-suite coverage measurement passed **1,542 tests** with **one opt-in external test skipped** and reported **4.76% line and statement coverage**, **11.28% function coverage**, and **22.87% branch coverage**. After the subsequent production-hardening regressions, the latest complete release gate passed **1,590 tests** with **one opt-in external test skipped**; this reverified count preserves and expands the prior 1,542-test baseline. The protected creator-catalog router measures **43.75% line coverage** and **90.90% branch coverage**; the payment-webhook entry point measures **71.75% line coverage** and **100% function coverage**; and the video-call router measures **43.38% line coverage** and **76.92% branch coverage**. The aggregate percentages should not be compared mechanically across evolving instrumentation surfaces; they remain below the legacy 80% target and must not be represented as release-ready coverage.

The low total reflects broad instrumentation of client pages, server routers, services, configuration files, static service workers, and legacy modules that are not imported by the present node-environment test suite. The successful full suite remains meaningful for its tested contracts, but it does not establish broad behavioral coverage of the entire application.

## Required Follow-up

Coverage work should focus first on the critical production paths: provider-verified PayPal and Stripe fulfillment, authenticated account data, protected creator-media delivery, real-time collaboration, LiveKit token issuance, and provider-unavailable boundaries. The team should then add browser-environment component tests for mounted checkout, account, notification, companion, and navigation behavior before adopting an enforceable threshold.

The current release gate intentionally continues to require type checking, the full Vitest suite, and a production build. It does not fail on the measured coverage percentage until meaningful scope, exclusions, and critical-path thresholds are approved.
