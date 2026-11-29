# Streama USB Production Handoff

Generated: 2026-09-10T20:53:51.770985+00:00

This archive contains the latest safe Streama source and deployment handoff materials for transfer to a USB storage drive. It includes application source, server code, client code, schemas, migrations, tests, package manifests, scripts, deployment templates, legal and launch documentation, and current project records.

## Deliberate exclusions

Secrets, environment values, credentials, private provider state, dependencies, caches, logs, local databases, binary media, presentation assets, and generated build directories are excluded. Credential-shaped assignments are redacted as `<REDACTED_FOR_USB_HANDOFF>`. Restore secrets through the secure deployment secret manager; do not place them on the USB drive.

## Deployment truth

This is a source and deployment handoff archive, not proof of a live production deployment. The current project still requires owner-controlled permanent hosting, provider credentials and webhooks, catalogue/licensing approvals, app-store/device validation, and final LiveKit two-user validation.

## Restoration outline

1. Copy the archive to a trusted deployment workstation and verify its checksum.
2. Extract the files into a clean working directory.
3. Install dependencies from `package.json` and the committed `pnpm-lock.yaml`.
4. Configure secrets only through the secure deployment environment.
5. Apply the reviewed database migrations through the project’s database workflow.
6. Run `pnpm release:check` before any production rollout.
7. Complete the permanent-host, webhook, licensing, device, and LiveKit gates documented in the handoff files.

## Export provenance

Current source commit: dd4b1fb8431bb1ac8b3c55d535c4681267ff7f83
Working-tree status at export time:
[31mM[m todo.md
[31m??[m tools/build_usb_handoff.py
[31m??[m visual_polish_verification_notes.md

Included files: 939
