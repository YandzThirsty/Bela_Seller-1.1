/**
 * BelaSeller — tipe domain yang dipakai seluruh UI.
 *
 * Catatan: tipe ini meniru kontrak tabel/kontrak API di docs/PRD.md
 * (cases, orders, shipments, messages, evidence, drafts, approvals,
 * agent_logs, marketplace_submissions). Ketika backend siap, api-client
 * live-mode mengembalikan bentuk yang sama.
 */

export type ID = string;

export type CaseStatusCode =
  | "OPEN"
  | "ANALYZING"
  | "AWAITING_APPROVAL"
  | "DISPUTE_SUBMITTED"
  | "EVIDENCE_REQUESTED"
  | "RETURN_ACCEPTED"
  | "REJECTED_BY_SELLER";

export type ScenarioTag =
  | "SUPPORT_SELLER"
  | "MISSING_EVIDENCE"
  | "BUYER_RIGHT"
  | "BACKLOG";

export type ReasonCategory =
  | "DAMAGED_ITEM"
  | "WRONG_ITEM"
  | "MISSING_ITEM"
  | "NOT_AS_DESCRIBED"
  | "LATE_DELIVERY";

export type Recommendation =
  | "CONTEST_DISPUTE"
  | "REQUEST_MORE_EVIDENCE"
  | "ACCEPT_RETURN";

export type RuleStatus = "PASS" | "FLAG" | "MISSING" | "SELLER_ERR";

export type Reliability = "KUAT" | "SEDANG" | "LEMAH";

export type ApprovalDecision =
  | "APPROVED"
  | "ADJUSTED"
  | "REJECTED"
  | "INVALIDATED";

export type LogActor = "AGENT" | "SELLER" | "SYSTEM";
export type LogStatus = "OK" | "WARN" | "BLOCKED" | "ERROR";

export type EvidenceType =
  | "PACKING_PHOTO"
  | "SEAL_PHOTO"
  | "COURIER_RECEIPT"
  | "CHAT_SCREENSHOT"
  | "RETURN_UNBOXING_VIDEO"
  | "PRODUCT_PHOTO"
  | "OTHER_IMAGE";

export type ShipmentDirection = "OUTBOUND" | "RETURN";

export type MarketplaceStatus =
  | "RECEIVED"
  | "UNDER_REVIEW"
  | "EVIDENCE_PENDING"
  | "REFUND_APPROVED";

/** Status tampilan kartu kasus (hasil turunan dari status + draft + approval). */
export type CaseViewStatus =
  | "OPEN"
  | "AWAITING_EVIDENCE"
  | "EVIDENCE_REQUESTED"
  | "DRAFT_READY"
  | "APPROVED"
  | "SUBMITTED"
  | "RETURN_ACCEPTED"
  | "REJECTED";

export interface DisputePolicy {
  id: string;
  marketplaceName: string;
  category: string;
  slaReturnHours: number;
  maxWeightDiffGrams: number;
  requiredEvidence: EvidenceType[];
  requiredEvidenceLabels: Record<EvidenceType, string>;
  minPassRatio: number;
  version: string;
  updatedAt: string;
}

export interface Order {
  id: ID;
  orderCode: string;
  buyerAlias: string;
  buyerInitials: string;
  orderedSku: string;
  productName: string;
  orderedVariant: string;
  shippedSku: string;
  shippedVariant: string;
  itemPriceIdr: number;
  qty: number;
  totalValueIdr: number;
  sealCode: string | null;
  createdAt: string;
}

export interface Shipment {
  id: ID;
  orderId: ID;
  direction: ShipmentDirection;
  trackingNumber: string;
  courierName: string;
  recordedWeightGrams: number;
  status: string;
  eventAt: string;
  notes: string | null;
}

export interface ChatMessage {
  id: ID;
  caseId: ID;
  senderRole: "BUYER" | "SELLER" | "SYSTEM";
  senderLabel: string;
  body: string;
  sentAt: string;
}

export interface EvidenceItem {
  id: ID;
  caseId: ID;
  evidenceType: EvidenceType;
  storagePath: string;
  mimeType: string;
  fileSize: number;
  caption: string;
  reliability: Reliability;
  isSynthetic: boolean;
  uploadedAt: string;
  /** Untuk unggahan mock di sesi ini (data URL / object URL). */
  previewUrl?: string;
}

export interface RuleCheck {
  code: string;
  label: string;
  status: RuleStatus;
  detail: string;
  source: string;
}

export interface DraftFinding {
  id: string;
  source: string;
  reliability: Reliability;
  text: string;
}

export interface Draft {
  id: ID;
  caseId: ID;
  version: number;
  isLatest: boolean;
  recommendedAction: Recommendation;
  title: string;
  /** Teks draf lengkap (yang diedit penjual). */
  content: string;
  /** Paragraf kronologi untuk tampilan terstruktur. */
  chronology: string[];
  findings: DraftFinding[];
  ruleChecks: RuleCheck[];
  evidenceRefs: ID[];
  missingEvidence: string[];
  evidenceReadyCount: number;
  evidenceRequiredCount: number;
  createdBy: "AGENT" | "SELLER";
  createdAt: string;
}

export interface Approval {
  id: ID;
  caseId: ID;
  draftId: ID;
  draftVersion: number;
  decision: ApprovalDecision;
  reviewerNote: string | null;
  decidedAt: string;
}

export interface AgentStep {
  stepOrder: number;
  title: string;
  tool: string;
  status: LogStatus;
  durationMs: number;
  detail: string;
}

export interface AgentLog {
  id: ID;
  caseId: ID | null;
  caseCode: string | null;
  runId: ID | null;
  stepOrder: number | null;
  actor: LogActor;
  actionName: string;
  title: string;
  input: Record<string, unknown>;
  output: Record<string, unknown>;
  executionMs: number;
  status: LogStatus;
  createdAt: string;
}

export interface MarketplaceSubmission {
  id: ID;
  ticketNumber: string;
  caseId: ID;
  caseCode: string;
  orderCode: string;
  draftId: ID;
  draftVersion: number;
  approvalId: ID;
  actionType: Recommendation;
  payloadSnapshot: Record<string, unknown>;
  marketplaceStatus: MarketplaceStatus;
  submittedAt: string;
}

export interface CaseRecord {
  id: ID;
  caseCode: string;
  orderId: ID;
  policyId: string;
  scenarioTag: ScenarioTag;
  reasonCategory: ReasonCategory;
  reasonTitle: string;
  buyerClaimedSealIntact: boolean;
  complaintSubmittedAt: string;
  responseDeadlineAt: string;
  deliveredAt: string;
  disputedAmountIdr: number;
  status: CaseStatusCode;
  createdAt: string;
  updatedAt: string;
  /** Kebijakan sengketa yang berlaku untuk kasus ini (disertakan getCase). */
  policy?: DisputePolicy;
  order: Order;
  shipments: Shipment[];
  messages: ChatMessage[];
  evidence: EvidenceItem[];
  /** Draf versi terbaru (null sebelum agen dijalankan). */
  draft: Draft | null;
  /** Semua versi draf (lama dipertahankan untuk audit). */
  draftHistory: Draft[];
  approvals: Approval[];
  steps: AgentStep[];
}

export interface Session {
  email: string;
  displayName: string;
  storeName: string;
  demo: boolean;
  loginAt: string;
}

export interface MockState {
  schemaVersion: 1;
  seededAt: string;
  cases: CaseRecord[];
  logs: AgentLog[];
  submissions: MarketplaceSubmission[];
  ticketSeq: number;
  logSeq: number;
}

/** Bentuk error yang konsisten dengan respons API backend. */
export interface ApiErrorBody {
  code: string;
  message: string;
  status: number;
  details?: unknown;
}
