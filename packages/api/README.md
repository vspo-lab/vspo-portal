# @vspo-lab/api

The web app uses [VSPOApi](src/client.ts) with the
[public API types](src/gen/openapi.ts) committed here. Keep
[fixtures](src/mock) consistent with each response shape. Use the
[workspace quick start](../../README.md#local-development) to exercise the
client locally and run `pnpm --filter vspo-schedule-v2-web test:run` to
check its consumers.
