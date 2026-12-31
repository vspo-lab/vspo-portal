import { getCurrentUTCDate } from "@vspo-lab/dayjs";
import { onRequest } from "./middleware";
import { SESSION_COOKIE_NAME } from "./session-cookie";

const { rateLimitMock } = vi.hoisted(() => ({
  rateLimitMock: {
    limit: vi.fn<() => Promise<{ success: boolean }>>().mockResolvedValue({
      success: true,
    }),
  },
}));

vi.mock("astro:env/server", () => ({ DEV_MOCK_AUTH: false }));
vi.mock("cloudflare:workers", () => ({
  env: { RATE_LIMITER: rateLimitMock },
}));

type SessionMock = {
  get: ReturnType<typeof vi.fn>;
  set: ReturnType<typeof vi.fn>;
  destroy: ReturnType<typeof vi.fn>;
};

const USER = {
  id: "123456789012345678",
  username: "tester",
  displayName: "Test User",
  avatar: null,
} as const;

const cookieHeaderHas = (header: string | undefined, name: string): boolean =>
  (header ?? "").split(";").some((part) => part.trim().startsWith(`${name}=`));

const makeSession = (values: Record<string, unknown>): SessionMock => ({
  get: vi.fn(async (key: string) => values[key]),
  set: vi.fn(),
  destroy: vi.fn(),
});

const makeContext = ({
  pathname = "/",
  cookie,
  session,
  preferredLocale,
  headers,
}: {
  pathname?: string;
  cookie?: string;
  session?: SessionMock;
  preferredLocale?: string;
  headers?: Record<string, string>;
}) => {
  const locals: Record<string, unknown> = {};
  const url = new URL(pathname, "http://localhost");
  const request = new Request(url, {
    headers: { ...(cookie ? { cookie } : {}), ...headers },
  });
  const context = {
    request,
    url,
    locals,
    preferredLocale,
    cookies: { has: (name: string) => cookieHeaderHas(cookie, name) },
    session,
    redirect: (path: string) =>
      new Response(null, { status: 302, headers: { location: path } }),
  };
  return { context, locals };
};

describe("middleware auth", () => {
  it.each(["/", "/robots.txt"])(
    "does not read the session or set a cookie for an anonymous %s visitor",
    async (pathname) => {
      const session = makeSession({});
      const { context, locals } = makeContext({ pathname, session });

      const response = await onRequest(
        context as Parameters<typeof onRequest>[0],
        async () => new Response("ok"),
      );

      expect(response).toBeInstanceOf(Response);
      expect(response.headers.get("set-cookie")).toBeNull();
      expect(session.get).not.toHaveBeenCalled();
      expect(session.set).not.toHaveBeenCalled();
      expect(session.destroy).not.toHaveBeenCalled();
      expect(locals.locale).toBe("ja");
      expect(locals.user).toBeNull();
      expect(locals.accessToken).toBeNull();
    },
  );

  it("derives the locale from the preferred locale for an anonymous visitor", async () => {
    const { context, locals } = makeContext({ preferredLocale: "en" });

    await onRequest(
      context as Parameters<typeof onRequest>[0],
      async () => new Response("ok"),
    );

    expect(locals.locale).toBe("en");
  });

  it("redirects anonymous /dashboard visitors to /", async () => {
    const session = makeSession({});
    const { context } = makeContext({ pathname: "/dashboard", session });

    const response = await onRequest(
      context as Parameters<typeof onRequest>[0],
      async () => new Response("ok"),
    );

    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("/");
    expect(session.get).not.toHaveBeenCalled();
  });

  it("reads the session and populates locals for a signed-in visitor", async () => {
    const now = getCurrentUTCDate().getTime();
    const session = makeSession({
      user: USER,
      accessToken: "access-token",
      expiresAt: now + 60 * 60 * 1000,
      lastActivity: now,
      guildSummaries: [],
    });
    const { context, locals } = makeContext({
      pathname: "/",
      cookie: `${SESSION_COOKIE_NAME}=session-id`,
      session,
    });

    await onRequest(
      context as Parameters<typeof onRequest>[0],
      async () => new Response("ok"),
    );

    expect(session.get).toHaveBeenCalledWith("user");
    expect(locals.user).toEqual(USER);
    expect(locals.accessToken).toBe("access-token");
    expect(locals.locale).toBe("ja");
    // lastActivity was just written, so the 5-minute throttle avoids a rewrite.
    expect(session.set).not.toHaveBeenCalledWith(
      "lastActivity",
      expect.any(Number),
    );
  });

  it("rewrites lastActivity only after 5 minutes of inactivity", async () => {
    const now = getCurrentUTCDate().getTime();
    const stale = now - 6 * 60 * 1000;
    const session = makeSession({
      user: USER,
      accessToken: "access-token",
      expiresAt: now + 60 * 60 * 1000,
      lastActivity: stale,
      guildSummaries: [],
    });
    const { context } = makeContext({
      pathname: "/",
      cookie: `${SESSION_COOKIE_NAME}=session-id`,
      session,
    });

    await onRequest(
      context as Parameters<typeof onRequest>[0],
      async () => new Response("ok"),
    );

    expect(session.set).toHaveBeenCalledWith(
      "lastActivity",
      expect.any(Number),
    );
  });
});

describe("middleware rate limiting", () => {
  it("returns 429 with Retry-After and security headers when the limit is exceeded", async () => {
    rateLimitMock.limit.mockResolvedValueOnce({ success: false });
    const { context } = makeContext({
      pathname: "/",
      headers: { "cf-connecting-ip": "1.2.3.4" },
    });

    const response = await onRequest(
      context as Parameters<typeof onRequest>[0],
      async () => new Response("ok"),
    );

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("60");
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
  });

  it("does not rate limit a request without a client IP", async () => {
    const { context } = makeContext({ pathname: "/" });

    const response = await onRequest(
      context as Parameters<typeof onRequest>[0],
      async () => new Response("ok"),
    );

    expect(response.status).toBe(200);
    expect(rateLimitMock.limit).not.toHaveBeenCalled();
  });
});
