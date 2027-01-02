import type { CaseRecord, CaseViewStatus } from "@/lib/types";

/**
 * Status tampilan kartu kasus diturunkan dari status kasus + draf + approval.
 * Status dasar di DB hanya OPEN/AWAITING_APPROVAL/...; label seperti
 * "Draft Ready"/"Approved"/"Submitted" adalah proyeksi UI.
 */
export function deriveViewStatus(c: CaseRecord): CaseViewStatus {
  if (c.status === "DISPUTE_SUBMITTED") return "SUBMITTED";
  if (c.status === "REJECTED_BY_SELLER") return "REJECTED";
  if (c.status === "RETURN_ACCEPTED") return "RETURN_ACCEPTED";

  if (c.draft) {
    const approval = latestApprovalOfCurrentDraft(c);
    if (
      approval?.decision === "APPROVED" ||
      approval?.decision === "ADJUSTED"
    ) {
      return "APPROVED";
    }
    if (
      c.draft.recommendedAction === "REQUEST_MORE_EVIDENCE" ||
      c.status === "EVIDENCE_REQUESTED"
    ) {
      return "AWAITING_EVIDENCE";
    }
    return "DRAFT_READY";
  }

  if (c.status === "EVIDENCE_REQUESTED") return "AWAITING_EVIDENCE";
  return "OPEN";
}

export function latestApprovalOfCurrentDraft(c: CaseRecord) {
  if (!c.draft) return undefined;
  return c.approvals
    .filter(
      (a) => a.draftId === c.draft?.id && a.draftVersion === c.draft?.version,
    )
    .at(-1);
}

/** Draf versi ini punya persetujuan aktif (APPROVED/ADJUSTED). */
export function hasActiveApproval(c: CaseRecord): boolean {
  const a = latestApprovalOfCurrentDraft(c);
  return a?.decision === "APPROVED" || a?.decision === "ADJUSTED";
}

/** Draf menunggu keputusan manusia (ada draf, belum disetujui, belum kirim). */
export function isDraftAwaitingReview(c: CaseRecord): boolean {
  if (!c.draft || c.status === "DISPUTE_SUBMITTED") return false;
  const a = latestApprovalOfCurrentDraft(c);
  return (
    !a ||
    a.decision === "REJECTED" ||
    a.decision === "INVALIDATED"
  );
}
