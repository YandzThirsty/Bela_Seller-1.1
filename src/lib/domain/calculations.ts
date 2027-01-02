/**
 * BelaSeller — Deterministic calculations (no LLM involved).
 *
 * Semua angka (berat, waktu, rasio) dihitung di sini.
 * LLM hanya menerima hasil terhitung untuk menyusun narasi.
 *
 * @see docs/PRD.md — Kontrak 3 Skenario Wajib
 * @see src/types/domain.ts — Type definitions
 */

import type {
  Case,
  Order,
  Shipment,
  Evidence,
  AnalysisResult,
  Recommendation,
  RuleCheck,
  RuleStatus,
  EvidenceType,
} from "@/types/domain";

/**
 * Policy values — from dispute_policies table.
 * Dibungkus dalam object agar bisa di-mock/dikonfigurasi.
 */
export interface Policy {
  slaReturnHours: number; // 48 jam
  maxWeightDiffGrams: number; // 50 gram
  requiredEvidence: EvidenceType[];
  minPassRatio: number; // 0.75 (75%)
}

export const DEFAULT_POLICY: Policy = {
  slaReturnHours: 48,
  maxWeightDiffGrams: 50,
  requiredEvidence: [
    "PACKING_PHOTO",
    "SEAL_PHOTO",
    "COURIER_RECEIPT",
    "CHAT_SCREENSHOT",
  ],
  minPassRatio: 0.75,
};

/**
 * Hitung selisih berat (gram) antara outbound dan return shipment.
 * @param outbound Shipment dengan direction = 'OUTBOUND'
 * @param returnShipment Shipment dengan direction = 'RETURN'
 * @returns Selisih (return - outbound) dalam gram, null jika salah satu tidak ada
 */
export function calculateWeightDiffGrams(
  outbound: Shipment | undefined,
  returnShipment: Shipment | undefined,
): number | null {
  if (!outbound || !returnShipment) return null;
  return returnShipment.recordedWeightGrams - outbound.recordedWeightGrams;
}

/**
 * Status berat: PASS jika dalam toleransi, FLAG jika melewati.
 * @param weightDiffGrams Hasil calculateWeightDiffGrams
 * @param maxTolerance Gram toleransi dari policy
 * @returns 'PASS' jika |diff| <= tolerance, 'FLAG' jika > tolerance
 */
export function weightDiffStatus(
  weightDiffGrams: number | null,
  maxTolerance: number,
): RuleStatus {
  if (weightDiffGrams === null) return "MISSING";
  return Math.abs(weightDiffGrams) <= maxTolerance ? "PASS" : "FLAG";
}

/**
 * Hitung selisih waktu (jam) antara complaint submitted dan outbound delivered.
 * @param complaintSubmittedAt Timestamp complaint masuk (ISO string)
 * @param outboundDeliveredAt Timestamp outbound delivered (ISO string)
 * @returns Selisih jam, null jika salah satu timestamp tidak valid
 */
export function calculateSlaDeltaHours(
  complaintSubmittedAt: string | undefined,
  outboundDeliveredAt: string | undefined,
): number | null {
  if (!complaintSubmittedAt || !outboundDeliveredAt) return null;
  const submitted = new Date(complaintSubmittedAt).getTime();
  const delivered = new Date(outboundDeliveredAt).getTime();
  if (isNaN(submitted) || isNaN(delivered)) return null;
  return (submitted - delivered) / 3_600_000; // ms → hours
}

/**
 * Status SLA: PASS jika dalam batas waktu, FLAG jika lewat.
 * @param slaDeltaHours Selisih jam dari calculateSlaDeltaHours
 * @param slaHoursLimit Batas SLA dari policy
 * @returns 'PASS' jika delta <= limit, 'FLAG' jika > limit
 */
export function slaStatus(
  slaDeltaHours: number | null,
  slaHoursLimit: number,
): RuleStatus {
  if (slaDeltaHours === null) return "MISSING";
  return slaDeltaHours <= slaHoursLimit ? "PASS" : "FLAG";
}

/**
 * Cek kecocokan SKU antara ordered dan shipped.
 * @param orderedSku SKU yang dipesan
 * @param shippedSku SKU yang dikirim
 * @returns true jika sama, false jika berbeda
 */
export function checkSkuMatch(orderedSku: string, shippedSku: string): boolean {
  return orderedSku === shippedSku;
}

/**
 * Status SKU: PASS jika sama, SELLER_ERR jika berbeda.
 * @param skuMatch Hasil checkSkuMatch
 * @returns 'PASS' jika match, 'SELLER_ERR' jika tidak match
 */
export function skuStatus(skuMatch: boolean): RuleStatus {
  return skuMatch ? "PASS" : "SELLER_ERR";
}

/**
 * Hitung rasio kelengkapan bukti.
 * @param evidenceList Daftar evidence yang tersedia
 * @param requiredEvidence Array of EvidenceType yang dibutuhkan
 * @returns Rasio (0.0 - 1.0), count ready, count required
 */
export function calculateEvidenceRatio(
  evidenceList: Evidence[],
  requiredEvidence: EvidenceType[],
): { ratio: number; readyCount: number; requiredCount: number } {
  const available = new Set(evidenceList.map((e) => e.evidenceType));
  const readyCount = requiredEvidence.filter((type) => available.has(type)).length;
  const requiredCount = requiredEvidence.length;
  return {
    ratio: requiredCount > 0 ? readyCount / requiredCount : 0,
    readyCount,
    requiredCount,
  };
}

/**
 * Status evidence: PASS jika rasio >= threshold, MISSING jika kurang.
 * @param evidenceRatio Rasio dari calculateEvidenceRatio
 * @param minPassRatio Threshold dari policy (default 0.75)
 * @returns 'PASS' jika >= threshold, 'MISSING' jika < threshold
 */
export function evidenceStatus(evidenceRatio: number, minPassRatio: number): RuleStatus {
  return evidenceRatio >= minPassRatio ? "PASS" : "MISSING";
}

/**
 * Tentukan rekomendasi tindakan berdasarkan hasil rule checks.
 * Precedence sesuai docs/PRD.md:
 * 1. SKU mismatch (SELLER_ERR) → ACCEPT_RETURN
 * 2. Evidence ratio < min_pass_ratio → REQUEST_MORE_EVIDENCE
 * 3. Weight or SLA FLAG → CONTEST_DISPUTE
 * 4. Default → ACCEPT_RETURN
 *
 * @param skuStatus Status SKU (PASS atau SELLER_ERR)
 * @param evidenceStatus Status evidence (PASS atau MISSING)
 * @param weightStatus Status berat (PASS atau FLAG)
 * @param slaStatus Status SLA (PASS atau FLAG)
 * @returns Recommendation
 */
export function determineRecommendation(
  skuStatus: RuleStatus,
  evidenceStatus: RuleStatus,
  weightStatus: RuleStatus,
  slaStatus: RuleStatus,
): Recommendation {
  if (skuStatus === "SELLER_ERR") return "ACCEPT_RETURN";
  if (evidenceStatus === "MISSING") return "REQUEST_MORE_EVIDENCE";
  if (weightStatus === "FLAG" || slaStatus === "FLAG") return "CONTEST_DISPUTE";
  return "ACCEPT_RETURN";
}

/**
 * Build array of rule checks untuk ditampilkan.
 * @param ruleChecksData Data untuk setiap rule check
 * @returns Array of RuleCheck
 */
export function buildRuleChecks(...checks: {
  code: string;
  label: string;
  status: RuleStatus;
  detail: string;
  source: string;
}[]): RuleCheck[] {
  return checks;
}

/**
 * Analyze case — jalankan semua perhitungan deterministik.
 *
 * Ini adalah fungsi utama yang dipanggil oleh analyzeEvidence tool.
 *
 * @param caseData Case dari database
 * @param orderData Order dari database
 * @param shipmentsList List shipments (OUTBOUND dan RETURN)
 * @param evidenceList List evidence yang tersedia
 * @param policy Policy values (default dari dispute_policies)
 * @returns AnalysisResult dengan semua metrik dan rekomendasi
 */
export function analyzeCase(
  caseData: Case,
  orderData: Order,
  shipmentsList: Shipment[],
  evidenceList: Evidence[],
  policy: Policy = DEFAULT_POLICY,
): AnalysisResult {
  const outbound = shipmentsList.find((s) => s.direction === "OUTBOUND");
  const returnShipment = shipmentsList.find((s) => s.direction === "RETURN");

  // 1. Weight diff analysis
  const weightDiffGrams = calculateWeightDiffGrams(outbound, returnShipment);
  const weightStatusLocal = weightDiffStatus(weightDiffGrams, policy.maxWeightDiffGrams);
  const weightDetail = weightDiffGrams !== null
    ? `Berat outbound ${outbound?.recordedWeightGrams ?? 0} gr vs paket retur ${returnShipment?.recordedWeightGrams ?? 0} gr (selisih ${weightDiffGrams > 0 ? "+" : ""}${weightDiffGrams} gr); toleransi ${policy.maxWeightDiffGrams} gr.`
    : "Data berat tidak lengkap.";

  // 2. SLA analysis
  const slaDeltaHours = calculateSlaDeltaHours(caseData.complaintSubmittedAt, outbound?.eventAt);
  const slaStatusLocal = slaStatus(slaDeltaHours, policy.slaReturnHours);
  const slaDetail = slaDeltaHours !== null
    ? `Klaim masuk ${Math.round(slaDeltaHours)} jam setelah paket diterima (batas SLA retur ${policy.slaReturnHours} jam).`
    : "Data waktu tidak lengkap.";

  // 3. SKU match analysis
  const skuMatch = checkSkuMatch(orderData.orderedSku, orderData.shippedSku);
  const skuStatusLocal = skuStatus(skuMatch);
  const skuDetail = skuMatch
    ? `SKU pesanan dan kiriman cocok: ${orderData.orderedSku}.`
    : `Dipesan ${orderData.orderedSku} (${orderData.orderedVariant}), tetapi dipindai kirim ${orderData.shippedSku} (${orderData.shippedVariant}).`;

  // 4. Evidence ratio analysis
  const { ratio: evidenceRatio, readyCount, requiredCount } = calculateEvidenceRatio(
    evidenceList,
    policy.requiredEvidence,
  );
  const evidenceStatusLocal = evidenceStatus(evidenceRatio, policy.minPassRatio);
  const evidenceDetail = `Kelengkapan bukti: ${readyCount}/${requiredCount} (rasio ${Math.round(evidenceRatio * 100)}%, ambang kelulusan ${Math.round(policy.minPassRatio * 100)}%).`;

  // 5. Determine recommendation
  const recommendedAction = determineRecommendation(
    skuStatusLocal,
    evidenceStatusLocal,
    weightStatusLocal,
    slaStatusLocal,
  );

  // 6. Build rule checks array
  const ruleChecks = buildRuleChecks(
    {
      code: "EVIDENCE_COMPLETENESS",
      label: "Kelengkapan Bukti",
      status: evidenceStatusLocal,
      detail: evidenceDetail,
      source: "analyzeEvidence · tabel evidence",
    },
    {
      code: "WEIGHT_DIFF",
      label: "Selisih Berat",
      status: weightStatusLocal,
      detail: weightDetail,
      source: outbound ? `getShipment · ${outbound.courierName}` : "getShipment · data tidak lengkap",
    },
    {
      code: "SKU_MATCH",
      label: "Kecocokan SKU",
      status: skuStatusLocal,
      detail: skuDetail,
      source: "getOrder · catatan scan gudang",
    },
    {
      code: "CLAIM_TIMELINESS",
      label: "Ketepatan Waktu Klaim",
      status: slaStatusLocal,
      detail: slaDetail,
      source: "getCase · event delivered & complaint",
    },
  );

  return {
    weightDiffGrams,
    weightDiffStatus: weightStatusLocal,
    slaDeltaHours,
    slaStatus: slaStatusLocal,
    skuMatch,
    skuStatus: skuStatusLocal,
    evidenceRatio,
    evidenceStatus: evidenceStatusLocal,
    recommendedAction,
    ruleChecks,
  };
}

/**
 * Helper: Ambil missing evidence labels berdasarkan evidence yang tersedia.
 * @param evidenceList Evidence yang tersedia
 * @param requiredEvidence Array of EvidenceType yang dibutuhkan
 * @returns Array of label string untuk evidence yang kurang
 */
export function getMissingEvidenceLabels(
  evidenceList: Evidence[],
  requiredEvidence: EvidenceType[],
): string[] {
  const available = new Set(evidenceList.map((e) => e.evidenceType));
  const missing = requiredEvidence.filter((type) => !available.has(type));
  const labelMap: Record<string, string> = {
    PACKING_PHOTO: "Foto Kemasan",
    SEAL_PHOTO: "Foto Segel",
    COURIER_RECEIPT: "Resi Kurir",
    CHAT_SCREENSHOT: "Tangkapan Chat",
    RETURN_UNBOXING_VIDEO: "Video Unboxing",
    PRODUCT_PHOTO: "Foto Produk/Label",
    OTHER_IMAGE: "Bukti Lainnya",
  };
  return missing.map((type) => labelMap[type] || type);
}

/**
 * Helper: Get evidence counts.
 * @param evidenceList Evidence yang tersedia
 * @param requiredEvidence Array of EvidenceType yang dibutuhkan
 * @returns Object { ready: number, required: number }
 */
export function getEvidenceCounts(
  evidenceList: Evidence[],
  requiredEvidence: EvidenceType[],
): { ready: number; required: number } {
  const result = calculateEvidenceRatio(evidenceList, requiredEvidence);
  return { ready: result.readyCount, required: result.requiredCount };
}
