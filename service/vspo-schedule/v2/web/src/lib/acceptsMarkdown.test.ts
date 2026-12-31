import { describe, expect, it } from "vite-plus/test";
import { acceptsMarkdown } from "./acceptsMarkdown";

describe("acceptsMarkdown", () => {
  it.each([
    [null, false],
    ["*/*", false],
    ["text/html,application/xhtml+xml,*/*;q=0.8", false],
    ["text/markdown", true],
    ["Text/Markdown; q=0.5, text/html", true],
    ["text/markdown;q=0, text/html", false],
    ["text/markdown;q=0.0", false],
  ])("%j -> %j", (accept, expected) => {
    expect(acceptsMarkdown(accept)).toBe(expected);
  });
});
