import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import {
  clipItemSchema,
  getClipsItems,
  getScheduleItems,
  scheduleItemSchema,
} from "@/features/agent/api/agentData";
import { getPeriodStartDate } from "@/features/clips/utils/params";
import { routing } from "@/i18n/routing";

const getScheduleInputSchema = z.object({
  status: z.enum(["live", "upcoming", "archive", "all"]).default("all"),
  date: z.iso.date().optional(),
  platform: z.string().optional(),
  language: z.enum(routing.locales).optional(),
  limit: z.number().int().min(1).max(50).default(20),
});

const getClipsInputSchema = z.object({
  platform: z.enum(["youtube", "twitch"]),
  type: z.enum(["clip", "short"]).default("clip"),
  period: z.enum(["day", "week", "month", "year"]).default("week"),
  sort: z.enum(["views", "newest"]).default("views"),
  limit: z.number().int().min(1).max(50).default(20),
});

const getScheduleOutputSchema = z.object({
  items: z.array(scheduleItemSchema),
});
const getClipsOutputSchema = z.object({ items: z.array(clipItemSchema) });

const handler = createMcpHandler(
  () => {
    const server = new McpServer({
      name: "com.vspo-schedule/schedule",
      version: "0.1.0",
    });

    server.registerTool(
      "get_schedule",
      {
        title: "Get schedule",
        description:
          "Fetch the VSPO! streaming schedule (live, upcoming, archive, or all).",
        inputSchema: getScheduleInputSchema,
        outputSchema: getScheduleOutputSchema,
        annotations: { readOnlyHint: true },
      },
      async ({ status, date, platform, language, limit }) => {
        const result = await getScheduleItems({
          status,
          date,
          platform,
          language,
          limit,
        });
        if (result.err) {
          return {
            isError: true,
            content: [{ type: "text" as const, text: result.err.message }],
          };
        }
        return { structuredContent: { items: result.val.items } };
      },
    );

    server.registerTool(
      "get_clips",
      {
        title: "Get clips",
        description:
          "Fetch popular video clips or shorts by platform and period.",
        inputSchema: getClipsInputSchema,
        outputSchema: getClipsOutputSchema,
        annotations: { readOnlyHint: true },
      },
      async ({ platform, type, period, sort, limit }) => {
        const result = await getClipsItems({
          platform,
          type,
          order: "desc",
          orderKey: sort === "views" ? "viewCount" : "publishedAt",
          afterPublishedAtDate: getPeriodStartDate(period),
          page: 0,
          limit,
        });
        if (result.err) {
          return {
            isError: true,
            content: [{ type: "text" as const, text: result.err.message }],
          };
        }
        return { structuredContent: { items: result.val.items } };
      },
    );

    return server;
  },
  { responseMode: "json" },
);

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "*",
};

const serve = async (request: Request): Promise<Response> => {
  const response = await handler.fetch(request);
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(CORS_HEADERS)) {
    headers.set(key, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
};

export const GET = serve;
export const POST = serve;
export const DELETE = serve;

export function OPTIONS(): Response {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}
