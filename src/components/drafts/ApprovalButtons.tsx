"use client";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

export interface ApprovalButtonsProps {
  version: number;
  approved: boolean;
  rejected: boolean;
  editing: boolean;
  saving?: boolean;
  approving?: boolean;
  rejecting?: boolean;
  submitting?: boolean;
  onReject: () => void;
  onEdit: () => void;
  onApprove: () => void;
  onSubmit: () => void;
}

/**
 * Bar aksi sticky: Tolak / Ubah / Setujui / Kirim.
 * Kirim hanya aktif apabila approval untuk versi draf saat ini ADA.
 */
export function ApprovalButtons({
  version,
  approved,
  rejected,
  editing,
  saving = false,
  approving = false,
  rejecting = false,
  submitting = false,
  onReject,
  onEdit,
  onApprove,
  onSubmit,
}: ApprovalButtonsProps) {
  const anyBusy = saving || approving || rejecting || submitting;

  const hint = editing
    ? "Perubahan belum disimpan — simpan untuk membuat versi baru."
    : approved
      ? `Versi ${version} sudah disetujui. Sanggahan siap dikirim.`
      : rejected
        ? "Draf ditolak. Kasus ditahan — ubah draf untuk revisi."
        : "Jika draf diubah, persetujuan versi sebelumnya batal.";

  return (
    <div className="sticky bottom-[max(10px,env(safe-area-inset-bottom))] z-30 mt-7">
      <div className="rounded-2xl border border-line bg-card/95 p-3 shadow-float backdrop-blur sm:p-4">
        <p
          className={cn(
            "flex items-center justify-center gap-1.5 px-1 pb-2.5 text-center text-[12.5px] font-bold leading-5 sm:pb-3 sm:text-left sm:text-[13.5px]",
            rejected ? "text-danger" : approved ? "text-success" : "text-muted",
          )}
        >
          {approved && <Icon name="checkCircle" size={16} />}
          {hint}
        </p>

        <div className="grid grid-cols-[1fr_1fr_1.35fr] gap-2.5 sm:flex sm:items-center sm:justify-end sm:gap-3">
          <Button
            variant="danger"
            disabled={anyBusy}
            onClick={onReject}
          >
            Tolak
          </Button>
          <Button
            variant="outline"
            icon="edit"
            disabled={anyBusy}
            onClick={onEdit}
          >
            Ubah
          </Button>
          <Button
            icon="check"
            loading={approving}
            disabled={anyBusy && !approving}
            onClick={onApprove}
          >
            Setujui
          </Button>
        </div>

        <Button
          variant="success"
          size="lg"
          fullWidth
          className="mt-2.5"
          icon={approved ? "send" : "lock"}
          loading={submitting}
          disabled={!approved || anyBusy}
          onClick={onSubmit}
        >
          {submitting
            ? "Mengirim…"
            : approved
              ? "Kirim Sanggahan"
              : "Kirim Sanggahan (setujui dulu)"}
        </Button>
      </div>
    </div>
  );
}
