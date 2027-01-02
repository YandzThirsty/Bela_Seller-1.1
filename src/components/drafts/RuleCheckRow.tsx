"use client";

import type { RuleCheck } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "@/components/ui/Icon";
import { RuleStatusBadge } from "@/components/ui/Badge";

const iconFor: Record<RuleCheck["status"], IconName> = {
  PASS: "checkCircle",
  FLAG: "alertTriangle",
  MISSING: "alertCircle",
  SELLER_ERR: "x",
};

const iconClasses: Record<RuleCheck["status"], string> = {
  PASS: "bg-success-soft text-success",
  FLAG: "bg-warning-soft text-warning-ink",
  MISSING: "bg-danger-soft text-danger",
  SELLER_ERR: "bg-danger-soft text-danger",
};

export function RuleCheckRow({ check }: { check: RuleCheck }) {
  return (
    <div className="flex items-start gap-3.5 rounded-2xl border border-line bg-card p-4 transition hover:border-primary/20 sm:p-4.5">
      <span
        className={cn(
          "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
          iconClasses[check.status],
        )}
      >
        <Icon name={iconFor[check.status]} size={20} strokeWidth={2.3} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[14.5px] font-extrabold text-ink sm:text-[15.5px]">
            {check.label}
          </p>
          <RuleStatusBadge status={check.status} />
        </div>
        <p className="mt-1 text-[13.5px] leading-6 text-body dark:text-slate-300">
          {check.detail}
        </p>
        <p className="mt-1.5 font-mono text-[11px] font-medium text-faint">
          {check.code} · {check.source}
        </p>
      </div>
    </div>
  );
}

export function RuleCheckList({ checks }: { checks: RuleCheck[] }) {
  return (
    <div className="flex flex-col gap-2.5">
      {checks.map((check) => (
        <RuleCheckRow key={check.code} check={check} />
      ))}
    </div>
  );
}
