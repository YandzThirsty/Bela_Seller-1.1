import { handleRoute, jsonData, readJson } from "@/server/http";
import { approveDraft } from "@/server/mock-store";

export const dynamic = "force-dynamic";

interface Ctx {
  params: Promise<{ draftId: string }>;
}

interface RejectBody {
  draft_version?: unknown;
  version?: unknown;
  note?: unknown;
}

/** POST /api/drafts/[draftId]/reject — aksi Tolak (approval REJECTED + kasus ditahan). */
export const POST = handleRoute(async (request: Request, ctx: Ctx) => {
  const { draftId } = await ctx.params;
  const body = await readJson<RejectBody>(request).catch(() => ({}) as RejectBody);
  const versionRaw = body.draft_version ?? body.version;
  const version = typeof versionRaw === "number" ? versionRaw : undefined;
  const note = typeof body.note === "string" ? body.note : undefined;
  const approval = approveDraft(draftId, "REJECTED", { version, note });
  return jsonData(approval, { status: 201 });
});
