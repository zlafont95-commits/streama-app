<!--
PROPRIETARY AND CONFIDENTIAL

Copyright © 2026 Zachary Lafontaine. All rights reserved.
This document is part of MusicStream (Streama) and may be used only for an
authorized Streama build, deployment, validation, or internal review workflow.
No copying, redistribution, sublicensing, resale, or derivative use is
permitted without prior written permission from Zachary Lafontaine.
Licensing inquiries: zlafont95@gmail.com
-->

# Deployment environment validation

Streama exposes a repository-owned, dependency-free preflight for explicit deployment assignments:

```sh
pnpm --silent deploy:validate-env -- PORT=3000 VITE_APP_TITLE=Streama
```

A leading standalone `--` is accepted when invoking Node directly or when pnpm forwards script arguments. At least one explicit `KEY=value` assignment is required. Values may contain `=`; keys must use shell environment-variable naming syntax. Duplicate keys, malformed assignments, and a separator anywhere other than the leading position fail with a non-zero exit status.

## What it checks

- Every explicitly supplied variable must have a non-empty value. Omit optional variables rather than emitting invalid empty `KEY=` assignments.
- `PORT`, when supplied, must be an integer from 1 through 65535. This preflight does not change the server's existing default when `PORT` is omitted.
- `VITE_FRONTEND_FORGE_API_KEY` may be omitted. If supplied, a whitespace-only value is also rejected.
- Other variable names remain accepted without being made mandatory. Conditional providers are not activated, contacted, or credential-validated.

The CLI's own output identifies only variable names and validation categories, never values or file contents. Use `--silent` to suppress pnpm's separate command-echo output. Command-line arguments can still appear in shell history and process listings: the examples above use only non-secret values. This preflight is not a secure credential-entry mechanism or a replacement for a host's approved secret configuration workflow.

The command does not read or write `.env` files, mutate actual environment configuration, call providers, provision services, or repair Railway's service quota or managed empty-variable injection. Success only validates the assignments supplied to this command; it is not a deployment or provider-readiness result.

## Replay and repository checkpoint

The shared replay's original package-script test failed on `pnpm deploy:validate-env -- PORT=3000` with `Deployment environment validation failed: - --: invalid variable name`. Its later visible rerun passed four focused tests and validated two assignments after a separator fix. Those validator files were not present in GitHub `main` at checkpoint `a10c9906a8cb7079ce88eb20c2458c9546f96b67`; this branch brings a tested preflight into version control instead of treating that historical error as an unresolved current build failure.
