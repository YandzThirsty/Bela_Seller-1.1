"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";

export function Modal({
  open,
  onClose,
  children,
  className,
  labelledBy,
  dismissable = true,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  labelledBy?: string;
  dismissable?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape" && dismissable) onClose();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose, dismissable]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
    >
      <div
        className="absolute inset-0 bg-[#334155]/55 backdrop-blur-[2px] animate-fade-in"
        onClick={() => dismissable && onClose()}
      />
      <div
        className={cn(
          "relative z-10 w-full max-w-[560px] animate-scale-in rounded-t-[28px] bg-card p-6 shadow-pop sm:rounded-[28px] sm:p-8",
          "max-h-[92dvh] overflow-y-auto scroll-thin",
          className,
        )}
      >
        {dismissable && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full text-muted transition hover:bg-slate-100 hover:text-ink dark:hover:bg-white/10"
          >
            <Icon name="x" size={20} />
          </button>
        )}
        {children}
      </div>
    </div>,
    document.body,
  );
}
