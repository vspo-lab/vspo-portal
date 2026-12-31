import { expect, test } from "./fixtures";

test.describe("HTTP レベルの振る舞い", () => {
  test("/ は /schedule/all へ恒久リダイレクトする", async ({ request }) => {
    const response = await request.get("/", { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers().location).toMatch(/\/schedule\/all$/);
  });

  test("旧 URL は新 URL へリダイレクトする", async ({ request }) => {
    const notifications = await request.get("/notifications/1", {
      maxRedirects: 0,
    });
    expect(notifications.status()).toBe(308);
    expect(notifications.headers().location).toMatch(/\/site-news\/1$/);

    const legacyDefault = await request.get("/default/schedule/all", {
      maxRedirects: 0,
    });
    expect(legacyDefault.status()).toBe(308);
    expect(legacyDefault.headers().location).toMatch(/\/schedule\/all$/);
  });

  test("robots.txt と sitemap.xml が配信される", async ({ request }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.ok()).toBeTruthy();
    expect(await robots.text()).toContain("Content-Signal");

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBeTruthy();
    expect(sitemap.headers()["content-type"]).toContain("xml");
    expect(await sitemap.text()).toContain("/schedule/all");
  });

  test("セキュリティヘッダーが付与される", async ({ request }) => {
    const response = await request.get("/schedule/all");
    expect(response.ok()).toBeTruthy();
    const headers = response.headers();
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  });

  test("ロケール付き URL は対応する言語でレンダリングされる", async ({
    request,
  }) => {
    const en = await request.get("/en/schedule/all");
    expect(en.ok()).toBeTruthy();
    expect(await en.text()).toContain('lang="en"');

    const ko = await request.get("/ko/schedule/all");
    expect(ko.ok()).toBeTruthy();
    expect(await ko.text()).toContain('lang="ko"');
  });

  test("Accept: text/markdown には Markdown を返す", async ({ request }) => {
    const headers = { accept: "text/markdown" };
    for (const path of ["/about", "/en/schedule/all", "/clips"]) {
      const response = await request.get(path, { headers });
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("text/markdown");
      expect(response.headers().vary?.toLowerCase()).toContain("accept");
      expect(await response.text()).toMatch(/^# /);
    }
    const missing = await request.get("/definitely-missing", { headers });
    expect(missing.status()).toBe(404);
  });

  test("MCP でスケジュールと切り抜きを読める", async ({ request }) => {
    const call = (method: string, params: object) =>
      request.post("/mcp", {
        headers: {
          accept: "application/json, text/event-stream",
          "mcp-protocol-version": "2025-06-18",
        },
        data: { jsonrpc: "2.0", id: 1, method, params },
      });

    const list = await call("tools/list", {});
    expect(list.ok()).toBeTruthy();
    expect(await list.text()).toContain("get_schedule");

    for (const params of [
      { name: "get_schedule", arguments: { status: "live" } },
      { name: "get_clips", arguments: { platform: "youtube" } },
    ]) {
      const result = await (await call("tools/call", params)).text();
      expect(result).toContain('"structuredContent":{"items":[');
      expect(result).not.toContain('"isError":true');
    }
  });

  test("未知のパスは 404 を返す", async ({ request }) => {
    const response = await request.get("/definitely-missing");
    expect(response.status()).toBe(404);
  });

  for (const locale of ["en", "cn", "tw", "ko"]) {
    test(`/${locale} は配信一覧へ転送する`, async ({ request }) => {
      const response = await request.get(`/${locale}`, { maxRedirects: 0 });
      expect(response.status()).toBe(308);
      expect(response.headers().location).toBe(`/${locale}/schedule/all`);
    });
  }

  test("無効な配信ステータスは 404 を返す", async ({ request }) => {
    const response = await request.get("/schedule/invalid-status");
    expect(response.status()).toBe(404);
  });

  test("存在しないお知らせ id は 404 を返す", async ({ request }) => {
    const response = await request.get("/site-news/does-not-exist");
    expect(response.status()).toBe(404);
  });
});

test.describe("server-rendered content", () => {
  for (const [path, heading] of [
    ["/terms", "利用規約"],
    ["/cn/terms", "使用条款"],
    ["/ko/privacy-policy", "개인정보"],
    ["/about", "すぽじゅーる"],
  ] as const) {
    test(`${path} has its content in the HTML`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      const body = (await response.text())
        .split("<main")[1]
        ?.split("</main>")[0];
      expect(body).toContain(heading);
    });
  }
});
