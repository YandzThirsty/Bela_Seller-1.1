"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ApiClientError,
  approveDraft,
  getCase,
  getSubmissions,
  saveDraftRevision,
  submitDispute,
} from "@/lib/api-client";
import type {
  CaseRecord,
  EvidenceItem,
  MarketplaceSubmission,
  Recommendation,
} from "@/lib/types";
import { latestApprovalOfCurrentDraft } from "@/components/cases/case-status";
import { PageHeader } from "@/components/layout/PageHeader";
import { IconButton } from "@/components/ui/IconButton";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextArea } from "@/components/ui/Input";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/ui/Feedback";
import { ActionTypeBadge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { useToast } from "@/components/ui/Toast";
import { FindingCard } from "@/components/drafts/FindingCard";
import { RuleCheckList } from "@/components/drafts/RuleCheckRow";
import { ApprovalButtons } from "@/components/drafts/ApprovalButtons";
import {
  ApprovalModal,
  type ApprovalSummary,
} from "@/components/drafts/ApprovalModal";

const RECOMMENDATION_COPY: Record<
  Recommendation,
  { label: string; description: string }
> = {
  CONTEST_DISPUTE: {
    label: "Ajukan Sanggahan",
    description:
      "Bukti mendukung posisi penjual. Draf sanggahan disusun untuk ditinjau sebelum dikirim.",
  },
  REQUEST_MORE_EVIDENCE: {
    label: "Minta Bukti Tambahan",
    description:
      "Bukti belum lengkap. Draf ini menahan sanggahan dan merinci bukti yang masih kurang.",
  },
  ACCEPT_RETURN: {
    label: "Terima Retur",
    description:
      "Temuan menunjukkan kesalahan berada di pihak toko. Disarankan menyetujui retur/penukaran.",
  },
};

function fileName(path: string): string {
  return path.split("/").pop() ?? path;
}

export default function DraftReviewPage() {
  const params = useParams<{ caseId: string }>();
  const caseId = params.caseId;
  const router = useRouter();
  const toast = useToast();
  const editorRef = useRef<HTMLDivElement>(null);

  const [caseData, setCaseData] = useState<CaseRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [existingSubmission, setExistingSubmission] =
    useState<MarketplaceSubmission | null>(null);

  const [editing, setEditing] = useState(false);
  const [draftText, setDraftText] = useState("");
  const [saving, setSaving] = useState(false);

  const [approvalOpen, setApprovalOpen] = useState(false);
  const [approving, setApproving] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejecting, setRejecting] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<{
    code: string;
    message: string;
  } | null>(null);
  const [freshSubmission, setFreshSubmission] =
    useState<MarketplaceSubmission | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([getCase(caseId), getSubmissions()])
      .then(([c, subs]) => {
        if (!active) return;
        setCaseData(c);
        setExistingSubmission(subs.find((s) => s.caseId === c.id) ?? null);
        setLoadError(null);
      })
      .catch((err: unknown) => {
        if (active)
          setLoadError(err instanceof Error ? err.message : "Gagal memuat draf.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [caseId]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-[1080px] px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pt-8">
        <LoadingBlock label="Memuat draf sanggahan…" className="min-h-[60vh]" />
      </div>
    );
  }

  if (loadError || !caseData) {
    return (
      <div className="mx-auto w-full max-w-[900px] px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pt-8">
        <ErrorState
          title="Draf tidak dapat dimuat"
          message={loadError ?? "Kasus tidak ditemukan."}
          onRetry={() => router.refresh()}
        />
      </div>
    );
  }

  const c = caseData;
  const draft = c.draft;

  if (!draft) {
    return (
      <div className="mx-auto w-full max-w-[900px] px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pt-8">
        <PageHeader
          title="Tinjau Draf Sanggahan"
          subtitle={`${c.caseCode} · ${c.order.orderCode}`}
          leading={
            <IconButton
              icon="arrowLeft"
              label="Kembali ke detail kasus"
              onClick={() => router.push(`/cases/${c.id}`)}
              className="mt-1"
            />
          }
        />
        <EmptyState
          icon="clipboardCheck"
          title="Belum ada draf untuk kasus ini"
          description="Jalankan agen investigasi dari halaman detail kasus. Untuk kasus backlog, agen mungkin menahan draf sampai bukti tambahan lengkap."
          action={
            <Button
              icon="play"
              onClick={() => router.push(`/cases/${c.id}`)}
            >
              Ke Detail & Jalankan Agen
            </Button>
          }
        />
      </div>
    );
  }

  const approval = latestApprovalOfCurrentDraft(c);
  const approved =
    approval?.decision === "APPROVED" || approval?.decision === "ADJUSTED";
  const rejected = approval?.decision === "REJECTED";
  const submitted = c.status === "DISPUTE_SUBMITTED";
  const submission = freshSubmission ?? existingSubmission;
  const recCopy = RECOMMENDATION_COPY[draft.recommendedAction];

  const evidenceRefs = draft.evidenceRefs
    .map((id) => c.evidence.find((e) => e.id === id))
    .filter((e): e is EvidenceItem => Boolean(e));

  const approvalSummary: ApprovalSummary = {
    version: draft.version,
    orderCode: c.order.orderCode,
    findingsCount: draft.findings.length,
    evidenceCount: draft.evidenceRefs.length,
    chronologyCount: draft.chronology.length,
  };

  function startEditing() {
    setDraftText(draft!.content);
    setEditing(true);
    setSubmitError(null);
    requestAnimationFrame(() => {
      editorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  async function handleSaveRevision() {
    if (!draft || saving) return;
    if (!draftText.trim()) {
      toast.error("Isi draf kosong", "Tuliskan kronologi atau batalkan perubahan.");
      return;
    }
    setSaving(true);
    try {
      const updated = await saveDraftRevision(draft.id, {
        content: draftText,
      });
      setCaseData(updated);
      setEditing(false);
      toast.success(
        `Draf Versi ${updated.draft?.version ?? draft.version + 1} tersimpan`,
        "Persetujuan pada versi sebelumnya dinyatakan INVALIDATED.",
      );
    } catch (err) {
      toast.error(
        "Gagal menyimpan perubahan",
        err instanceof Error ? err.message : undefined,
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleApprove() {
    if (!draft || approving) return;
    setApproving(true);
    try {
      await approveDraft(draft.id, "APPROVED", { version: draft.version });
      const fresh = await getCase(c.id);
      setCaseData(fresh);
      setApprovalOpen(false);
      toast.success(
        `Draf Versi ${draft.version} disetujui`,
        "Draf siap dikirim melalui tombol Kirim Sanggahan.",
      );
    } catch (err) {
      toast.error(
        "Persetujuan gagal",
        err instanceof Error ? err.message : undefined,
      );
    } finally {
      setApproving(false);
    }
  }

  async function handleReject() {
    if (!draft || rejecting) return;
    setRejecting(true);
    try {
      await approveDraft(draft.id, "REJECTED", { version: draft.version });
      const fresh = await getCase(c.id);
      setCaseData(fresh);
      setRejectOpen(false);
      toast.info("Draf ditolak", "Kasus ditahan. Ubah draf untuk mengajukan versi baru.");
    } catch (err) {
      toast.error(
        "Gagal menolak draf",
        err instanceof Error ? err.message : undefined,
      );
    } finally {
      setRejecting(false);
    }
  }

  async function handleSubmit() {
    if (!draft || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const result = await submitDispute(draft.id, draft.version);
      setFreshSubmission(result);
      const fresh = await getCase(c.id);
      setCaseData(fresh);
      toast.success(
        `Sanggahan terkirim · ${result.ticketNumber}`,
        "Tiket baru muncul di Portal Sengketa.",
      );
    } catch (err) {
      if (err instanceof ApiClientError) {
        setSubmitError({ code: err.code, message: err.message });
        // Sinkronkan approval/status terbaru dari mock state.
        try {
          const fresh = await getCase(c.id);
          setCaseData(fresh);
        } catch {
          /* abaikan */
        }
      } else {
        setSubmitError({
          code: "unknown",
          message: "Pengiriman gagal. Coba lagi.",
        });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1080px] px-4 pb-10 pt-5 sm:px-6 lg:px-10 lg:pt-8">
      <PageHeader
        title="Tinjau Draf Sanggahan"
        subtitle={`${c.order.orderCode} · ${c.caseCode} · Kamu yang memutuskan`}
        leading={
          <IconButton
            icon="arrowLeft"
            label="Kembali ke detail kasus"
            onClick={() => router.push(`/cases/${c.id}`)}
            className="mt-1"
          />
        }
        badges={
          <>
            <span className="inline-flex items-center rounded-full bg-brand-100 px-3.5 py-1 text-[13px] font-extrabold text-brand-800">
              Versi {draft.version}
            </span>
            <ActionTypeBadge action={draft.recommendedAction} />
            {approved && (
              <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-3 py-1 text-[12.5px] font-extrabold text-success">
                <Icon name="checkCircle" size={15} strokeWidth={2.4} />
                Disetujui
              </span>
            )}
          </>
        }
      />

      {/* Banner prinsip */}
      <div className="flex items-start gap-3 rounded-2xl border border-softblue-line bg-softblue px-4 py-4 sm:px-5">
        <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-sm">
          <Icon name="clipboardCheck" size={22} />
        </span>
        <p className="text-[15px] font-bold leading-7 text-ink dark:text-slate-200 sm:text-[16.5px]">
          Temuan ini bukan tuduhan. Ini kejanggalan berbasis bukti.
        </p>
      </div>

      {/* Sukses kirim */}
      {submitted && submission && (
        <Card className="mt-5 border-success/30 bg-success-soft/50 p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-success text-white">
                <Icon name="checkCircle" size={26} strokeWidth={2.3} />
              </span>
              <div>
                <h2 className="text-[18px] font-extrabold text-[#14532d]">
                  Sanggahan terkirim ke portal simulasi
                </h2>
                <p className="mt-1 text-[14px] font-semibold leading-6 text-[#166534]">
                  Tiket{" "}
                  <span className="font-mono font-extrabold">
                    {submission.ticketNumber}
                  </span>{" "}
                  · {submission.actionType} · status{" "}
                  {submission.marketplaceStatus}.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 gap-2.5">
              <Link href="/mock-marketplace">
                <Button variant="success" iconRight="arrowRight">
                  Lihat Portal
                </Button>
              </Link>
              <Button variant="outline" onClick={() => router.push("/cases")}>
                Ke Daftar Kasus
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Error 409 */}
      {submitError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-3 rounded-2xl border border-danger/30 bg-danger-soft/70 p-4 sm:p-5"
        >
          <Icon name="alertCircle" size={22} className="mt-0.5 shrink-0 text-danger" />
          <div className="min-w-0 flex-1">
            <p className="text-[14.5px] font-extrabold text-danger">
              Pengiriman ditolak server mock{" "}
              <span className="font-mono text-[12px]">({submitError.code})</span>
            </p>
            <p className="mt-1 text-[13.5px] font-semibold leading-6 text-[#7f1d1d]">
              {submitError.message}
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup peringatan"
            onClick={() => setSubmitError(null)}
            className="rounded-full p-1.5 text-danger/70 hover:bg-danger-soft"
          >
            <Icon name="x" size={18} />
          </button>
        </div>
      )}

      <div className="mt-5 flex flex-col gap-5">
        {/* Rekomendasi */}
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <Icon name="sparkles" size={20} className="text-primary" />
            <h2 className="text-[17px] font-extrabold text-ink">
              Rekomendasi Agen: {recCopy.label}
            </h2>
          </div>
          <p className="mt-2 text-[14px] leading-7 text-muted">
            {recCopy.description}
          </p>
        </Card>

        {/* Kronologi + isi draf */}
        <Card className="p-5 sm:p-7">
          <h2 className="text-[21px] font-extrabold text-ink">Kronologi</h2>
          <div className="mt-3 flex flex-col gap-3.5">
            {draft.chronology.map((p, i) => (
              <p
                key={i}
                className="text-[15.5px] leading-8 text-body dark:text-slate-300"
              >
                {p}
              </p>
            ))}
          </div>

          <div className="my-6 h-px bg-line" />

          <div ref={editorRef} className="scroll-mt-24">
            <div className="mb-2.5 flex items-center justify-between gap-3">
              <h3 className="text-[16.5px] font-extrabold text-ink">
                Isi Draf Sanggahan
              </h3>
              {!editing && (
                <Button size="sm" variant="outline" icon="edit" onClick={startEditing}>
                  Ubah Teks
                </Button>
              )}
            </div>

            {editing ? (
              <div className="flex flex-col gap-3">
                <TextArea
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  rows={16}
                  aria-label="Editor isi draf"
                />
                <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setEditing(false);
                      setDraftText(draft.content);
                    }}
                    disabled={saving}
                  >
                    Batal
                  </Button>
                  <Button
                    icon="check"
                    loading={saving}
                    onClick={handleSaveRevision}
                  >
                    Simpan sebagai Versi {draft.version + 1}
                  </Button>
                </div>
                <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-warning-ink">
                  <Icon name="alertTriangle" size={15} />
                  Menyimpan perubahan membuat versi baru dan membatalkan
                  persetujuan versi {draft.version}.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-line bg-canvas/70 p-4 sm:p-5">
                <p className="whitespace-pre-line text-[14.5px] leading-8 text-body dark:text-slate-300">
                  {draft.content}
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* Temuan */}
        <Card className="p-5 sm:p-7">
          <h2 className="text-[21px] font-extrabold text-ink">
            Temuan Berbasis Bukti
          </h2>
          <div className="mt-4 flex flex-col gap-3">
            {draft.findings.map((f) => (
              <FindingCard key={f.id} finding={f} />
            ))}
          </div>
        </Card>

        {/* Rule checks */}
        <section>
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-[21px] font-extrabold text-ink">
                Rule Checks
              </h2>
              <p className="text-[13px] font-semibold text-muted">
                Hasil perhitungan deterministik — bukan skor keyakinan LLM.
              </p>
            </div>
            <span className="font-mono text-[11.5px] text-faint">
              {draft.evidenceReadyCount}/{draft.evidenceRequiredCount} bukti
              wajib
            </span>
          </div>
          <RuleCheckList checks={draft.ruleChecks} />
        </section>

        {/* Bukti kurang */}
        {draft.missingEvidence.length > 0 && (
          <Card className="border-warning/30 bg-warning-soft/40 p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-warning-soft text-warning-ink">
                <Icon name="alertTriangle" size={21} />
              </span>
              <div className="flex-1">
                <h2 className="text-[17px] font-extrabold text-warning-ink">
                  Bukti yang Masih Kurang
                </h2>
                <ul className="mt-2 flex flex-col gap-1.5">
                  {draft.missingEvidence.map((m) => (
                    <li
                      key={m}
                      className="flex items-center gap-2 text-[14px] font-bold leading-6 text-[#7c3f06]"
                    >
                      <Icon name="paperclip" size={15} />
                      {m}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/cases/${c.id}`}
                  className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-extrabold text-primary hover:underline"
                >
                  Unggah bukti di halaman kasus
                  <Icon name="arrowRight" size={15} />
                </Link>
              </div>
            </div>
          </Card>
        )}

        {/* Referensi bukti */}
        <Card className="p-5 sm:p-7">
          <h2 className="text-[21px] font-extrabold text-ink">
            Referensi Bukti
          </h2>
          {evidenceRefs.length === 0 ? (
            <p className="mt-3 text-[14px] font-semibold text-muted">
              Tidak ada referensi berkas pada draf ini.
            </p>
          ) : (
            <ul className="mt-3 flex flex-col gap-1">
              {evidenceRefs.map((e) => (
                <li key={e.id}>
                  <Link
                    href={`/cases/${c.id}`}
                    className="group flex items-center gap-2.5 rounded-xl px-2 py-2 text-[14.5px] font-bold text-primary transition hover:bg-primary-softer"
                  >
                    <Icon name="link" size={17} className="shrink-0" />
                    <span className="min-w-0">
                      <span className="break-all underline-offset-2 group-hover:underline">
                        {fileName(e.storagePath)}
                      </span>
                      <span className="font-semibold text-primary/70">
                        {" "}
                        ({e.caption})
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Action bar sticky */}
      {submitted ? (
        <div className="sticky bottom-[max(10px,env(safe-area-inset-bottom))] z-30 mt-7">
          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-success/30 bg-success-soft/80 p-4 shadow-float backdrop-blur sm:flex-row sm:p-5">
            <p className="flex items-center gap-2 text-[14.5px] font-extrabold text-[#14532d]">
              <Icon name="checkCircle" size={21} />
              Tiket {submission?.ticketNumber} sudah dikirim ke portal.
            </p>
            <Link href="/mock-marketplace" className="w-full sm:w-auto">
              <Button variant="success" fullWidth iconRight="arrowRight">
                Buka Portal Sengketa
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <ApprovalButtons
          version={draft.version}
          approved={approved}
          rejected={rejected}
          editing={editing}
          saving={saving}
          approving={approving}
          rejecting={rejecting}
          submitting={submitting}
          onReject={() => setRejectOpen(true)}
          onEdit={startEditing}
          onApprove={() => setApprovalOpen(true)}
          onSubmit={handleSubmit}
        />
      )}

      <ApprovalModal
        open={approvalOpen}
        summary={approvalSummary}
        loading={approving}
        onCancel={() => setApprovalOpen(false)}
        onConfirm={handleApprove}
      />

      <ConfirmDialog
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        onConfirm={handleReject}
        loading={rejecting}
        title="Tolak draf ini?"
        description="Keputusan REJECTED akan dicatat pada versi draf ini, kasus ditahan, dan pengiriman sanggahan dinonaktifkan sampai draf diubah dan disetujui ulang."
        confirmLabel="Ya, tolak draf"
        cancelLabel="Batal"
      />
    </div>
  );
}
