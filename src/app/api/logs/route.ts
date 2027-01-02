import { handleRoute, jsonList } from "@/server/http";
import { listLogs } from "@/server/mock-store";

export const dynamic = "force-dynamic";

/** GET /api/logs — seluruh audit log (agen + manusia + sistem), terbaru lebih dulu. */
export const GET = handleRoute(async () => {
  return jsonList(listLogs());
});
