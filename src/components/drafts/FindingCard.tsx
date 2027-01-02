"use client";

import type { DraftFinding } from "@/lib/types";
import { ReliabilityBadge } from "@/components/ui/Badge";

export function FindingCard({ finding }: { finding: DraftFinding }) {
  return (
    <article className="rounded-2xl bg-softblue p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[14px] font-extrabold text-ink sm:text-[15px]">
          Sumber: {finding.source}
        </p>
        <ReliabilityBadge level={finding.reliability} />
      </div>
      <p className="mt-2 text-[14.5px] leading-7 text-body dark:text-slate-300">
        {finding.text}
      </p>
    </article>
  );
}
