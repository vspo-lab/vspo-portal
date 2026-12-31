"use client";

import { StandaloneStatusPage } from "@/features/shared/components/StandaloneStatusPage";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <StandaloneStatusPage
      title="エラーが発生しました"
      description={<span lang="en">Something went wrong.</span>}
      action={
        <button type="button" onClick={reset}>
          再試行
        </button>
      }
    />
  );
}
