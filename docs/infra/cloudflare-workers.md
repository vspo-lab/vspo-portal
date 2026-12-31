# Cloudflare build checks

Run the [workspace setup](../../README.md#local-development) first.
Check each target separately. These commands build or preview artifacts locally.

## Web

From [the web directory](../../service/vspo-schedule/v2/web), build with OpenNext.
The default configuration targets development. Inspect the output in
`.open-next` before building the production variant.

```sh
pnpm cf:build
pnpm cf:build --env prd
```

## Bot Dashboard

From [the dashboard directory](../../service/bot-dashboard), check the Astro
build and both Cloudflare modes without deploying.

```sh
pnpm build
pnpm exec cf deploy --dry-run --mode dev
pnpm exec cf deploy --dry-run --mode prd
```

Compare the routes, bindings and compatibility settings with the intended
environment. Keep runtime secrets out of browser bundles and build logs.
