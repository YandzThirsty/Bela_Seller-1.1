"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./Button";
import { Icon, type IconName } from "./Icon";

export function Spinner({
  size = 22,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-block animate-spin-slow rounded-full border-[2.5px] border-current border-t-transparent text-primary",
        className,
      )}
      style={{ width: size, height: size }}
      aria-label="Memuat"
      role="status"
    />
  );
}

export function LoadingBlock({
  label = "Memuat data…",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-card/60 px-6 py-14 text-center",
        className,
      )}
      role="status"
      aria-live="polite"
    >
      <Spinner size={30} />
      <p className="text-sm font-semibold text-muted">{label}</p>
    </div>
  );
}

export function EmptyState({
  icon = "inbox",
  title,
  description,
  action,
  className,
}: {
  icon?: IconName;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line-strong bg-card/70 px-6 py-14 text-center",
        className,
      )}
    >
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-softer text-primary">
        <Icon name={icon} size={28} />
      </span>
      <div>
        <h3 className="text-[17px] font-extrabold text-ink">{title}</h3>
        {description && (
          <p className="mx-auto mt-1 max-w-[420px] text-[14px] leading-6 text-muted">
            {description}
          </p>
        )}
      </div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Terjadi kesalahan",
  message,
  onRetry,
  retryLabel = "Coba lagi",
  className,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-2xl border border-danger/25 bg-danger-soft/60 px-6 py-12 text-center",
        className,
      )}
    >
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-danger-soft text-danger">
        <Icon name="alertCircle" size={28} />
      </span>
      <div>
        <h3 className="text-[17px] font-extrabold text-danger">{title}</h3>
        <p className="mx-auto mt-1 max-w-[460px] text-[14px] leading-6 text-[#7f1d1d]">
          {message ?? "Gagal memuat data. Periksa koneksi lalu coba lagi."}
        </p>
      </div>
      {onRetry && (
        <Button variant="dangerSolid" size="sm" onClick={onRetry} className="mt-1">
          <Icon name="refresh" size={16} />
          {retryLabel}
        </Button>
      )}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton", className)} aria-hidden="true" />;
}
