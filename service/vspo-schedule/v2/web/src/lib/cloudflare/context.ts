import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { PublicReadService } from "../../features/shared/types/api";

export async function getAppWorker(): Promise<PublicReadService | undefined> {
  const { env } = await getCloudflareContext({ async: true });
  return env.APP_WORKER as unknown as PublicReadService | undefined;
}
