"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Input";
import { Icon } from "@/components/ui/Icon";

export interface ApprovalSummary {
  version: number;
  orderCode: string;
  findingsCount: number;
  evidenceCount: number;
  chronologyCount: number;
}

export function ApprovalModal({
  open,
  summary,
  loading = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  summary: ApprovalSummary | null;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (open) setConfirmed(false);
  }, [open, summary?.version]);

  return (
    <Modal open={open} onClose={onCancel} labelledBy="approval-title">
      <div className="flex items-start gap-4 pr-8">
        <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-100 text-primary">
          <Icon name="shieldCheck" size={28} strokeWidth={2.1} />
        </span>
        <h2
          id="approval-title"
          className="pt-1.5 text-[24px] font-extrabold leading-tight tracking-tight text-ink sm:text-[28px]"
        >
          Setujui draf versi {summary?.version ?? "?"}?
        </h2>
      </div>

      {summary && (
        <p className="mt-5 text-[15.5px] leading-8 text-body dark:text-slate-300">
          Ringkasan kronologi pengiriman, {summary.findingsCount} temuan
          berbasis bukti, dan {summary.evidenceCount} lampiran untuk pesanan{" "}
          <span className="font-mono text-[14px] font-bold text-ink">
            {summary.orderCode}
          </span>{" "}
          akan ditandai siap dikirim.
        </p>
      )}

      <div className="mt-6">
        <Checkbox
          id="approval-confirm"
          checked={confirmed}
          onChange={setConfirmed}
          label="Saya sudah meninjau bukti dan kronologi."
        />
      </div>

      <div className="mt-4 flex items-start gap-2.5 text-[13.5px] font-semibold leading-6 text-muted">
        <Icon name="info" size={19} className="mt-0.5 shrink-0 text-primary" />
        <p>
          Persetujuan ini hanya berlaku untuk versi draf ini. Kamu yang
          memutuskan.
        </p>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-3">
        <Button variant="outline" size="lg" onClick={onCancel} disabled={loading}>
          Batal
        </Button>
        <Button
          size="lg"
          onClick={onConfirm}
          disabled={!confirmed}
          loading={loading}
        >
          Setujui
        </Button>
      </div>
    </Modal>
  );
}
