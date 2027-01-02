import { handleRoute, jsonData, readJson } from "@/server/http";
import { approveDraft } from "@/server/mock-store";
import type { ApprovalDecision } from "@/lib/types";

export const dynamic = "force-dynamic";

interface Ctx {
  params: Promise<{ draftId: string }>;
}

interface ApproveBody {
  decision?: unknown;
  draft_version?: unknown;
  version?: unknown;
  note?: unknown;
  reviewerNote?: unknown;
}

/** POST /api/drafts/[draftId]/approve — catat APPROVED/ADJUSTED/REJECTED terikat versi. */
export const POST = handleRoute(async (request: Request, ctx: Ctx) => {
  const { draftId } = await ctx.params;
  const body = await readJson<ApproveBody>(request).catch(() => ({}) as ApproveBody);

  const decision: ApprovalDecision =
    body.decision === "ADJUSTED" || body.decision === "REJECTED"
      ? body.decision
      : "APPROVED";
  const versionRaw = body.draft_version ?? body.version;
  const version = typeof versionRaw === "number" ? versionRaw : undefined;
  const note =
    typeof body.note === "string"
      ? body.note
      : typeof body.reviewerNote === "string"
        ? body.reviewerNote
        : undefined;

  const approval = approveDraft(draftId, decision, { version, note });
  return jsonData(approval, { status: 201 });
});
