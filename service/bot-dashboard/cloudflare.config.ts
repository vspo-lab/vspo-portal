import { bindings, defineConfig } from "cf/config";

export default defineConfig(({ mode }) => {
  const production = mode === "prd";
  const stage = production ? "prd" : "dev";
  return {
    worker: {
      name: `${stage}-bot-dashboard`,
      compatibilityDate: "2026-12-17",
      compatibilityFlags: ["nodejs_compat"],
      workersDev: false,
      observability: { enabled: true },
      domains: [
        production
          ? "discord.vspo-schedule.com"
          : "dev-discord.vspo-schedule.com",
      ],
      env: {
        SESSION: bindings.kv({
          id: production
            ? process.env.PRD_SESSION_KV_ID
            : process.env.DEV_SESSION_KV_ID,
        }),
        APP_WORKER: bindings.worker({
          worker: `${stage}-vspo-portal-app`,
          exportName: "ApplicationService",
        }),
        RATE_LIMITER: bindings.rateLimit({
          namespace: production ? "1002" : "1102",
          simple: { limit: 120, period: 60 },
        }),
      },
    },
  };
});
