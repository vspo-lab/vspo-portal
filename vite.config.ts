import { defineConfig } from "vite-plus";

const generatedAndBuildOutput = [
  "**/node_modules/**",
  "**/.nx/**",
  "**/.wrangler/**",
  "**/.cloudflare/**",
  "**/storybook-static/**",
  "**/public/**",
  "**/dist/**",
  "**/test-results/**",
  "**/playwright-report/**",
  "**/build/**",
  "**/tools/**",
  "**/*.config.js",
  "**/.next/**",
  "**/.git/**",
  "**/.vscode/**",
  "**/gen/**",
  "**/.open-next/**",
  "**/.mastra/**",
  "service/vspo-schedule/v2/web/**/*.d.ts",
  "**/.pnpm-store/**",
  "**/coverage/**",
  "service/vspo-schedule/v2/web/src/features/multiview/**",
  "**/.astro/**",
];

export default defineConfig({
  fmt: {
    printWidth: 80,
    sortPackageJson: false,
    ignorePatterns: [
      ...generatedAndBuildOutput,
      "**/*.md",
      "**/*.mdx",
      "**/*.yml",
      "**/*.yaml",
      "**/*.toml",
      "**/*.css",
      "**/*.astro",
      "**/*.html",
      "**/*.svg",
      "**/*.xml",
      "**/tsconfig.json",
    ],
  },
  lint: {
    ignorePatterns: generatedAndBuildOutput,
    plugins: ["typescript", "react", "vitest"],
    rules: {
      "vite-plus/prefer-vite-plus-imports": "error",
      "vite-plus/vitest-matcher-types": "error",
      "no-param-reassign": "error",
      "typescript/prefer-as-const": "error",
      "default-param-last": "error",
      "typescript/prefer-enum-initializers": "error",
      "react/self-closing-comp": "error",
      "one-var": ["error", "never"],
      "unicorn/prefer-number-properties": "error",
      "typescript/no-inferrable-types": "error",
      "no-else-return": "error",
    },
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    // Type-aware linting is retained, but compiler diagnostics stay in the
    // package typecheck commands because the workspace tsconfigs intentionally
    // exclude tests, stories, and generated API types.
    options: { typeAware: true, typeCheck: false },
  },
});
