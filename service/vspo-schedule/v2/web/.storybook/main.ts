import type { StorybookConfig } from "@storybook/nextjs-vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  staticDirs: ["../public"],
  framework: {
    name: "@storybook/nextjs-vite",
    options: {},
  },
  addons: [],
  typescript: {
    reactDocgen: false,
  },
  refs: {
    "bot-dashboard": {
      title: "Bot Dashboard",
      url: process.env.STORYBOOK_BOT_DASHBOARD_URL || "http://localhost:6007",
    },
  },
};

export default config;
