# Production Dependency Hygiene Record

Copyright © 2026 Zachary Lafontaine. All rights reserved.

This proprietary and confidential record captures the dependency-hygiene audit performed for Streama’s production package graph.

| Area | Completed remediation | Verification |
|---|---|---|
| AWS SDK | Updated the S3 client and presigner to a current compatible 3.x release. | Production audit no longer reports the prior AWS XML-parser path. |
| Express | Updated within the Express 4 line to a patched compatible release. | Production audit no longer reports the prior body-parser and qs paths. |
| Capacitor | Updated each declared Capacitor 8 package to its current published compatible 8.x release. | The known CLI archive dependency path was reduced to one upstream UUID advisory. |
| Drizzle ORM | Updated to 0.45.2. | Production audit no longer reports the direct Drizzle SQL-identifier advisory. |
| tRPC | Aligned client, React Query, and server packages at 11.18.0. | The previous tRPC peer mismatch is removed. |
| Vite configuration | Removed the Vite-incompatible JSX location plugin. | The corresponding Vite peer warning is removed. |

## Remaining Upstream Advisory

The production audit reports one **moderate** advisory in `uuid@7.0.3`, transitively used by `@capacitor/cli@8.5.0` through `xcode@3.0.1`. No compatible published Capacitor 8 release currently removes that path. Streama does not import or execute this UUID package at application runtime; it is part of the native-platform CLI toolchain. The dependency is intentionally not force-overridden because that could break the upstream CLI’s compatibility contract. Reassess on each Capacitor CLI release and before a native store build.

The separate Vite production bundle warning about the LiveKit vendor chunk is a performance follow-up, not a build failure. LiveKit remains split into its own vendor chunk and should be validated with authorized real-device calls before a public release.
