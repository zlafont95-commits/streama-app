# Streama Deployment Support Request

Copyright (c) 2026 Zachary Lafontaine. All rights reserved.

## Subject

Managed deployment blocked by empty `VITE_FRONTEND_FORGE_API_KEY` injection and Railway service quota

## Message to Support

Hello Manus Support,

I need assistance unblocking the managed deployment for **Streama** (project ID: `WuwNxXJXH9Ftna4J3R5AX9`). The application source is validated locally: the restored regression baseline has **1,288 passing tests** (with one opt-in external validation skipped) and the production build succeeds.

The deployment fails before the application can be built because the managed Railway variable-injection layer tries to execute the equivalent of:

```text
railway variables --set VITE_FRONTEND_FORGE_API_KEY=
```

Railway rejects that malformed empty assignment with:

```text
invalid value 'VITE_FRONTEND_FORGE_API_KEY=' for '--set <SET>': Invalid variable format: VITE_FRONTEND_FORGE_API_KEY=
```

Please correct the managed deployment variable injection so this variable is either populated with the intended non-empty platform value or omitted when unavailable. This is outside the repository: project-side source changes cannot override the managed injection step.

The connected Railway project also reports that it has reached the **100-service limit**. Please advise whether unused managed services can be removed, the intended existing service can be selected, or the deployment configuration can be adjusted so Streama does not attempt to create another service.

Please confirm once both platform-side blockers are resolved, so I can immediately retry deployment from the validated Streama checkpoint.

Thank you.

## Evidence Summary

| Item | Verified state |
| --- | --- |
| Project | Streama (`WuwNxXJXH9Ftna4J3R5AX9`) |
| Source baseline | 1,288 passing tests; one opt-in external test skipped |
| Production build | Passes locally |
| Blocking variable | `VITE_FRONTEND_FORGE_API_KEY` is injected as empty by the managed deployment layer |
| Second blocker | Railway project service limit reported at 100 services |
| Needed platform action | Fix/omit empty variable injection and remediate the service allocation limit |
