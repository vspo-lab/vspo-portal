# VSPO Portal

[Spodule](https://www.vspo-schedule.com/schedule/all) lists VSPO streams and clips.
The [Bot Dashboard](service/bot-dashboard) manages Discord notifications.

## Local development

Review [mise.toml](mise.toml), then install the pinned Node.js 26 and pnpm 12
toolchain. Run these commands from the repository root.

```sh
mise trust
mise install
pnpm install --frozen-lockfile
pnpm build
```

Start either app with sample data. No API token, Discord login or additional
checkout is needed. In separate terminals, run the following commands.

```sh
ENV=local pnpm dev:vspo-schedule-web
```

Open [the schedule](http://localhost:4000/schedule/all).

```sh
DEV_MOCK_AUTH=true DISCORD_CLIENT_ID=demo DISCORD_BOT_CLIENT_ID=demo \
DISCORD_REDIRECT_URI=http://localhost:4321/auth/callback \
pnpm --filter bot-dashboard dev
```

Open [the dashboard](http://localhost:4321/dashboard). Restart the process to
reset local changes. Use mock authentication only in development.

## Checks

```sh
./scripts/post-edit-check.sh
pnpm test
```

Vite+ runs the workspace tasks. The post-edit script checks formatting, lint,
unused code and types. Run `pnpm exec vp check --fix` to apply local fixes and
review the diff. See [browser tests](docs/testing/e2e-testing.md) for Playwright.

## Deploy

Maintainers check and deploy with one command in a separate, clean checkout
with Cloudflare credentials and `jq`:

```sh
mise run deploy dev # current develop commit; needs DEV_SESSION_KV_ID
mise run deploy prd # current main commit, only if dev serves the same content; needs PRD_SESSION_KV_ID
```

CI can run the same command after checkout and `jdx/mise-action`, with
`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` and the matching KV ID set.

[Documentation](docs/README.md) · [Contributing](CONTRIBUTING.md) ·
[Developer Discord](https://discord.gg/Q7Hm8h3HAG)
