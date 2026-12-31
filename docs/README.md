# Portal documentation

- [Run both apps locally](../README.md#local-development)
- [Domain model and use cases](domain/README.md)
- [Web architecture](web-frontend/architecture.md) and [data fetching](web-frontend/data-fetching.md)
- [Design principles](design/design-principles.md) and [accessibility](design/accessibility.md)
- [Testing](testing/README.md) and [browser tests](testing/e2e-testing.md)
- [Dependency policy](security/dependency-policy.md) and [review workflow](infra/ci-cd.md)
- [Cloudflare build checks](infra/cloudflare-workers.md)

## Dashboard

[Astro](../service/bot-dashboard/astro.config.ts) renders pages on the server.
[Middleware](../service/bot-dashboard/src/middleware.ts) handles locale, sessions
and authentication. Keep authorization checks on the server, including for
[form actions](../service/bot-dashboard/src/actions/index.ts). Use React islands
for interactive controls. Test both Japanese and English pages.

## Workspace packages

- [API client and fixtures](../packages/api/README.md)
- [Dates and time zones](../packages/dayjs/README.md)
- [Result and application errors](../packages/errors/README.md)

The [Web](../service/vspo-schedule/v2/web/src/features/shared/types/api.d.ts)
and [Dashboard](../service/bot-dashboard/src/types/api.d.ts) service contracts
are checked in. Keep their imports resolvable in a fresh checkout.
