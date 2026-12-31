import { describe, expect, it, vi } from "vite-plus/test";
import { rateLimit } from "./rateLimit";

const url = "https://example.com/api/foo";
const limit = vi.fn(async (_options: { key: string }) => ({ success: true }));
const rateLimiter = { limit };

describe("rateLimit", () => {
  it("does not limit when the request has no client IP", async () => {
    limit.mockResolvedValue({ success: false });

    expect(await rateLimit(new Request(url), rateLimiter)).toBeNull();
    expect(limit).not.toHaveBeenCalled();
  });

  it("allows within the limit, keyed by the connecting IP", async () => {
    limit.mockResolvedValue({ success: true });

    const response = await rateLimit(
      new Request(url, { headers: { "cf-connecting-ip": "1.2.3.4" } }),
      rateLimiter,
    );

    expect(response).toBeNull();
    expect(limit).toHaveBeenCalledWith({ key: "1.2.3.4" });
  });

  it("returns a no-store 429 with Retry-After when exceeded", async () => {
    limit.mockResolvedValue({ success: false });

    const response = await rateLimit(
      new Request(url, { headers: { "cf-connecting-ip": "1.2.3.4" } }),
      rateLimiter,
    );

    expect(response?.status).toBe(429);
    expect(response?.headers.get("Retry-After")).toBe("60");
    expect(response?.headers.get("Cache-Control")).toBe("no-store");
  });

  it("falls back to x-client-ip when cf-connecting-ip is absent", async () => {
    limit.mockResolvedValue({ success: true });

    await rateLimit(
      new Request(url, { headers: { "x-client-ip": "5.6.7.8" } }),
      rateLimiter,
    );

    expect(limit).toHaveBeenCalledWith({ key: "5.6.7.8" });
  });

  it("prefers cf-connecting-ip over x-client-ip", async () => {
    limit.mockResolvedValue({ success: true });

    await rateLimit(
      new Request(url, {
        headers: {
          "cf-connecting-ip": "1.2.3.4",
          "x-client-ip": "9.9.9.9",
        },
      }),
      rateLimiter,
    );

    expect(limit).toHaveBeenCalledWith({ key: "1.2.3.4" });
  });
});
