"use client";

import { useSearchParams } from "next/navigation";
import { startTransition, useOptimistic } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";

/**
 * Bind one control of a clip page to its URL query parameter.
 *
 * @precondition `value` is what the server rendered for the current URL.
 * @postcondition Selecting shows the new value at once, then follows the URL, so
 *   the browser's back button restores it. Any change except `page` returns to
 *   the first page.
 * @idempotent true - selecting the current value leads to the same URL.
 */
export const useClipQueryParam = (
  name: "period" | "orderKey" | "page",
  value: string,
) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [selected, setSelected] = useOptimistic(value);

  const select = (next: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (name !== "page") params.delete("page");
    params.set(name, next);
    startTransition(() => {
      setSelected(next);
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  return [selected, select] as const;
};
