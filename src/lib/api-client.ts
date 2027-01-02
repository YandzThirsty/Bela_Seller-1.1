/**
 * BelaSeller — lapisan pemanggilan terpusat (Mock-First).
 *
 * Seluruh komponen WAJIB memanggil fungsi dari file ini; tidak boleh ada
 * fetch('/api/...') langsung di komponen.
 *
 * Mode:
 * - default / NEXT_PUBLIC_API_MODE !== "live" → mesin mock di localStorage
 *   (kunci belaseller_mock_state_v1).
 * - NEXT_PUBLIC_API_MODE=live → memanggil endpoint /api/* sesuai docs/PRD.md.
 *
 * Bentuk error konsisten: ApiClientError { code, message, status }.
 */


import {
  buildAgentSteps,
  buildDraft,
  createInitialState,
  DEMO_STORE,
  MOCK_LATENCY_AGENT,
  MOCK_LATENCY_READ,
  MOCK_LATENCY_WRITE,
  MOCK_SESSION_KEY,
  MOCK_STATE_KEY,
} from "./mock-data";
import type {
  AgentLog,
  Approval,
  ApprovalDecision,
  CaseRecord,
  EvidenceItem,
  EvidenceType,
  MarketplaceSubmission,
  MockState,
  Session,
} from "./types";
import { uid } from "./utils";

export const API_MODE: "mock" | "live" =
  process.env.NEXT_PUBLIC_API_MODE === "live" ? "live" : "mock";

export class ApiClientError extends Error {
  code: string;
  status: number;
  details?: unknown;

  constructor(code: string, message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiClientError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/* ================================================================== */
/* Sesi mock                                                           */
/* ================================================================== */

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(MOCK_SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

function setSession(session: Session): void {
  window.localStorage.setItem(MOCK_SESSION_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(MOCK_SESSION_KEY);
}

export async function login(
  email: string,
  password: string,
): Promise<Session> {
  if (API_MODE === "live") {
    const session = await liveRequest<Session>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    // Sesi UI tetap disimpan di localStorage mock bahkan pada mode live,
    // supaya route guard dashboard (yang bersifat client) berfungsi.
    setSession(session);
    return session;
  }

  await delay(MOCK_LATENCY_WRITE);
  const normalized = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw new ApiClientError(
      "email_invalid",
      "Format email tidak valid. Periksa kembali.",
      400,
    );
  }
  if (password.length < 6) {
    throw new ApiClientError(
      "password_short",
      "Kata sandi minimal 6 karakter.",
      400,
    );
  }

  const session: Session = {
    email: normalized,
    displayName: "Toko Sari",
    storeName: DEMO_STORE.storeName,
    demo: true,
    loginAt: new Date().toISOString(),
  };
  setSession(session);
  appendSystemLog({
    actor: "SELLER",
    actionName: "auth.login",
    title: "Masuk melalui formulir login",
    input: { email: normalized },
    output: { session: "mock" },
    status: "OK",
  });
  return session;
}

export async function loginDemo(): Promise<Session> {
  if (API_MODE === "live") {
    const session = await liveRequest<Session>("/api/auth/demo", {
      method: "POST",
    });
    setSession(session);
    return session;
  }
  await delay(MOCK_LATENCY_READ + 150);
  const session: Session = {
    email: DEMO_STORE.canonicalEmail,
    displayName: "Toko Sari",
    storeName: DEMO_STORE.storeName,
    demo: true,
    loginAt: new Date().toISOString(),
  };
  setSession(session);
  appendSystemLog({
    actor: "SELLER",
    actionName: "auth.demoLogin",
    title: "Masuk melalui Mode Demo",
    input: { email: DEMO_STORE.canonicalEmail },
    output: { session: "mock", store: DEMO_STORE.storeName },
    status: "OK",
  });
  return session;
}

export async function logout(): Promise<void> {
  clearSession();
  if (API_MODE === "live") {
    await liveRequest("/api/auth/logout", { method: "POST" }).catch(() => null);
  }
}

/* ================================================================== */
/* Mesin state mock                                                    */
/* ================================================================== */

function readState(): MockState {
  if (typeof window === "undefined") {
    throw new ApiClientError(
      "not_browser",
      "Mode mock hanya tersedia di browser.",
      500,
    );
  }
  const raw = window.localStorage.getItem(MOCK_STATE_KEY);
  if (!raw) {
    const initial = createInitialState();
    writeState(initial);
    return initial;
  }
  try {
    const parsed = JSON.parse(raw) as MockState;
    if (parsed.schemaVersion !== 1 || !Array.isArray(parsed.cases)) {
      const initial = createInitialState();
      writeState(initial);
      return initial;
    }
    return parsed;
  } catch {
    const initial = createInitialState();
    writeState(initial);
    return initial;
  }
}

function writeState(state: MockState): void {
  window.localStorage.setItem(MOCK_STATE_KEY, JSON.stringify(state));
}

function findCase(state: MockState, caseId: string): CaseRecord | undefined {
  return state.cases.find(
    (c) => c.id === caseId || c.caseCode.toLowerCase() === caseId.toLowerCase(),
  );
}

type LogInput = Omit<
  AgentLog,
  | "id"
  | "createdAt"
  | "caseId"
  | "caseCode"
  | "runId"
  | "stepOrder"
  | "executionMs"
> &
  Partial<
    Pick<
      AgentLog,
      | "createdAt"
      | "caseId"
      | "caseCode"
      | "runId"
      | "stepOrder"
      | "executionMs"
    >
  >;

function makeLog(state: MockState, init: LogInput): AgentLog {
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
    createdAt: init.createdAt ?? new Date().toISOString(),
  };
}

function appendSystemLog(init: Omit<LogInput, "caseId" | "caseCode">): void {
  try {
    const state = readState();
    state.logs.push(makeLog(state, init));
    writeState(state);
  } catch {
    // Logging tidak boleh menggagalkan alur login.
  }
}

function latestApprovalFor(
  c: CaseRecord,
  draftId: string,
  version: number,
): Approval | undefined {
  const matching = c.approvals.filter(
    (a) => a.draftId === draftId && a.draftVersion === version,
  );
  return matching[matching.length - 1];
}

/* ================================================================== */
/* API publik — KASUS                                                  */
/* ================================================================== */

export async function getCases(): Promise<CaseRecord[]> {
  if (API_MODE === "live") {
    const data = await liveRequest<unknown>("/api/cases");
    return unwrapList<CaseRecord>(data);
  }
  await delay(MOCK_LATENCY_READ);
  const state = readState();
  return state.cases.map((c) => structuredClone(c));
}

export async function getCase(caseId: string): Promise<CaseRecord> {
  if (API_MODE === "live") {
    const data = await liveRequest<unknown>(
      `/api/cases/${encodeURIComponent(caseId)}`,
    );
    return unwrapOne<CaseRecord>(data);
  }
  await delay(MOCK_LATENCY_READ);
  const state = readState();
  const found = findCase(state, caseId);
  if (!found) {
    throw new ApiClientError(
      "case_not_found",
      `Kasus ${caseId} tidak ditemukan.`,
      404,
    );
  }
  return structuredClone(found);
}

/* ================================================================== */
/* API publik — AGEN                                                   */
/* ================================================================== */

export async function runAgent(caseId: string): Promise<CaseRecord> {
  if (API_MODE === "live") {
    const data = await liveRequest<unknown>(
      `/api/cases/${encodeURIComponent(caseId)}/run-agent`,
      { method: "POST" },
    );
    return unwrapOne<CaseRecord>(data);
  }

  await delay(MOCK_LATENCY_AGENT);
  const state = readState();
  const c = findCase(state, caseId);
  if (!c) {
    throw new ApiClientError("case_not_found", "Kasus tidak ditemukan.", 404);
  }

  const now = Date.now();
  const runId = uid("run");
  const nextVersion = (c.draft?.version ?? 0) + 1;
  const isBacklog = c.scenarioTag === "BACKLOG";

  // Simpan versi lama ke history + batalkan approval versi lama.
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
    // Backlog 104/105: agen tetap mencatat langkah investigasi tetapi
    // TIDAK membuat draf; kasus tetap OPEN.
    steps[steps.length - 1] = {
      ...steps[steps.length - 1],
      title: "Tahan draf: bukti belum cukup",
      detail: "Kasus backlog tetap OPEN dan menunggu bukti tambahan.",
      status: "WARN",
    };
    c.steps = steps;
    c.status = "OPEN";
    c.updatedAt = new Date(now).toISOString();
  } else {
    const draft = buildDraft(c, nextVersion, "AGENT", now);
    c.draft = draft;
    c.steps = steps;
    c.status =
      draft.recommendedAction === "REQUEST_MORE_EVIDENCE"
        ? "EVIDENCE_REQUESTED"
        : "AWAITING_APPROVAL";
    c.updatedAt = new Date(now).toISOString();
  }

  // Satu baris log per langkah tool call.
  for (const step of steps) {
    state.logs.push(
      makeLog(state, {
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

  writeState(state);
  return structuredClone(c);
}

/* ================================================================== */
/* API publik — BUKTI                                                  */
/* ================================================================== */

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_BYTES = 5 * 1024 * 1024;

export async function uploadEvidence(
  caseId: string,
  file: File,
  meta?: { evidenceType?: EvidenceType; caption?: string },
): Promise<EvidenceItem> {
  if (API_MODE === "live") {
    const form = new FormData();
    form.append("file", file);
    if (meta?.evidenceType) form.append("evidenceType", meta.evidenceType);
    if (meta?.caption) form.append("caption", meta.caption);
    const data = await liveRequest<unknown>(
      `/api/cases/${encodeURIComponent(caseId)}/evidence`,
      { method: "POST", body: form },
    );
    return unwrapOne<EvidenceItem>(data);
  }

  // Validasi sisi klien juga ditegakkan di lapisan api.
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new ApiClientError(
      "invalid_file_type",
      "Format tidak didukung. Gunakan JPEG, PNG, atau WebP.",
      415,
    );
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new ApiClientError(
      "file_too_large",
      "Ukuran file melebihi 5 MB.",
      413,
    );
  }

  await delay(MOCK_LATENCY_WRITE);
  const state = readState();
  const c = findCase(state, caseId);
  if (!c) throw new ApiClientError("case_not_found", "Kasus tidak ditemukan.", 404);

  const now = new Date().toISOString();
  const type: EvidenceType =
    meta?.evidenceType ?? inferEvidenceType(file.name, file.type);
  const item: EvidenceItem = {
    id: uid("ev"),
    caseId: c.id,
    evidenceType: type,
    storagePath: `demo-evidence/uploads/${uid("file")}-${file.name}`,
    mimeType: file.type,
    fileSize: file.size,
    caption: meta?.caption ?? defaultCaption(type),
    reliability: "SEDANG",
    isSynthetic: false,
    uploadedAt: now,
  };
  c.evidence.push(item);
  c.updatedAt = now;

  state.logs.push(
    makeLog(state, {
      caseId: c.id,
      caseCode: c.caseCode,
      actor: "SELLER",
      actionName: "evidence.upload",
      title: `Mengunggah ${file.name}`,
      status: "OK",
      executionMs: 0,
      input: { fileName: file.name, fileSize: file.size, mimeType: file.type },
      output: { evidenceId: item.id, evidenceType: type },
    }),
  );

  writeState(state);
  // Preview blob hanya hidup di memori sesi ini, tidak ikut persist.
  return { ...item, previewUrl: URL.createObjectURL(file) };
}

function inferEvidenceType(name: string, mime: string): EvidenceType {
  const n = name.toLowerCase();
  if (n.includes("segel") || n.includes("seal")) return "SEAL_PHOTO";
  if (n.includes("resi") || n.includes("receipt")) return "COURIER_RECEIPT";
  if (n.includes("chat") || n.includes("pesan")) return "CHAT_SCREENSHOT";
  if (n.includes("unboxing") || n.includes("video")) return "RETURN_UNBOXING_VIDEO";
  if (n.includes("produk") || n.includes("label") || n.includes("sku"))
    return "PRODUCT_PHOTO";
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

/* ================================================================== */
/* API publik — DRAF, APPROVAL, SUBMIT                                 */
/* ================================================================== */

export interface RevisionPayload {
  content: string;
  title?: string;
}

export async function saveDraftRevision(
  draftId: string,
  payload: RevisionPayload,
): Promise<CaseRecord> {
  if (API_MODE === "live") {
    const data = await liveRequest<unknown>(
      `/api/drafts/${encodeURIComponent(draftId)}`,
      { method: "POST", body: JSON.stringify(payload) },
    );
    return unwrapOne<CaseRecord>(data);
  }

  await delay(MOCK_LATENCY_WRITE);
  const state = readState();
  const c = state.cases.find(
    (x) => x.draft?.id === draftId || x.draftHistory.some((d) => d.id === draftId),
  );
  if (!c || !c.draft) {
    throw new ApiClientError("draft_not_found", "Draf tidak ditemukan.", 404);
  }
  if (c.draft.id !== draftId) {
    throw new ApiClientError(
      "draft_outdated",
      "Draf yang kamu ubah sudah bukan versi terbaru. Muat ulang dan coba lagi.",
      409,
    );
  }
  if (!payload.content.trim()) {
    throw new ApiClientError(
      "content_empty",
      "Isi draf tidak boleh kosong.",
      400,
    );
  }

  const now = Date.now();
  const old = c.draft;
  const newVersion = old.version + 1;
  old.isLatest = false;
  c.draftHistory.push(structuredClone(old));

  // Seluruh approval versi lama menjadi INVALIDATED.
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
    makeLog(state, {
      caseId: c.id,
      caseCode: c.caseCode,
      actor: "SELLER",
      actionName: "saveDraftRevision",
      title: `Mengubah draf menjadi Versi ${newVersion}`,
      status: "OK",
      executionMs: 0,
      input: { draftId, fromVersion: old.version },
      output: { draftId: revised.id, version: newVersion, invalidated: true },
    }),
  );

  writeState(state);
  return structuredClone(c);
}

export async function approveDraft(
  draftId: string,
  decision: ApprovalDecision,
  meta?: { version?: number; note?: string },
): Promise<Approval> {
  if (API_MODE === "live") {
    const data = await liveRequest<unknown>(
      `/api/drafts/${encodeURIComponent(draftId)}/approve`,
      {
        method: "POST",
        body: JSON.stringify({
          decision,
          draft_version: meta?.version,
          note: meta?.note,
        }),
      },
    );
    return unwrapOne<Approval>(data);
  }

  await delay(MOCK_LATENCY_WRITE);
  const state = readState();
  const c = state.cases.find(
    (x) => x.draft?.id === draftId || x.approvals.some((a) => a.draftId === draftId),
  );
  if (!c || !c.draft) {
    throw new ApiClientError("draft_not_found", "Draf tidak ditemukan.", 404);
  }
  if (meta?.version && meta.version !== c.draft.version) {
    throw new ApiClientError(
      "draft_outdated",
      "Versi draf sudah berubah. Persetujuan dibatalkan; tinjau versi terbaru.",
      409,
    );
  }
  if (!["APPROVED", "ADJUSTED", "REJECTED"].includes(decision)) {
    throw new ApiClientError(
      "invalid_decision",
      "Keputusan tidak valid.",
      400,
    );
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

  if (decision === "REJECTED") {
    c.status = "REJECTED_BY_SELLER";
  } else if (c.status === "REJECTED_BY_SELLER") {
    c.status = "AWAITING_APPROVAL";
  }
  c.updatedAt = approval.decidedAt;

  const titleMap: Record<ApprovalDecision, string> = {
    APPROVED: `Menyetujui Draf Versi ${approval.draftVersion}`,
    ADJUSTED: `Menyetujui dengan Penyesuaian (Versi ${approval.draftVersion})`,
    REJECTED: `Menolak Draf Versi ${approval.draftVersion}`,
    INVALIDATED: `Persetujuan Versi ${approval.draftVersion} dibatalkan`,
  };

  state.logs.push(
    makeLog(state, {
      caseId: c.id,
      caseCode: c.caseCode,
      actor: "SELLER",
      actionName: "approveDraft",
      title: titleMap[decision],
      status: decision === "REJECTED" ? "BLOCKED" : "OK",
      executionMs: 0,
      input: {
        draftId,
        draftVersion: approval.draftVersion,
        decision,
        confirmedReview: true,
      },
      output: { approvalId: approval.id, caseStatus: c.status },
    }),
  );

  writeState(state);
  return structuredClone(approval);
}

export async function submitDispute(
  draftId: string,
  draftVersion: number,
): Promise<MarketplaceSubmission> {
  if (API_MODE === "live") {
    const data = await liveRequest<unknown>("/api/disputes/submit", {
      method: "POST",
      body: JSON.stringify({ draft_id: draftId, draft_version: draftVersion }),
    });
    return unwrapOne<MarketplaceSubmission>(data);
  }

  await delay(MOCK_LATENCY_WRITE + 200);
  const state = readState();
  const c = state.cases.find(
    (x) =>
      x.draft?.id === draftId || x.draftHistory.some((d) => d.id === draftId),
  );
  if (!c) {
    throw new ApiClientError("draft_not_found", "Draf tidak ditemukan.", 404);
  }

  // Draft harus versi terbaru yang cocok.
  if (!c.draft || c.draft.id !== draftId || c.draft.version !== draftVersion) {
    const inHistory = c.draftHistory.some(
      (d) => d.id === draftId && d.version === draftVersion,
    );
    throw new ApiClientError(
      "draft_outdated",
      inHistory
        ? "Versi draf ini sudah kedaluwarsa. Buka versi terbaru sebelum mengirim."
        : "Draf atau versi tidak cocok. Muat ulang halaman draf.",
      409,
    );
  }

  // Idempotency: satu kasus satu tiket.
  if (state.submissions.some((s) => s.caseId === c.id)) {
    throw new ApiClientError(
      "already_submitted",
      "Kasus ini sudah pernah dikirim ke portal sengketa. Buka Simulasi Marketplace untuk melihat tiket.",
      409,
    );
  }

  // Approval gate berbasis (draft_id, draft_version) yang persis sama.
  const approval = latestApprovalFor(c, draftId, draftVersion);
  if (!approval || (approval.decision !== "APPROVED" && approval.decision !== "ADJUSTED")) {
    throw new ApiClientError(
      "approval_required",
      "Belum ada persetujuan yang cocok untuk versi draf ini. Setujui draf terlebih dahulu.",
      409,
      { draftId, draftVersion, latestDecision: approval?.decision ?? null },
    );
  }

  // Aturan tambahan SDD: permintaan bukti belum lengkap tidak bisa dikirim.
  if (
    c.draft.recommendedAction === "REQUEST_MORE_EVIDENCE" &&
    c.draft.missingEvidence.length > 0
  ) {
    throw new ApiClientError(
      "evidence_incomplete",
      "Bukti yang diminta belum dilengkapi. Unggah bukti lalu jalankan ulang agen sebelum mengirim.",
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
      marketplace: "PasarNusa (Simulasi)",
      submitted_at: nowIso,
      case: {
        case_code: c.caseCode,
        reason: c.reasonTitle,
        scenario_tag: c.scenarioTag,
        disputed_amount_idr: c.disputedAmountIdr,
        response_deadline_at: c.responseDeadlineAt,
      },
      order: {
        order_code: c.order.orderCode,
        product: c.order.productName,
        variant: c.order.orderedVariant,
        ordered_sku: c.order.orderedSku,
        shipped_sku: c.order.shippedSku,
        qty: c.order.qty,
        total_value_idr: c.order.totalValueIdr,
      },
      shipments: c.shipments.map((s) => ({
        direction: s.direction,
        courier: s.courierName,
        tracking_number: s.trackingNumber,
        weight_grams: s.recordedWeightGrams,
        status: s.status,
      })),
      evidence: c.evidence.map((e) => ({
        type: e.evidenceType,
        path: e.storagePath,
        reliability: e.reliability,
      })),
      draft: {
        id: c.draft.id,
        version: c.draft.version,
        recommended_action: c.draft.recommendedAction,
        rule_checks: c.draft.ruleChecks,
        content: c.draft.content,
      },
      approval: {
        id: approval.id,
        decision: approval.decision,
        decided_at: approval.decidedAt,
      },
    },
  };

  state.submissions.push(submission);
  c.status = "DISPUTE_SUBMITTED";
  c.updatedAt = nowIso;

  state.logs.push(
    makeLog(state, {
      caseId: c.id,
      caseCode: c.caseCode,
      actor: "SELLER",
      actionName: "submitDispute",
      title: `Mengirim sanggahan — tiket ${ticketNumber}`,
      status: "OK",
      executionMs: 0,
      input: { draftId, draftVersion },
      output: {
        ticketNumber,
        marketplaceStatus: "RECEIVED",
        actionType: submission.actionType,
      },
    }),
  );

  writeState(state);
  return structuredClone(submission);
}

/* ================================================================== */
/* API publik — LOGS, SUBMISSIONS, RESET                               */
/* ================================================================== */

export async function getLogs(): Promise<AgentLog[]> {
  if (API_MODE === "live") {
    const data = await liveRequest<unknown>("/api/logs");
    return unwrapList<AgentLog>(data);
  }
  await delay(MOCK_LATENCY_READ);
  const state = readState();
  return structuredClone(state.logs).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export async function getSubmissions(): Promise<MarketplaceSubmission[]> {
  if (API_MODE === "live") {
    const data = await liveRequest<unknown>("/api/mock-marketplace/disputes");
    return unwrapList<MarketplaceSubmission>(data);
  }
  await delay(MOCK_LATENCY_READ);
  const state = readState();
  return structuredClone(state.submissions).sort(
    (a, b) =>
      new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime(),
  );
}

export async function resetDemo(): Promise<MockState> {
  if (API_MODE === "live") {
    await liveRequest("/api/demo/reset", { method: "POST" });
    const fresh = createInitialState();
    return fresh;
  }
  await delay(MOCK_LATENCY_WRITE + 250);
  const fresh = createInitialState();
  writeState(fresh);
  return structuredClone(fresh);
}

/* ================================================================== */
/* Live-mode helper                                                    */
/* ================================================================== */

async function liveRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const headers = new Headers(init?.headers);
  if (!(init?.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  let res: Response;
  try {
    res = await fetch(path, {
      ...init,
      headers,
      cache: "no-store",
    });
  } catch {
    throw new ApiClientError(
      "network_error",
      "Tidak dapat terhubung ke server. Periksa koneksi atau gunakan mode mock.",
      0,
    );
  }

  let payload: unknown = null;
  const text = await res.text();
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!res.ok) {
    const body = payload as
      | { error?: { code?: string; message?: string; details?: unknown } }
      | { code?: string; message?: string; details?: unknown }
      | null;
    const err =
      body && typeof body === "object"
        ? "error" in body && body.error
          ? body.error
          : (body as { code?: string; message?: string; details?: unknown })
        : null;
    throw new ApiClientError(
      err?.code ?? `http_${res.status}`,
      err?.message ?? `Permintaan gagal (${res.status}).`,
      res.status,
      err?.details,
    );
  }

  return payload as T;
}

function unwrapList<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === "object") {
    const obj = data as { data?: unknown; items?: unknown; cases?: unknown; logs?: unknown; submissions?: unknown };
    const candidate =
      obj.data ?? obj.items ?? obj.cases ?? obj.logs ?? obj.submissions;
    if (Array.isArray(candidate)) return candidate as T[];
  }
  return [];
}

function unwrapOne<T>(data: unknown): T {
  if (data && typeof data === "object") {
    const obj = data as { data?: unknown; case?: unknown; draft?: unknown };
    if (obj.data && typeof obj.data === "object") return obj.data as T;
    if (obj.case && typeof obj.case === "object") return obj.case as T;
    if (obj.draft && typeof obj.draft === "object") return obj.draft as T;
  }
  return data as T;
}
