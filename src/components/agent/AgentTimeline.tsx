"use client";

import type { AgentStep } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import { Skeleton } from "@/components/ui/Feedback";
import { AgentTimelineStep } from "./AgentTimelineStep";

export { AgentTimelineStep } from "./AgentTimelineStep";

export function AgentTimeline({
  steps,
  running = false,
  className,
}: {
  steps: AgentStep[];
  running?: boolean;
  className?: string;
}) {
  const showPending = running && steps.length === 0;

  return (
    <section className={cn("ds-card p-5 sm:p-6", className)}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-[19px] font-extrabold text-ink">Linimasa Agen</h2>
        {running && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-softer px-3 py-1 text-[12px] font-extrabold text-primary">
            <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
            Menjalankan
          </span>
        )}
      </div>

      {steps.length === 0 && !running && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line-strong px-5 py-10 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-muted">
            <Icon name="bot" size={24} />
          </span>
          <p className="max-w-[34ch] text-[13.5px] font-semibold leading-6 text-muted">
            Agen belum dijalankan. Tekan{" "}
            <span className="text-primary">Jalankan Agen</span> untuk memeriksa
            kasus dan menyusun draf.
          </p>
        </div>
      )}

      {showPending && (
        <ol className="flex flex-col">
          {Array.from({ length: 5 }).map((_, i) => (
            <li key={i} className="flex gap-3.5 pb-5 last:pb-0">
              <Skeleton className="h-11 w-11 shrink-0 rounded-full" />
              <div className="flex-1 pt-1">
                <Skeleton className="h-[18px] w-40 max-w-full" />
                <Skeleton className="mt-2 h-3.5 w-28" />
              </div>
            </li>
          ))}
        </ol>
      )}

      {steps.length > 0 && (
        <ol className="flex flex-col">
          {steps.map((step, idx) => (
            <AgentTimelineStep
              key={`${step.stepOrder}-${step.tool}`}
              step={step}
              last={idx === steps.length - 1}
            />
          ))}
          {running && (
            <li className="flex items-center gap-3 pt-1 text-[13px] font-bold text-primary">
              <span className="h-4 w-4 rounded-full border-2 border-primary/30 border-t-primary animate-spin-slow" />
              Menyusun langkah berikutnya…
            </li>
          )}
        </ol>
      )}
    </section>
  );
}
