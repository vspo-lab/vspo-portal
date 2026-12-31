import { StandaloneStatusPage } from "@/features/shared/components/StandaloneStatusPage";

/** Prerendered 404 for unknown URLs, so scanning them never renders a page. */
export default function NotFound() {
  return (
    <StandaloneStatusPage
      title="ページが見つかりません"
      description={
        <>
          URL をご確認いただくか、トップへお戻りください。
          <br />
          <span lang="en">Page not found.</span>
        </>
      }
    />
  );
}
