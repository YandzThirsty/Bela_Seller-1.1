/**
 * BelaSeller — Server-side demo store (Mock-First).
 *
 * Backend belum terhubung penuh ke Supabase, jadi Route Handlers memakai
 * store in-memory ini. Seed, builder draf, dan aturan bisnisnya PERSIS
 * dengan yang dipakai api-client mode mock (src/lib/mock-data.ts), sehingga
 * kontrak request/response dan perilaku 409 konsisten.
 *
 * Store adalah singleton proses (bertahan selama server hidup; hilang saat
 * restart). Reset Demo mengembalikannya ke seed awal.
 */

import {
  buildAgentSteps,
  buildDraft,
  createInitialState,
  POLICY,
} from "@/lib/mock-data";
import { uid } from "@/lib/utils";
import type {
  AgentLog,
  Approval,
  ApprovalDecision,
  CaseRecord,
  EvidenceItem,
  EvidenceType,
  MarketplaceSubmission,
  MockState,
  ReasonCategory,
  ScenarioTag,
} from "@/lib/types";

/* Bertahan saat Next dev HMR. */
const globalForStore = globalThis as unknown as {
  __belaseller_server_store__?: MockState;
};

const state: MockState =
  globalForStore.__belaseller_server_store__ ?? createInitialState();
if (!globalForStore.__belaseller_server_store__) {
  globalForStore.__belaseller_server_store__ = state;
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

export function getState(): MockState {
  return state;
}

export function resetStore(): MockState {
  const fresh = createInitialState();
  state.schemaVersion = fresh.schemaVersion;
  state.seededAt = fresh.seededAt;
  state.cases = fresh.cases;
  state.logs = fresh.logs;
  state.submissions = fresh.submissions;
  state.ticketSeq = fresh.ticketSeq;
  state.logSeq = fresh.logSeq;
  return clone(state);
}

export function findCase(identifier: string): CaseRecord | undefined {
  const key = identifier.toLowerCase();
  return state.cases.find(
    (c) => c.id === identifier || c.caseCode.toLowerCase() === key || c.orderId === identifier || c.order.orderCode.toLowerCase() === key,
  );
}

function makeLog(init: {
  caseId?: string | null;
  caseCode?: string | null;
  runId?: string | null;
  stepOrder?: number | null;
  actor: AgentLog["actor"];
  actionName: string;
  title: string;
  input?: Record<string, unknown>;
  output?: Record<string, unknown>;
  executionMs?: number;
  status: AgentLog["status"];
}): AgentLog {
  state.logSeq += 1;
  return {
    id: uid("log"),
    caseId: init.caseId ?? null,
    caseCode: init.caseCode ?? null,
    runId: init.runId ?? null,
    stepOrder: init.stepOrder ?? null,
    actor: init.actor,
    actionName: init.actionName,
    title: init.title,
    input: init.input ?? {},
    output: init.output ?? {},
    executionMs: init.executionMs ?? 0,
    status: init.status,
    createdAt: new Date().toISOString(),
  };
}

/* ------------------------------------------------------------------ */
/* Cases                                                               */
/* ------------------------------------------------------------------ */

export function listCases(): CaseRecord[] {
  return clone(state.cases);
}

export function getCase(identifier: string): CaseRecord | undefined {
  const c = findCase(identifier);
  return c ? clone(c) : undefined;
}

export interface CreateCaseInput {
  caseCode?: string;
  orderCode?: string;
  reasonTitle?: string;
  reasonCategory?: ReasonCategory;
  scenarioTag?: ScenarioTag;
  productName?: string;
  orderedVariant?: string;
  orderedSku?: string;
  shippedSku?: string;
  shippedVariant?: string;
  buyerAlias?: string;
  buyerInitials?: string;
  qty?: number;
  itemPriceIdr?: number;
  disputedAmountIdr?: number;
  slaHoursRemaining?: number;
}

export function createCase(input: CreateCaseInput): CaseRecord {
  const now = Date.now();
  const seq = state.cases.length + 101;
  const caseCode = input.caseCode?.trim() || `KMP-2026-${seq}`;
  const orderCode = input.orderCode?.trim() || `ORD-2026-${88000 + seq}`;
  const productName = input.productName?.trim() || "Produk Baru";
  const variant = input.orderedVariant?.trim() || "Standar";
  const sku = input.orderedSku?.trim() || `SKU-${seq}`;
  const shippedSku = input.shippedSku?.trim() || sku;
  const qty = input.qty && input.qty > 0 ? Math.floor(input.qty) : 1;
  const price = input.itemPriceIdr && input.itemPriceIdr >= 0 ? input.itemPriceIdr : 0;
  const disputed =
    input.disputedAmountIdr && input.disputedAmountIdr >= 0
      ? input.disputedAmountIdr
      : price * qty;
  const buyerAlias = input.buyerAlias?.trim() || "Pembeli Baru";
  const initials =
    input.buyerInitials?.trim() ||
    buyerAlias
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0] ?? "?")
      .join("")
      .toUpperCase();

  const id = `case-${caseCode.toLowerCase()}`;
  const orderId = `order-${caseCode.toLowerCase()}`;
  const isoNow = new Date(now).toISOString();
  const slaH = input.slaHoursRemaining && input.slaHoursRemaining > 0 ? input.slaHoursRemaining : 48;

  const record: CaseRecord = {
    id,
    caseCode,
    orderId,
    policyId: POLICY.id,
    scenarioTag: input.scenarioTag ?? "BACKLOG",
    reasonCategory: input.reasonCategory ?? "NOT_AS_DESCRIBED",
    reasonTitle: input.reasonTitle?.trim() || "Komplain retur baru",
    buyerClaimedSealIntact: false,
    complaintSubmittedAt: isoNow,
    responseDeadlineAt: new Date(now + slaH * 3_600_000).toISOString(),
    deliveredAt: new Date(now - 2 * 3_600_000).toISOString(),
    disputedAmountIdr: disputed,
    status: "OPEN",
    createdAt: isoNow,
    updatedAt: isoNow,
    policy: POLICY,
    order: {
      id: orderId,
      orderCode,
      buyerAlias,
      buyerInitials: initials,
      orderedSku: sku,
      productName,
      orderedVariant: variant,
      shippedSku,
      shippedVariant: input.shippedVariant?.trim() || variant,
      itemPriceIdr: price,
      qty,
      totalValueIdr: price * qty,
      sealCode: null,
      createdAt: isoNow,
    },
    shipments: [],
    messages: [],
    evidence: [],
    draft: null,
    draftHistory: [],
    approvals: [],
    steps: [],
  };

  state.cases.unshift(record);
  state.logs.push(
    makeLog({
      caseId: id,
      caseCode,
      actor: "SYSTEM",
      actionName: "cases.create",
      title: `Kasus ${caseCode} dibuat`,
      status: "OK",
      input: { source: "POST /api/cases" },
      output: { caseId: id },
    }),
  );
  return clone(record);
}

/** PATCH /api/cases/[caseId] — ubah status kasus (aksi return/hold manual). */
export function updateCaseStatus(identifier: string, status: CaseRecord["status"]): CaseRecord {
  const c = findCase(identifier);
  if (!c) throw new StoreError("case_not_found", "Kasus tidak ditemukan.", 404);
  const allowed: CaseRecord["status"][] = [
    "OPEN",
    "ANALYZING",
    "AWAITING_APPROVAL",
    "DISPUTE_SUBMITTED",
    "EVIDENCE_REQUESTED",
    "RETURN_ACCEPTED",
    "REJECTED_BY_SELLER",
  ];
  if (!allowed.includes(status)) {
    throw new StoreError("invalid_status", `Status ${status} tidak valid.`, 400);
  }
  c.status = status;
  c.updatedAt = new Date().toISOString();
  state.logs.push(
    makeLog({
      caseId: c.id,
      caseCode: c.caseCode,
      actor: "SELLER",
      actionName: "case.updateStatus",
      title: `Status kasus diperbarui menjadi ${status}`,
      status: "OK",
      input: { status },
      output: { caseStatus: c.status },
    }),
  );
  return clone(c);
}

/* ------------------------------------------------------------------ */
/* Agent                                                               */
/* ------------------------------------------------------------------ */

export function runAgent(identifier: string): CaseRecord {
  const c = findCase(identifier);
  if (!c) throw new StoreError("case_not_found", "Kasus tidak ditemukan.", 404);

  const now = Date.now();
  const runId = uid("run");
  const nextVersion = (c.draft?.version ?? 0) + 1;
  const isBacklog = c.scenarioTag === "BACKLOG";

  if (c.draft) {
    const old = c.draft;
    old.isLatest = false;
    if (!c.draftHistory.some((d) => d.id === old.id)) {
      c.draftHistory.push(structuredClone(old));
    }
    for (const a of c.approvals) {
      if (a.draftVersion < nextVersion && a.decision !== "INVALIDATED") {
        a.decision = "INVALIDATED";
      }
    }
  }

  const steps = buildAgentSteps(nextVersion);
  if (isBacklog) {
    steps[steps.length - 1] = {
      ...steps[steps.length - 1],
      title: "Tahan draf: bukti belum cukup",
      detail: "Kasus backlog tetap OPEN dan menunggu bukti tambahan.",
      status: "WARN",
    };
    c.steps = steps;
    c.status = "OPEN";
  } else {
    const draft = buildDraft(c, nextVersion, "AGENT", now);
    c.draft = draft;
    c.steps = steps;
    c.status =
      draft.recommendedAction === "REQUEST_MORE_EVIDENCE"
        ? "EVIDENCE_REQUESTED"
        : "AWAITING_APPROVAL";
  }
  c.updatedAt = new Date(now).toISOString();

  for (const step of steps) {
    state.logs.push(
      makeLog({
        caseId: c.id,
        caseCode: c.caseCode,
        runId,
        stepOrder: step.stepOrder,
        actor: "AGENT",
        actionName: step.tool,
        title: step.title,
        status: step.status,
        executionMs: step.durationMs,
        input: { caseId: c.id, step: step.stepOrder },
        output: { detail: step.detail },
      }),
    );
  }

  return clone(c);
}

/* ------------------------------------------------------------------ */
/* Evidence                                                            */
/* ------------------------------------------------------------------ */

export interface EvidenceInput {
  fileName: string;
  mimeType: string;
  fileSize: number;
  evidenceType?: EvidenceType;
  caption?: string;
}

export function addEvidence(identifier: string, input: EvidenceInput): EvidenceItem {
  const c = findCase(identifier);
  if (!c) throw new StoreError("case_not_found", "Kasus tidak ditemukan.", 404);

  const type = input.evidenceType ?? inferType(input.fileName, input.mimeType);
  const item: EvidenceItem = {
    id: uid("ev"),
    caseId: c.id,
    evidenceType: type,
    storagePath: `demo-evidence/uploads/server-${uid("file")}-${input.fileName.replace(/[^\w.\-]+/g, "_")}`,
    mimeType: input.mimeType || "application/octet-stream",
    fileSize: input.fileSize,
    caption: input.caption?.trim() || defaultCaption(type),
    reliability: "SEDANG",
    isSynthetic: false,
    uploadedAt: new Date().toISOString(),
  };
  c.evidence.push(item);
  c.updatedAt = item.uploadedAt;

  state.logs.push(
    makeLog({
      caseId: c.id,
      caseCode: c.caseCode,
      actor: "SELLER",
      actionName: "evidence.upload",
      title: `Mengunggah ${input.fileName}`,
      status: "OK",
      input: { fileName: input.fileName, fileSize: input.fileSize, mimeType: input.mimeType },
      output: { evidenceId: item.id, evidenceType: type },
    }),
  );
  return clone(item);
}

function inferType(name: string, mime: string): EvidenceType {
  const n = name.toLowerCase();
  if (n.includes("segel") || n.includes("seal")) return "SEAL_PHOTO";
  if (n.includes("resi") || n.includes("receipt")) return "COURIER_RECEIPT";
  if (n.includes("chat") || n.includes("pesan")) return "CHAT_SCREENSHOT";
  if (n.includes("unboxing") || n.includes("video")) return "RETURN_UNBOXING_VIDEO";
  if (n.includes("produk") || n.includes("label") || n.includes("sku")) return "PRODUCT_PHOTO";
  if (n.includes("kemas") || n.includes("pack")) return "PACKING_PHOTO";
  if (mime.startsWith("image/")) return "OTHER_IMAGE";
  return "OTHER_IMAGE";
}

function defaultCaption(type: EvidenceType): string {
  const map: Record<EvidenceType, string> = {
    PACKING_PHOTO: "Foto Kemasan",
    SEAL_PHOTO: "Foto Segel",
    COURIER_RECEIPT: "Resi Kurir",
    CHAT_SCREENSHOT: "Tangkapan Chat",
    RETURN_UNBOXING_VIDEO: "Video Unboxing",
    PRODUCT_PHOTO: "Foto Produk/Label",
    OTHER_IMAGE: "Bukti Unggahan",
  };
  return map[type];
}

/* ------------------------------------------------------------------ */
/* Draft + approval + submit                                           */
/* ------------------------------------------------------------------ */

export function reviseDraft(
  draftId: string,
  payload: { content: string; title?: string },
): CaseRecord {
  const c = state.cases.find(
    (x) => x.draft?.id === draftId || x.draftHistory.some((d) => d.id === draftId),
  );
  if (!c || !c.draft) throw new StoreError("draft_not_found", "Draf tidak ditemukan.", 404);
  if (c.draft.id !== draftId) {
    throw new StoreError("draft_outdated", "Draf yang diubah sudah bukan versi terbaru.", 409);
  }
  if (!payload.content.trim()) {
    throw new StoreError("content_empty", "Isi draf tidak boleh kosong.", 400);
  }

  const now = Date.now();
  const old = c.draft;
  const newVersion = old.version + 1;
  old.isLatest = false;
  c.draftHistory.push(structuredClone(old));
  for (const a of c.approvals) {
    if (a.draftVersion < newVersion && a.decision !== "INVALIDATED") {
      a.decision = "INVALIDATED";
    }
  }

  const revised = buildDraft(c, newVersion, "SELLER", now);
  revised.content = payload.content;
  if (payload.title?.trim()) revised.title = payload.title.trim();
  c.draft = revised;
  c.updatedAt = new Date(now).toISOString();

  state.logs.push(
    makeLog({
      caseId: c.id,
      caseCode: c.caseCode,
      actor: "SELLER",
      actionName: "saveDraftRevision",
      title: `Mengubah draf menjadi Versi ${newVersion}`,
      status: "OK",
      input: { draftId, fromVersion: old.version },
      output: { draftId: revised.id, version: newVersion, invalidated: true },
    }),
  );
  return clone(c);
}

export function approveDraft(
  draftId: string,
  decision: ApprovalDecision,
  meta?: { version?: number; note?: string },
): Approval {
  const c = state.cases.find(
    (x) => x.draft?.id === draftId || x.approvals.some((a) => a.draftId === draftId),
  );
  if (!c || !c.draft) throw new StoreError("draft_not_found", "Draf tidak ditemukan.", 404);
  if (meta?.version && meta.version !== c.draft.version) {
    throw new StoreError("draft_outdated", "Versi draf sudah berubah.", 409);
  }
  if (!["APPROVED", "ADJUSTED", "REJECTED"].includes(decision)) {
    throw new StoreError("invalid_decision", "Keputusan tidak valid.", 400);
  }

  const approval: Approval = {
    id: uid("apr"),
    caseId: c.id,
    draftId: c.draft.id,
    draftVersion: c.draft.version,
    decision,
    reviewerNote: meta?.note ?? null,
    decidedAt: new Date().toISOString(),
  };
  c.approvals.push(approval);
  if (decision === "REJECTED") c.status = "REJECTED_BY_SELLER";
  else if (c.status === "REJECTED_BY_SELLER") c.status = "AWAITING_APPROVAL";
  c.updatedAt = approval.decidedAt;

  const titleMap: Record<ApprovalDecision, string> = {
    APPROVED: `Menyetujui Draf Versi ${approval.draftVersion}`,
    ADJUSTED: `Menyetujui dengan Penyesuaian (Versi ${approval.draftVersion})`,
    REJECTED: `Menolak Draf Versi ${approval.draftVersion}`,
    INVALIDATED: `Persetujuan Versi ${approval.draftVersion} dibatalkan`,
  };
  state.logs.push(
    makeLog({
      caseId: c.id,
      caseCode: c.caseCode,
      actor: "SELLER",
      actionName: "approveDraft",
      title: titleMap[decision],
      status: decision === "REJECTED" ? "BLOCKED" : "OK",
      input: { draftId, draftVersion: approval.draftVersion, decision, confirmedReview: true },
      output: { approvalId: approval.id, caseStatus: c.status },
    }),
  );
  return clone(approval);
}

function latestApproval(c: CaseRecord, draftId: string, version: number): Approval | undefined {
  const matching = c.approvals.filter(
    (a) => a.draftId === draftId && a.draftVersion === version,
  );
  return matching[matching.length - 1];
}

export function submitDispute(draftId: string, draftVersion: number): MarketplaceSubmission {
  const c = state.cases.find(
    (x) => x.draft?.id === draftId || x.draftHistory.some((d) => d.id === draftId),
  );
  if (!c) throw new StoreError("draft_not_found", "Draf tidak ditemukan.", 404);

  if (!c.draft || c.draft.id !== draftId || c.draft.version !== draftVersion) {
    const inHistory = c.draftHistory.some(
      (d) => d.id === draftId && d.version === draftVersion,
    );
    throw new StoreError(
      "draft_outdated",
      inHistory
        ? "Versi draf ini sudah kedaluwarsa. Buka versi terbaru sebelum mengirim."
        : "Draf atau versi tidak cocok.",
      409,
    );
  }

  if (state.submissions.some((s) => s.caseId === c.id)) {
    throw new StoreError("already_submitted", "Kasus ini sudah pernah dikirim.", 409);
  }

  const approval = latestApproval(c, draftId, draftVersion);
  if (!approval || (approval.decision !== "APPROVED" && approval.decision !== "ADJUSTED")) {
    throw new StoreError(
      "approval_required",
      "Belum ada persetujuan yang cocok untuk versi draf ini.",
      409,
      { draftId, draftVersion, latestDecision: approval?.decision ?? null },
    );
  }

  if (
    c.draft.recommendedAction === "REQUEST_MORE_EVIDENCE" &&
    c.draft.missingEvidence.length > 0
  ) {
    throw new StoreError(
      "evidence_incomplete",
      "Bukti yang diminta belum dilengkapi.",
      409,
      { missingEvidence: c.draft.missingEvidence },
    );
  }

  state.ticketSeq += 1;
  const ticketNumber = `BLS-2026-${String(state.ticketSeq).padStart(4, "0")}`;
  const nowIso = new Date().toISOString();

  const submission: MarketplaceSubmission = {
    id: uid("sub"),
    ticketNumber,
    caseId: c.id,
    caseCode: c.caseCode,
    orderCode: c.order.orderCode,
    draftId: c.draft.id,
    draftVersion: c.draft.version,
    approvalId: approval.id,
    actionType: c.draft.recommendedAction,
    marketplaceStatus: "RECEIVED",
    submittedAt: nowIso,
    payloadSnapshot: {
      ticket_number: ticketNumber,
      marketplace: POLICY.marketplaceName,
      submitted_at: nowIso,
      case: {
        case_code: c.caseCode,
        reason: c.reasonTitle,
        scenario_tag: c.scenarioTag,
        disputed_amount_idr: c.disputedAmountIdr,
      },
      order: {
        order_code: c.order.orderCode,
        product: c.order.productName,
        variant: c.order.orderedVariant,
        ordered_sku: c.order.orderedSku,
        shipped_sku: c.order.shippedSku,
      },
      draft: {
        id: c.draft.id,
        version: c.draft.version,
        recommended_action: c.draft.recommendedAction,
        rule_checks: c.draft.ruleChecks,
        content: c.draft.content,
      },
      approval: { id: approval.id, decision: approval.decision, decided_at: approval.decidedAt },
    },
  };

  state.submissions.push(submission);
  c.status = "DISPUTE_SUBMITTED";
  c.updatedAt = nowIso;
  state.logs.push(
    makeLog({
      caseId: c.id,
      caseCode: c.caseCode,
      actor: "SELLER",
      actionName: "submitDispute",
      title: `Mengirim sanggahan — tiket ${ticketNumber}`,
      status: "OK",
      input: { draftId, draftVersion },
      output: { ticketNumber, marketplaceStatus: "RECEIVED", actionType: submission.actionType },
    }),
  );
  return clone(submission);
}

/* ------------------------------------------------------------------ */
/* Logs, submissions, mock marketplace                                  */
/* ------------------------------------------------------------------ */

export function listLogs(): AgentLog[] {
  return clone(state.logs).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function listSubmissions(): MarketplaceSubmission[] {
  return clone(state.submissions).sort(
    (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime(),
  );
}

/** Webhook masuk dari marketplace simulasi (POST /api/mock-marketplace/disputes). */
export function receiveMarketplaceTicket(body: Partial<MarketplaceSubmission> & Record<string, unknown>): MarketplaceSubmission {
  state.ticketSeq += 1;
  const ticketNumber =
    typeof body.ticketNumber === "string" && body.ticketNumber.trim()
      ? body.ticketNumber
      : `BLS-EXT-${String(state.ticketSeq).padStart(4, "0")}`;
  const nowIso = new Date().toISOString();
  const submission: MarketplaceSubmission = {
    id: uid("sub"),
    ticketNumber,
    caseId: typeof body.caseId === "string" ? body.caseId : "external",
    caseCode: typeof body.caseCode === "string" ? body.caseCode : "EXTERNAL",
    orderCode: typeof body.orderCode === "string" ? body.orderCode : "—",
    draftId: typeof body.draftId === "string" ? body.draftId : "—",
    draftVersion: typeof body.draftVersion === "number" ? body.draftVersion : 0,
    approvalId: typeof body.approvalId === "string" ? body.approvalId : "—",
    actionType:
      body.actionType === "REQUEST_MORE_EVIDENCE" || body.actionType === "ACCEPT_RETURN"
        ? body.actionType
        : "CONTEST_DISPUTE",
    marketplaceStatus: "RECEIVED",
    submittedAt: nowIso,
    payloadSnapshot: body,
  };
  state.submissions.push(submission);
  return clone(submission);
}

export function findOrder(identifier: string) {
  const key = identifier.toLowerCase();
  const c = state.cases.find(
    (x) => x.order.id === identifier || x.order.orderCode.toLowerCase() === key,
  );
  return c ? { caseId: c.id, caseCode: c.caseCode, ...clone(c.order) } : undefined;
}

export function findShipment(identifier: string) {
  const key = identifier.toLowerCase();
  for (const c of state.cases) {
    const s = c.shipments.find(
      (x) => x.id === identifier || x.trackingNumber.toLowerCase() === key,
    );
    if (s) return { caseId: c.id, caseCode: c.caseCode, ...clone(s) };
  }
  return undefined;
}

export function findChat(identifier: string) {
  const key = identifier.toLowerCase();
  const byCase = state.cases.find(
    (c) => c.id === identifier || c.caseCode.toLowerCase() === key,
  );
  if (byCase) {
    return { caseId: byCase.id, caseCode: byCase.caseCode, messages: clone(byCase.messages) };
  }
  for (const c of state.cases) {
    const m = c.messages.find((x) => x.id === identifier);
    if (m) return { caseId: c.id, caseCode: c.caseCode, message: clone(m) };
  }
  return undefined;
}

export class StoreError extends Error {
  code: string;
  status: number;
  details?: unknown;
  constructor(code: string, message: string, status: number, details?: unknown) {
    super(message);
    this.name = "StoreError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}
