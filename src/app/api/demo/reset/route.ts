import { handleRoute, jsonOk } from "@/server/http";
import { resetStore } from "@/server/mock-store";

export const dynamic = "force-dynamic";

/** POST /api/demo/reset — kembalikan store server ke seed awal. */
export const POST = handleRoute(async () => {
  const fresh = resetStore();
  return jsonOk({
    success: true,
    message: "Demo data telah direset ke kondisi awal.",
    casesCount: fresh.cases.length,
    logsCount: fresh.logs.length,
    submissionsCount: fresh.submissions.length,
    seededAt: fresh.seededAt,
  });
});
