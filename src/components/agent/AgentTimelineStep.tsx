"use client";

import type { AgentStep } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "@/components/ui/Icon";
import { LogStatusBadge } from "@/components/ui/Badge";

function stepIcon(step: AgentStep): { name: IconName; classes: string } {
  if (step.status === "OK")
    return { name: "check", classes: "bg-success-soft text-success" };
  if (step.status === "WARN")
    return { name: "userCheck", classes: "bg-[#fbe4cb] text-[#9a5b13]" };
  if (step.status === "BLOCKED")
    return { name: "lock", classes: "bg-danger-soft text-danger" };
  return { name: "alertCircle", classes: "bg-danger-soft text-danger" };
}

export function AgentTimelineStep({
  step,
  last = false,
}: {
  step: AgentStep;
  last?: boolean;
}) {
  const meta = stepIcon(step);
  return (
    <li className="relative flex gap-3.5 pb-5 last:pb-0">
      {!last && (
        <span
          aria-hidden="true"
          className="absolute left-[21px] top-11 h-[calc(100%-34px)] w-px bg-line"
        />
      )}
      <span
        className={cn(
          "z-10 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
          meta.classes,
        )}
      >
        <Icon name={meta.name} size={21} strokeWidth={2.4} />
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[15.5px] font-extrabold leading-6 text-ink">
            {step.title}
          </h3>
          <LogStatusBadge status={step.status} />
        </div>
        <p className="mt-0.5 font-mono text-[12.5px] font-medium text-muted">
          {step.tool}
          {step.status === "WARN" && step.detail.includes("Versi")
            ? ` • ${step.detail.split("·")[0]?.trim() ?? ""}`
            : ""}
        </p>
        <p className="mt-1 text-[13px] leading-5 text-muted">{step.detail}</p>
        {step.durationMs > 0 && (
          <p className="mt-1 font-mono text-[11px] text-faint">
            {step.durationMs} ms
          </p>
        )}
      </div>
    </li>
  );
}
