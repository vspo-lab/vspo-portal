import { atom } from "nanostores";

export type Theme = "light" | "dark";

/** Global theme state shared across all islands */
export const $theme = atom<Theme>("light");

/**
 * Initialize theme from localStorage.
 * Call once on app startup (e.g., in a React island's useEffect).
 * The is:inline script in Base.astro handles FOUC prevention separately.
 */
export const initTheme = (): void => {
  const stored = localStorage.getItem("theme");
  if (stored === "dark" || stored === "light") {
    $theme.set(stored);
  } else if (document.documentElement.classList.contains("dark")) {
    // Honor the theme applied by Base.astro's is:inline script
    // (which checks prefers-color-scheme) to prevent hydration flash
    $theme.set("dark");
  }
};

/** Toggle between light and dark, persisting to localStorage and updating the page */
export const toggleTheme = (): void => {
  const next: Theme = $theme.get() === "dark" ? "light" : "dark";
  $theme.set(next);
  localStorage.setItem("theme", next);
  document.documentElement.classList.toggle("dark", next === "dark");
};
