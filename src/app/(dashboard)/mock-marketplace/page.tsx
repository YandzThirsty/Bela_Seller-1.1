"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  getSubmissions,
  resetDemo,
  ApiClientError,
} from "@/lib/api-client";
import type { MarketplaceSubmission, MarketplaceStatus } from "@/lib/types";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge, ActionTypeBadge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import { Icon } from "@/components/ui/Icon";
import { useToast } from "@/components/ui/Toast";
import { formatTanggalJam } from "@/lib/utils";

const statusMeta: Record<MarketplaceStatus, { label: string; tone: "info" | "warning" | "success" | "neutral" }> = {
  RECEIVED: { label: "Diterima", tone: "info" },
  UNDER_REVIEW: { label: "Ditinjau", tone: "warning" },
  EVIDENCE_PENDING: { label: "Menunggu Bukti", tone: "warning" },
  REFUND_APPROVED: { label: "Refund Disetujui", tone: "success" },
};

function TicketCard({ submission }: { submission: MarketplaceSubmission }) {
  const [open, setOpen] = useState(false);
  const meta = statusMeta[submission.marketplaceStatus];
  return (
    <Card className="overflow-hidden">
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-2 rounded-xl bg-ink px-3 py-1.5 font-mono text-[13px] font-bold text-white">
            <Icon name="fileText" size={15} />
            {submission.ticketNumber}
          </span>
          <ActionTypeBadge action={submission.actionType} />
          <Badge tone={meta.tone}>{meta.label}</Badge>
          <time className="ml-auto text-[12.5px] font-semibold text-muted">
            {formatTanggalJam(submission.submittedAt)}
          </time>
        </div>

        <h2 className="mt-3 text-[18px] font-extrabold text-ink">
          {submission.caseCode} · {submission.orderCode}
        </h2>
        <p className="mt-1 text-[13.5px] font-semibold text-muted">
          Draf v{submission.draftVersion} · approval{" "}
          <span className="font-mono text-[12px]">{submission.approvalId}</span>
        </p>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg px-1 py-1 text-[13px] font-extrabold text-primary transition hover:underline"
        >
          <Icon
            name="chevronDown"
            size={16}
            className={`transition-transform ${open ? "rotate-180" : ""}`}
          />
          {open ? "Sembunyikan payload JSON" : "Lihat payload webhook"}
        </button>

        {open && (
          <pre className="scroll-thin mt-2 max-h-[420px] overflow-auto rounded-2xl bg-[#0f172a] p-4 font-mono text-[11.5px] leading-5 text-slate-200">
            {JSON.stringify(submission.payloadSnapshot, null, 2)}
          </pre>
        )}
      </div>
    </Card>
  );
}

export default function MockMarketplacePage() {
  const toast = useToast();
  const [submissions, setSubmissions] = useState<MarketplaceSubmission[] | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await getSubmissions();
      setSubmissions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat tiket.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleReset() {
    setResetting(true);
    try {
      await resetDemo();
      setSubmissions([]);
      setResetOpen(false);
      toast.success(
        "Demo direset",
        "Lima kasus kembali ke state awal; tiket dan log demo dibersihkan.",
      );
      // Muat ulang seluruh data halaman agar konsisten.
      await load();
    } catch (err) {
      toast.error(
        "Reset gagal",
        err instanceof ApiClientError ? err.message : undefined,
      );
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1080px] px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pb-16 lg:pt-8">
      <PageHeader
        title="Simulasi Marketplace"
        subtitle="Portal Sengketa — kotak masuk tiket hasil submitDispute (webhook simulasi)."
        actions={
          <div className="hidden sm:block">
            <Button
              variant="outline"
              icon="refresh"
              onClick={() => setResetOpen(true)}
            >
              Reset Demo
            </Button>
          </div>
        }
      />

      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-softblue-line bg-softblue px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-2.5 text-[13.5px] font-semibold leading-6 text-body dark:text-slate-300">
          <Icon name="store" size={19} className="mt-0.5 shrink-0 text-primary" />
          Setiap sanggahan yang lolos approval gate dan submitDispute akan
          membuat satu tiket di sini. Data 100% sintetis dan tersimpan di
          browser ini.
        </p>
        <Button
          variant="outline"
          size="sm"
          icon="refresh"
          onClick={() => setResetOpen(true)}
          className="sm:hidden"
        >
          Reset Demo
        </Button>
      </div>

      {error && <ErrorState message={error} onRetry={() => void load()} />}

      {!error && submissions === null && (
        <div className="flex flex-col gap-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <Card key={i} className="p-6">
              <Skeleton className="h-7 w-48" />
              <Skeleton className="mt-3 h-5 w-72 max-w-full" />
              <Skeleton className="mt-4 h-20 w-full rounded-xl" />
            </Card>
          ))}
        </div>
      )}

      {!error && submissions !== null && submissions.length === 0 && (
        <EmptyState
          icon="inbox"
          title="Belum ada tiket sanggahan yang dikirim."
          description="Setujui draf sebuah kasus lalu tekan Kirim Sanggahan. Tiket baru akan langsung muncul di portal ini."
          action={
            <Link href="/cases">
              <Button iconRight="arrowRight">Buka Daftar Kasus</Button>
            </Link>
          }
        />
      )}

      {!error && submissions !== null && submissions.length > 0 && (
        <div className="flex flex-col gap-4">
          {submissions.map((s) => (
            <TicketCard key={s.id} submission={s} />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={resetOpen}
        onClose={() => !resetting && setResetOpen(false)}
        onConfirm={handleReset}
        loading={resetting}
        title="Reset seluruh demo?"
        description="Kelima kasus akan kembali ke state awal (OPEN, tanpa draf), seluruh tiket portal dan log aksi baru akan dihapus. Tindakan ini hanya memengaruhi data mock di browser ini."
        confirmLabel="Ya, reset demo"
        cancelLabel="Batal"
      />
    </div>
  );
}
