# Managed Preview Diagnostics

**Last checked:** August 11, 2026

| Check | Result |
|---|---|
| Local `GET /` | HTTP 200 |
| Local `GET /src/App.tsx` | HTTP 200 |
| Managed preview entry module | HTTP 200 after dependency-prebundle configuration |
| Managed preview visual canvas | Blank; no interactive elements detected |
| Root mount state | React root briefly had child elements, then became empty |
| Browser console | No uncaught application error surfaced by the console tool |
| Build and TypeScript | Successful |
| Automated suite | 1,070 tests passing before further preview investigation |

## Working Hypothesis

The managed preview proxy previously returned HTTP 429 for source-module requests. After reducing eager imports, `App.tsx` returns HTTP 200, but the mounted root is still cleared. A direct probe confirmed that the managed proxy continues to return HTTP 429 for delayed requests to `YouTubeLayout.tsx` and `NotificationContext.tsx`, while other source modules return HTTP 200. This isolates the current blank preview to preview-proxy throttling rather than a TypeScript, build, or local-server fault.
