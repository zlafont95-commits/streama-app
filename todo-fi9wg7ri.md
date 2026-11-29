# Session TODO

- [x] Investigate reported "Vite issue" in code editor (dev server + `vite build` both pass; no Vite error found)
- [x] Diagnose deployment failure: `railway variables --set` rejected empty value for `VITE_FRONTEND_FORGE_API_KEY`
- [x] Determine cause: platform-side secret was blank; not caused by project code. All 23 secrets now hold non-empty values.
- [x] Attempted to re-set `VITE_FRONTEND_FORGE_API_KEY` via the secrets flow — blocked: it is a platform built-in secret and cannot be edited from here. Current project config already holds a non-empty value.
- [x] Removed the stale root `Dockerfile` (moved to `docker/Dockerfile.selfhost`) — it overrode the managed deploy image and its `cd client && pnpm run build` step would fail because there is no `client/package.json`
- [x] Repointed `docker-compose.yml` at `docker/Dockerfile.selfhost` so local self-hosting still works
- [x] Verified `pnpm run check` (clean), `pnpm run build` (succeeds), and `pnpm test` (1054 tests, 38 files, all passing)
- [ ] Save checkpoint and report cause + next steps to the user
