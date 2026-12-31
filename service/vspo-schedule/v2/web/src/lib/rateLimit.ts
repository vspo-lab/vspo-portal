/**
 * Rate-limit a request by its connecting IP. OpenNext serves the `/api` and
 * `/mcp` routes without Workers Cache, and the shared page entrypoint only runs
 * on a cache miss, so both are the only uncached work worth gating per client.
 * @precondition Called only for requests OpenNext would serve without Workers
 *   Cache.
 * @postcondition Returns null (allow) when the request has no `cf-connecting-ip`
 *   or `x-client-ip` (for example local development), or when the limit is not
 *   reached; otherwise a 429 that caches must not store, with `Retry-After: 60`.
 * @idempotent No - consumes one unit of the caller's allowance on each allow.
 */
export const rateLimit = async (
  request: Request,
  rateLimiter: RateLimit,
): Promise<Response | null> => {
  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-client-ip");
  if (!ip) return null;
  const { success } = await rateLimiter.limit({ key: ip });
  if (success) return null;
  return new Response(null, {
    status: 429,
    headers: {
      "Retry-After": "60",
      "Cache-Control": "no-store",
    },
  });
};
