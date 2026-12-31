import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vite-plus/test";

const publicDir = fileURLToPath(new URL("../../public", import.meta.url));

const read = (relative: string): string =>
  readFileSync(`${publicDir}/${relative}`, "utf8");

const sha256 = (text: string): string =>
  createHash("sha256").update(text).digest("hex");

describe("agent catalog static files", () => {
  it("SKILL.md digest matches index.json", () => {
    const skill = read(".well-known/agent-skills/vspo-schedule/SKILL.md");
    const index = JSON.parse(read(".well-known/agent-skills/index.json"));
    const entry = index.skills[0];

    expect(entry.type).toBe("skill-md");
    expect(entry.digest).toBe(`sha256:${sha256(skill)}`);
  });

  it("all JSON documents are valid", () => {
    for (const relative of [
      ".well-known/api-catalog",
      ".well-known/ai-catalog.json",
      ".well-known/agent-skills/index.json",
      "mcp/server-card",
    ]) {
      expect(() => JSON.parse(read(relative))).not.toThrow();
    }
  });

  it("server card has the required fields", () => {
    const card = JSON.parse(read("mcp/server-card"));

    expect(card.$schema).toBe(
      "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
    );
    expect(card.name).toBe("com.vspo-schedule/schedule");
    expect(typeof card.version).toBe("string");
    expect(typeof card.title).toBe("string");
    expect(typeof card.description).toBe("string");
    expect(card.description.length).toBeLessThanOrEqual(100);
    expect(card.remotes).toEqual([
      { type: "streamable-http", url: "https://www.vspo-schedule.com/mcp" },
    ]);
  });
});
