"use client";

import { useEffect } from "react";

const STATUSES = ["live", "upcoming", "archive", "all"];

const tools = (signal: AbortSignal) => [
  {
    name: "get_schedule",
    description: "Fetch the VSPO! streaming schedule as Markdown.",
    inputSchema: {
      type: "object",
      properties: { status: { type: "string", enum: STATUSES } },
    },
    outputSchema: { type: "string" },
    annotations: { readOnlyHint: true },
    execute: async (input?: { status?: string }): Promise<string> => {
      const status = STATUSES.find((value) => value === input?.status) ?? "all";
      const response = await fetch(`/schedule/${status}`, {
        headers: { Accept: "text/markdown" },
        signal,
      });
      return response.ok
        ? response.text()
        : `The schedule is unavailable (HTTP ${response.status}).`;
    },
  },
  {
    name: "open_page",
    description: "Open a page of this site, such as /clips or /multiview.",
    inputSchema: {
      type: "object",
      properties: { path: { type: "string", pattern: "^/(?!/)" } },
      required: ["path"],
    },
    outputSchema: { type: "string" },
    annotations: { readOnlyHint: true },
    execute: async (input?: { path?: string }): Promise<string> => {
      const url = new URL(input?.path ?? "/", window.location.origin);
      if (url.origin !== window.location.origin) {
        return "Only pages of this site can be opened.";
      }
      window.location.assign(url);
      return `Opening ${url.pathname}`;
    },
  },
];

type Tool = ReturnType<typeof tools>[number];
type RegisterTool = (tool: object, options: { signal: AbortSignal }) => unknown;
type WebMcpWindow = Window & {
  toolManager?: { registerTool?: RegisterTool };
  document: Document & { modelContext?: { registerTool?: RegisterTool } };
};

/** The current specification nests the text and schemas of a tool. */
const toSpecTool = ({ name, annotations, execute, ...properties }: Tool) => ({
  name,
  annotations,
  execute,
  naturalLanguageProperties: properties,
});

/**
 * Register this site's WebMCP tools while the page is open.
 * @postcondition Does nothing in browsers without WebMCP.
 */
export const WebMcpRegistrar = () => {
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const page = window as WebMcpWindow;
    const { toolManager } = page;
    const { modelContext } = page.document;
    for (const tool of tools(signal)) {
      if (toolManager?.registerTool) {
        void toolManager.registerTool(toSpecTool(tool), { signal });
      } else {
        void modelContext?.registerTool?.(tool, { signal });
      }
    }
    return () => controller.abort();
  }, []);

  return null;
};
