import { handleRoute, HttpError, jsonData, readJson } from "@/server/http";
import { submitDispute } from "@/server/mock-store";

export const dynamic = "force-dynamic";

interface SubmitBody {
  draft_id?: unknown;
  draftId?: unknown;
  draft_version?: unknown;
  draftVersion?: unknown;
}

/**
 * POST /api/disputes/submit — approval gate server-side.
 * Menerima snake_case (draft_id, draft_version) sesuai api-client/kontrak PRD,
 * sekaligus camelCase untuk kenyamanan.
 *
 * Menolak 409: draft_outdated / approval_required / already_submitted /
 * evidence_incomplete.
 */
export const POST = handleRoute(async (request: Request) => {
  const body = await readJson<SubmitBody>(request);
  const draftId =
    typeof body.draft_id === "string"
      ? body.draft_id
      : typeof body.draftId === "string"
        ? body.draftId
        : null;
  const versionRaw = body.draft_version ?? body.draftVersion;
  const draftVersion =
    typeof versionRaw === "number"
      ? versionRaw
      : typeof versionRaw === "string" && /^\d+$/.test(versionRaw)
        ? Number(versionRaw)
        : null;

  if (!draftId || draftVersion === null) {
    throw new HttpError(
      "validation_error",
      "draft_id dan draft_version wajib diisi.",
      400,
    );
  }

  const submission = submitDispute(draftId, draftVersion);
  return jsonData(submission, { status: 201 });
});
