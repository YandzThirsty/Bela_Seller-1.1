import { handleRoute, HttpError, jsonData, readJson } from "@/server/http";
import { getCase, updateCaseStatus } from "@/server/mock-store";
import type { CaseStatusCode } from "@/lib/types";

export const dynamic = "force-dynamic";

interface Ctx {
  params: Promise<{ caseId: string }>;
}

/** GET /api/cases/[caseId] — detail kasus lengkap (order, shipment, chat, bukti, draf, log). */
export const GET = handleRoute(async (_request: Request, ctx: Ctx) => {
  const { caseId } = await ctx.params;
  const c = getCase(caseId);
  if (!c) throw new HttpError("case_not_found", `Kasus ${caseId} tidak ditemukan.`, 404);
  return jsonData(c);
});

interface PatchBody {
  status?: unknown;
}

/** PATCH /api/cases/[caseId] — pembaruan status manual (mis. RETURN_ACCEPTED). */
export const PATCH = handleRoute(async (request: Request, ctx: Ctx) => {
  const { caseId } = await ctx.params;
  const body = await readJson<PatchBody>(request);
  if (typeof body.status !== "string") {
    throw new HttpError("validation_error", "Field status wajib diisi.", 400);
  }
  const updated = updateCaseStatus(caseId, body.status as CaseStatusCode);
  return jsonData(updated);
});
