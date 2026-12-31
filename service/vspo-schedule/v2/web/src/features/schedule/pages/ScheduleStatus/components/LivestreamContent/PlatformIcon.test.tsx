import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { PlatformIcon } from "./PlatformIcon";

vi.mock("next/image", () => ({
  default: (props: { alt: string; src: string }) => (
    <img alt={props.alt} src={props.src} />
  ),
}));

describe("PlatformIcon", () => {
  it.each([
    {
      platform: "youtube" as const,
      expected: { alt: "Youtube Icon" },
    },
    {
      platform: "twitcasting" as const,
      expected: { alt: "Twitcasting" },
    },
    {
      platform: "niconico" as const,
      expected: { alt: "niconico" },
    },
  ])("renders image for $platform", ({ platform, expected }) => {
    render(<PlatformIcon platform={platform} />);
    expect(screen.getByAltText(expected.alt)).toBeInTheDocument();
  });

  it("renders an inline svg for twitch", () => {
    const { container } = render(<PlatformIcon platform="twitch" />);
    expect(container.querySelector("svg path")).toBeInTheDocument();
  });

  it("renders empty fragment for unknown platform", () => {
    const { container } = render(<PlatformIcon platform="unknown" />);
    expect(container.innerHTML).toBe("");
  });
});
