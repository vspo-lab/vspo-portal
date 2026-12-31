import { env } from "cloudflare:workers";
import type { APIRoute } from "astro";
import { VspoChannelApiRepository } from "~/features/channel/repository/vspo-channel-api";
import { VspoGuildApiRepository } from "~/features/guild/repository/vspo-guild-api";

/**
 * GET /api/guilds/:guildId/channels
 * Returns all text channels in the Discord guild for the add-channel modal.
 * @precondition User must be authenticated and admin of the specified guild (verified in real-time)
 * @postcondition Returns JSON array of { id, name } pairs
 * @idempotent true
 */
export const GET: APIRoute = async ({ params, locals }) => {
  if (!locals.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = locals.user.id;
  const { guildId } = params;
  if (!guildId || !/^\d{17,20}$/.test(guildId)) {
    return Response.json({ error: "Invalid guildId" }, { status: 400 });
  }

  // The session cache can be up to 24 hours stale, so re-verify admin status
  // in real-time (bot token) in parallel with fetching the channels.
  const [channelsResult, adminResult] = await Promise.all([
    VspoChannelApiRepository.listGuildChannels(env.APP_WORKER, guildId),
    VspoGuildApiRepository.checkUserGuildAdmin(env.APP_WORKER, userId, [
      guildId,
    ]),
  ]);

  if (adminResult.err || !adminResult.val[guildId]) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  if (channelsResult.err) {
    return Response.json(
      { error: "Failed to fetch channels" },
      { status: 500 },
    );
  }

  return Response.json(channelsResult.val);
};
