"use client";

import { Modal } from "./Modal";
import { Button } from "./Button";
import { Icon, type IconName } from "./Icon";

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Ya, lanjutkan",
  cancelLabel = "Batal",
  tone = "danger",
  icon = "alertTriangle",
  loading = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
  icon?: IconName;
  loading?: boolean;
}) {
  return (
    <Modal open={open} onClose={onClose} className="max-w-[460px] p-6 sm:p-7">
      <div className="flex flex-col gap-4">
        <span
          className={
            tone === "danger"
              ? "inline-flex h-13 w-13 items-center justify-center rounded-2xl bg-danger-soft p-3 text-danger w-fit"
              : "inline-flex items-center justify-center rounded-2xl bg-primary-soft p-3 text-primary w-fit"
          }
        >
          <Icon name={icon} size={26} />
        </span>
        <div>
          <h2 className="text-[20px] font-extrabold text-ink">{title}</h2>
          <p className="mt-1.5 text-[14.5px] leading-6 text-muted">
            {description}
          </p>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant={tone === "danger" ? "dangerSolid" : "primary"}
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
