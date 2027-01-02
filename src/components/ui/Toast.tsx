"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { cn, uid } from "@/lib/utils";
import { Icon, type IconName } from "./Icon";

type ToastTone = "success" | "error" | "info";

interface ToastItem {
  id: string;
  tone: ToastTone;
  title: string;
  description?: string;
}

interface ToastApi {
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const toneMeta: Record<
  ToastTone,
  { icon: IconName; classes: string; iconClasses: string }
> = {
  success: {
    icon: "checkCircle",
    classes: "border-success/25",
    iconClasses: "bg-success-soft text-success",
  },
  error: {
    icon: "alertCircle",
    classes: "border-danger/25",
    iconClasses: "bg-danger-soft text-danger",
  },
  info: {
    icon: "info",
    classes: "border-info/25",
    iconClasses: "bg-info-soft text-info",
  },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (tone: ToastTone, title: string, description?: string) => {
      const id = uid("toast");
      setToasts((prev) => [...prev.slice(-3), { id, tone, title, description }]);
      window.setTimeout(() => dismiss(id), 5200);
    },
    [dismiss],
  );

  const api = useMemo<ToastApi>(
    () => ({
      success: (t, d) => push("success", t, d),
      error: (t, d) => push("error", t, d),
      info: (t, d) => push("info", t, d),
    }),
    [push],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 top-3 z-[100] flex flex-col items-center gap-2 px-3 sm:top-5"
        aria-live="polite"
        aria-atomic="true"
      >
        {toasts.map((t) => {
          const meta = toneMeta[t.tone];
          return (
            <div
              key={t.id}
              role={t.tone === "error" ? "alert" : "status"}
              className={cn(
                "pointer-events-auto flex w-full max-w-[440px] items-start gap-3 rounded-2xl border bg-card/95 p-3.5 shadow-float backdrop-blur animate-toast-in",
                meta.classes,
              )}
            >
              <span
                className={cn(
                  "mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
                  meta.iconClasses,
                )}
              >
                <Icon name={meta.icon} size={19} strokeWidth={2.2} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[14.5px] font-extrabold leading-5 text-ink">
                  {t.title}
                </p>
                {t.description && (
                  <p className="mt-0.5 text-[13px] leading-5 text-muted">
                    {t.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="Tutup notifikasi"
                className="rounded-full p-1.5 text-faint transition hover:bg-slate-100 hover:text-ink"
              >
                <Icon name="x" size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    // Fallback agar pemanggilan tidak crash jika provider lupa dipasang.
    return {
      success: (t) => console.info("[toast:success]", t),
      error: (t, d) => console.error("[toast:error]", t, d),
      info: (t) => console.info("[toast:info]", t),
    };
  }
  return ctx;
}
