"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ApiClientError,
  getCase,
  runAgent,
} from "@/lib/api-client";
import type { CaseRecord, EvidenceItem } from "@/lib/types";
import { PageHeader } from "@/components/layout/PageHeader";
import { IconButton } from "@/components/ui/IconButton";
import { Button } from "@/components/ui/Button";
import { ErrorState, LoadingBlock } from "@/components/ui/Feedback";
import { DeadlineBadge, StatusBadge } from "@/components/ui/Badge";
import {
  ChatCard,
  OrderSummaryCard,
  ShipmentCard,
} from "@/components/cases/DetailSections";
import { EvidenceCard } from "@/components/evidence/EvidenceCard";
import { EvidenceUploader } from "@/components/evidence/EvidenceUploader";
import { AgentTimeline } from "@/components/agent/AgentTimeline";
import { deriveViewStatus } from "@/components/cases/case-status";
import { useToast } from "@/components/ui/Toast";

export default function CaseDetailPage() {
  const params = useParams<{ caseId: string }>();
  const router = useRouter();
  const toast = useToast();
  const caseId = params.caseId;

  const [caseRecord, setCaseRecord] = useState<CaseRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [agentBusy, setAgentBusy] = useState(false);
  const [revealedSteps, setRevealedSteps] = useState(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    let active = true;
    setLoading(true);
    getCase(caseId)
      .then((data) => {
        if (!active) return;
        setCaseRecord(data);
        setRevealedSteps(data.steps.length);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Kasus tidak ditemukan.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      mountedRef.current = false;
    };
  }, [caseId]);

  function handleUploaded(item: EvidenceItem) {
    setCaseRecord((prev) =>
      prev ? { ...prev, evidence: [...prev.evidence, item] } : prev,
    );
  }

  async function handleRunAgent() {
    if (!caseRecord || agentBusy) return;
    setAgentBusy(true);
    // Kosongkan linimasa lama sementara agen berjalan.
    setCaseRecord((prev) => (prev ? { ...prev, steps: [] } : prev));
    setRevealedSteps(0);
    try {
      const updated = await runAgent(caseRecord.id);
      if (!mountedRef.current) return;
      setCaseRecord(updated);
      setRevealedSteps(0);
      const total = updated.steps.length;
      for (let i = 1; i <= total; i += 1) {
        await new Promise((resolve) => setTimeout(resolve, 360));
        if (!mountedRef.current) return;
        setRevealedSteps(i);
      }
      if (updated.draft) {
        toast.success(
          `Draf Versi ${updated.draft.version} siap ditinjau`,
          updated.draft.recommendedAction === "REQUEST_MORE_EVIDENCE"
            ? "Agen menyarankan melengkapi bukti sebelum sanggahan."
            : "Tinjau kronologi, rule checks, dan bukti sebelum menyetujui.",
        );
      } else {
        toast.info(
          "Agen menahan draf untuk kasus backlog ini",
          "Bukti belum cukup. Unggah bukti tambahan lalu jalankan ulang agen.",
        );
      }
    } catch (err) {
      if (!mountedRef.current) return;
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Agen gagal dijalankan. Coba lagi.";
      toast.error("Gagal menjalankan agen", message);
      // Muat ulang state agar linimasa konsisten.
      try {
        const fresh = await getCase(caseId);
        if (mountedRef.current) {
          setCaseRecord(fresh);
          setRevealedSteps(fresh.steps.length);
        }
      } catch {
        /* abaikan */
      }
    } finally {
      if (mountedRef.current) setAgentBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-[1280px] px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pt-8">
        <LoadingBlock label="Memuat detail kasus…" className="min-h-[60vh]" />
      </div>
    );
  }

  if (error || !caseRecord) {
    return (
      <div className="mx-auto w-full max-w-[900px] px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pt-8">
        <ErrorState
          title="Kasus tidak ditemukan"
          message={error ?? "Periksa kembali tautan kasus."}
          onRetry={() => router.push("/cases")}
          retryLabel="Kembali ke daftar kasus"
        />
      </div>
    );
  }

  const c = caseRecord;
  const viewStatus = deriveViewStatus(c);
  const visibleSteps = c.steps.slice(0, revealedSteps);

  const goDraft = () => router.push(`/cases/${c.id}/draft`);

  return (
    <div className="pb-28 lg:pb-16">
      <div className="mx-auto w-full max-w-[1280px] px-4 pt-5 sm:px-6 lg:px-10 lg:pt-8">
        {/* Header */}
        <div className="mb-5 lg:mb-6">
          <div className="flex items-start gap-3">
            <IconButton
              icon="arrowLeft"
              label="Kembali ke daftar kasus"
              onClick={() => router.push("/cases")}
              className="mt-1"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <h1 className="text-[22px] font-extrabold tracking-tight text-ink sm:text-[28px]">
                  {c.order.orderCode}
                </h1>
                <StatusBadge status={viewStatus} />
                <DeadlineBadge deadlineAt={c.responseDeadlineAt} />
              </div>
              <p className="mt-1 text-[13px] font-semibold leading-6 text-muted sm:text-[14.5px]">
                <span className="font-mono">{c.caseCode}</span> ·{" "}
                {c.reasonTitle} • {c.order.productName} —{" "}
                {c.order.orderedVariant}
              </p>
            </div>

            {/* Aksi desktop */}
            <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
              <Button
                variant="outline"
                icon="edit"
                disabled={!c.draft || agentBusy}
                onClick={goDraft}
              >
                Tinjau Draf
              </Button>
              <Button
                icon="play"
                loading={agentBusy}
                onClick={handleRunAgent}
              >
                {agentBusy
                  ? "Menjalankan…"
                  : c.draft
                    ? "Jalankan Ulang Agen"
                    : "Jalankan Agen"}
              </Button>
            </div>
          </div>
        </div>

        {/* Konten */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-5 xl:col-span-2">
            <OrderSummaryCard caseRecord={c} />
            <ShipmentCard caseRecord={c} />

            <section aria-label="Bukti">
              <div className="mb-3 flex items-end justify-between">
                <h2 className="text-[19px] font-extrabold text-ink">Bukti</h2>
                <span className="text-[13px] font-bold text-muted">
                  {c.evidence.length} berkas
                </span>
              </div>
              <div className="flex flex-col gap-2.5">
                {c.evidence.map((e) => (
                  <EvidenceCard key={e.id} evidence={e} />
                ))}
                {c.evidence.length === 0 && (
                  <p className="rounded-2xl border border-dashed border-line-strong bg-card px-4 py-6 text-center text-[13.5px] font-semibold text-muted">
                    Belum ada bukti terunggah.
                  </p>
                )}
              </div>
              <div className="mt-3">
                <EvidenceUploader caseId={c.id} onUploaded={handleUploaded} />
              </div>
            </section>

            <ChatCard caseRecord={c} />
          </div>

          <div className="min-w-0 xl:col-span-1">
            <AgentTimeline
              steps={visibleSteps}
              running={agentBusy}
              className="xl:sticky xl:top-6"
            />
          </div>
        </div>
      </div>

      {/* Action bar mobile */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 px-4 pb-[max(env(safe-area-inset-bottom),12px)] pt-3 shadow-[0_-10px_30px_-18px_rgba(15,23,42,0.4)] backdrop-blur lg:hidden">
        <div className="mx-auto grid max-w-[560px] grid-cols-2 gap-3">
          <Button icon="play" loading={agentBusy} onClick={handleRunAgent}>
            {agentBusy ? "Memproses…" : "Jalankan Agen"}
          </Button>
          <Button
            variant="outline"
            icon="edit"
            disabled={!c.draft || agentBusy}
            onClick={goDraft}
          >
            Tinjau Draf
          </Button>
        </div>
      </div>
    </div>
  );
}
