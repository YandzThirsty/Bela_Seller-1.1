import { handleRoute, jsonData, readJson, requireString } from "@/server/http";
import { reviseDraft } from "@/server/mock-store";

export const dynamic = "force-dynamic";

interface Ctx {
  params: Promise<{ draftId: string }>;
}

interface ReviseBody {
  content?: unknown;
  title?: unknown;
}

/**
 * POST /api/drafts/[draftId] — simpan revisi manual.
 * Membuat draf versi baru (v+1) dan membatalkan approval versi lama.
 * Mengembalikan CaseRecord terbaru (sesuai api-client.saveDraftRevision).
 */
export const POST = handleRoute(async (request: Request, ctx: Ctx) => {
  const { draftId } = await ctx.params;
  const body = await readJson<ReviseBody>(request);
  const content = requireString(body.content, "content", { min: 1 });
  const title = typeof body.title === "string" ? body.title : undefined;
  const updated = reviseDraft(draftId, { content, title });
  return jsonData(updated);
});

/** Beberapa klien memakai PUT untuk revisi yang sama. */
export const PUT = POST;
