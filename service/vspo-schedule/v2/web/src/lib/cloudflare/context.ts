import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { AppError, wrap } from "@vspo-lab/error";
import type { PublicReadService } from "../../features/shared/types/api";

export async function getAppWorker(): Promise<PublicReadService | undefined> {
  const context = await wrap(
    getCloudflareContext({ async: true }),
    (cause) =>
      new AppError({
        message: "Cloudflare context unavailable",
        code: "INTERNAL_SERVER_ERROR",
        cause,
      }),
  );
  return context.val?.env.APP_WORKER as unknown as
    | PublicReadService
    | undefined;
}
