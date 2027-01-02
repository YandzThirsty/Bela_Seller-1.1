/**
 * BelaSeller — Domain types untuk backend logic.
 *
 * Tipe ini adalah sumber kebenaran untuk logika deterministik dan server-side.
 * Berbeda dengan src/lib/types.ts yang fokus ke UI, tipe ini murni domain logic.
 */

export type ID = string;

export type MarketplaceName = "PasarNusa (Simulasi)" | string;
export type Category = "Elektronik & Fesyen" | string;

export type ReasonCategory =
  | "DAMAGED_ITEM"
  | "WRONG_ITEM"
  | "MISSING_ITEM"
  | "NOT_AS_DESCRIBED"
  | "LATE_DELIVERY";

export type CaseStatus =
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

export type Recommendation = "CONTEST_DISPUTE" | "REQUEST_MORE_EVIDENCE" | "ACCEPT_RETURN";

export type RuleStatus = "PASS" | "FLAG" | "MISSING" | "SELLER_ERR";

export type EvidenceType =
  | "PACKING_PHOTO"
  | "SEAL_PHOTO"
  | "COURIER_RECEIPT"
  | "CHAT_SCREENSHOT"
  | "RETURN_UNBOXING_VIDEO"
  | "PRODUCT_PHOTO"
  | "OTHER_IMAGE";

export type ShipmentDirection = "OUTBOUND" | "RETURN";

export type ShipmentStatus =
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "RETURN_SHIPPED"
  | "RETURN_RECEIVED";

export type MarketplaceStatus =
  | "RECEIVED"
  | "UNDER_REVIEW"
  | "EVIDENCE_PENDING"
  | "REFUND_APPROVED";

export type ApprovalDecision =
  | "APPROVED"
  | "ADJUSTED"
  | "REJECTED"
  | "INVALIDATED";

export type LogActor = "AGENT" | "SELLER" | "SYSTEM";
export type LogStatus = "OK" | "WARN" | "BLOCKED" | "ERROR";

export type CreatedBy = "AGENT" | "SELLER";

/** Dispute Policy — from dispute_policies table */
export interface DisputePolicy {
  id: string;
  marketplaceName: string;
  category: string;
  slaReturnHours: number;
  maxWeightDiffGrams: number;
  requiredEvidence: EvidenceType[];
  minPassRatio: number;
  version: string;
  updatedAt: string;
}

/** Order — from orders table */
export interface Order {
  id: ID;
  sellerId: ID;
  orderCode: string;
  buyerAlias: string;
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

/** Shipment — from shipments table */
export interface Shipment {
  id: ID;
  orderId: ID;
  direction: ShipmentDirection;
  trackingNumber: string;
  courierName: string;
  recordedWeightGrams: number;
  status: ShipmentStatus;
  eventAt: string;
  notes: string | null;
}

/** Message — from messages table */
export interface Message {
  id: ID;
  caseId: ID;
  senderRole: "BUYER" | "SELLER" | "SYSTEM";
  body: string;
  sentAt: string;
}

/** Evidence — from evidence table */
export interface Evidence {
  id: ID;
  caseId: ID;
  evidenceType: EvidenceType;
  storagePath: string;
  mimeType: string;
  fileSize: number;
  caption: string;
  isSynthetic: boolean;
  uploadedAt: string;
}

/** Draft — from drafts table */
export interface Draft {
  id: ID;
  caseId: ID;
  version: number;
  isLatest: boolean;
  recommendedAction: Recommendation;
  content: string;
  chronologyJson: unknown[];
  ruleChecksJson: unknown[];
  evidenceRefs: ID[];
  missingEvidence: string[];
  evidenceReadyCount: number;
  evidenceRequiredCount: number;
  createdBy: CreatedBy;
  createdAt: string;
}

/** Approval — from approvals table */
export interface Approval {
  id: ID;
  caseId: ID;
  draftId: ID;
  draftVersion: number;
  decision: ApprovalDecision;
  reviewerId: ID | null;
  reviewerNote: string | null;
  decidedAt: string;
}

/** Agent Log — from agent_logs table */
export interface AgentLog {
  id: ID;
  caseId: ID;
  runId: ID;
  stepOrder: number;
  actor: LogActor;
  actionName: string;
  inputJson: unknown;
  outputJson: unknown;
  executionMs: number;
  status: LogStatus;
  createdAt: string;
}

/** Marketplace Submission — from marketplace_submissions table */
export interface MarketplaceSubmission {
  id: ID;
  ticketNumber: string;
  caseId: ID;
  draftId: ID;
  draftVersion: number;
  approvalId: ID;
  actionType: Recommendation;
  payloadSnapshot: unknown;
  marketplaceStatus: MarketplaceStatus;
  submittedAt: string;
}

/** Case — from cases table (domain view) */
export interface Case {
  id: ID;
  sellerId: ID;
  orderId: ID;
  policyId: string;
  caseCode: string;
  scenarioTag: ScenarioTag;
  reasonCategory: ReasonCategory;
  buyerClaimedSealIntact: boolean | null;
  complaintSubmittedAt: string;
  responseDeadlineAt: string;
  disputedAmountIdr: number;
  status: CaseStatus;
  createdAt: string;
  updatedAt: string;
}

/** Rule Check result — hasil deterministik perhitungan */
export interface RuleCheck {
  code: string;
  label: string;
  status: RuleStatus;
  detail: string;
  source: string;
}

/** Output dari calculations.ts — semua perhitungan */
export interface AnalysisResult {
  weightDiffGrams: number | null;
  weightDiffStatus: RuleStatus;
  slaDeltaHours: number | null;
  slaStatus: RuleStatus;
  skuMatch: boolean;
  skuStatus: RuleStatus;
  evidenceRatio: number;
  evidenceStatus: RuleStatus;
  recommendedAction: Recommendation;
  ruleChecks: RuleCheck[];
}
