import { handleRoute, HttpError, jsonData } from "@/server/http";
import { runAgent } from "@/server/mock-store";

export const dynamic = "force-dynamic";

interface Ctx {
  params: Promise<{ caseId: string }>;
}

/** POST /api/cases/[caseId]/run-agent — jalankan investigasi + simpan draf versi berikutnya. */
export const POST = handleRoute(async (_request: Request, ctx: Ctx) => {
  const { caseId } = await ctx.params;
  try {
    const updated = runAgent(caseId);
    return jsonData(updated, { status: 200 });
  } catch (err) {
    if (err instanceof Error && err.message.includes("tidak ditemukan")) {
      throw new HttpError("case_not_found", err.message, 404);
    }
    throw err;
  }
});
