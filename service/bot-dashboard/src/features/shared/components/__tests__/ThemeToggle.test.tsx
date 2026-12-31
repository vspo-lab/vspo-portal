// @vitest-environment happy-dom

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vite-plus/test";
import { $theme } from "../../stores/theme";
import { ThemeToggle } from "../ThemeToggle";

describe("ThemeToggle", () => {
  beforeEach(() => {
    $theme.set("light");
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("renders a button with aria-label", () => {
    render(<ThemeToggle label="Toggle theme" />);
    expect(
      screen.getByRole("button", { name: "Toggle theme" }),
    ).toBeInTheDocument();
  });

  it("renders both icons and lets the dark class pick one", () => {
    render(<ThemeToggle label="Toggle theme" />);
    const button = screen.getByRole("button");
    expect(button.querySelector("[data-icon='moon']")).toHaveClass(
      "dark:hidden",
    );
    expect(button.querySelector("[data-icon='sun']")).toHaveClass(
      "hidden",
      "dark:block",
    );
  });

  it("keeps the dark class applied before hydration", () => {
    document.documentElement.classList.add("dark");
    render(<ThemeToggle label="Toggle theme" />);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("toggles theme on click", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle label="Toggle theme" />);

    await user.click(screen.getByRole("button"));
    expect($theme.get()).toBe("dark");

    await user.click(screen.getByRole("button"));
    expect($theme.get()).toBe("light");
  });

  it("syncs document class on toggle", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle label="Toggle theme" />);

    await user.click(screen.getByRole("button"));
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    await user.click(screen.getByRole("button"));
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});
