"use client";

import type { AgentLog } from "@/lib/types";
import { cn, formatLogTimestamp } from "@/lib/utils";
import { Icon, type IconName } from "@/components/ui/Icon";
import { LogStatusBadge } from "@/components/ui/Badge";

const actorMeta: Record<
  AgentLog["actor"],
  { label: string; icon: IconName; classes: string; labelClass: string }
> = {
  SELLER: {
    label: "Manusia",
    icon: "user",
    classes: "bg-brand-100 text-primary",
    labelClass: "text-primary",
  },
  AGENT: {
    label: "Agen",
    icon: "bot",
    classes: "bg-[#e7eefb] text-[#3d5a99] dark:bg-white/10 dark:text-brand-200",
    labelClass: "text-[#3d5a99] dark:text-brand-200",
  },
  SYSTEM: {
    label: "Sistem",
    icon: "database",
    classes: "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300",
    labelClass: "text-muted",
  },
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function PayloadView({
  label,
  payload,
}: {
  label: string;
  payload: Record<string, unknown>;
}) {
  const entries = Object.entries(payload);
  if (entries.length === 0) return null;
  return (
    <div>
      <p className="text-[14.5px] font-extrabold text-ink">{label}:</p>
      <dl className="mt-1 space-y-1">
        {entries.map(([key, value]) => (
          <div key={key} className="flex flex-wrap gap-x-2 text-[13.5px] leading-6">
            <dt className="font-mono text-[12px] font-semibold text-muted">
              {key}
            </dt>
            <dd className="min-w-0 break-words font-medium text-body dark:text-slate-300">
              {typeof value === "string"
                ? value
                : value === null
                  ? "—"
                  : JSON.stringify(value)}
            </dd>
          </div>
        ))}
      </dl>
      <details className="group mt-2">
        <summary className="cursor-pointer list-none text-[12px] font-extrabold text-primary hover:underline">
          Lihat JSON lengkap
        </summary>
        <pre className="scroll-thin mt-2 max-h-56 overflow-auto rounded-xl bg-[#0f172a] p-3.5 font-mono text-[11.5px] leading-5 text-slate-200">
          {JSON.stringify(payload, null, 2)}
        </pre>
      </details>
    </div>
  );
}

export function LogCard({ log }: { log: AgentLog }) {
  const meta = actorMeta[log.actor];
  const danger = log.status === "ERROR" || log.status === "BLOCKED";

  return (
    <article className="rounded-[22px] border border-line bg-card p-5 shadow-card transition hover:shadow-[0_16px_36px_-22px_rgba(15,23,42,0.4)] sm:p-6">
      <div className="flex items-start gap-3.5">
        <span
          className={cn(
            "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full",
            danger ? "bg-danger-soft text-danger" : meta.classes,
          )}
        >
          <Icon
            name={danger && log.status === "ERROR" ? "alertCircle" : meta.icon}
            size={23}
          />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className={cn("text-[15px] font-extrabold", meta.labelClass)}>
              {meta.label}
            </span>
            <time className="text-[13.5px] font-semibold text-muted">
              {formatLogTimestamp(log.createdAt)}
            </time>
            <div className="ml-auto">
              <LogStatusBadge status={log.status} />
            </div>
          </div>
          <h3 className="mt-1 text-[19px] font-extrabold leading-7 text-ink sm:text-[21px]">
            {log.title}
          </h3>
          <p className="mt-0.5 break-all font-mono text-[12.5px] font-medium text-muted">
            {log.actionName}
            {log.caseCode ? (
              <>
                <span className="mx-1.5 text-faint">•</span>
                {log.caseCode}
              </>
            ) : null}
            {log.executionMs > 0 && (
              <span className="ml-2 text-faint">{log.executionMs} ms</span>
            )}
          </p>
        </div>
      </div>

      {(isPlainObject(log.input) || isPlainObject(log.output)) && (
        <div className="mt-4 space-y-3.5 border-t border-line pt-4">
          {isPlainObject(log.input) && (
            <PayloadView label="Input" payload={log.input} />
          )}
          {isPlainObject(log.output) && (
            <PayloadView label="Output" payload={log.output} />
          )}
        </div>
      )}
    </article>
  );
}

export function LogCardSkeleton() {
  return (
    <div className="rounded-[22px] border border-line bg-card p-6 shadow-card">
      <div className="flex items-start gap-3.5">
        <div className="skeleton h-12 w-12 rounded-full" />
        <div className="flex-1">
          <div className="skeleton h-4 w-40" />
          <div className="skeleton mt-2.5 h-6 w-3/4" />
          <div className="skeleton mt-2 h-3.5 w-52" />
        </div>
      </div>
      <div className="skeleton mt-4 h-16 w-full rounded-xl" />
    </div>
  );
}
