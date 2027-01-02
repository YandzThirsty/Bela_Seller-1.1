"use client";

import type { CaseRecord } from "@/lib/types";
import { formatRupiah, getRemaining } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import { isDraftAwaitingReview } from "./case-status";

export function SummaryCards({ cases }: { cases: CaseRecord[] }) {
  const openCases = cases.filter((c) => c.status !== "DISPUTE_SUBMITTED");

  const nearest = openCases
    .map((c) => getRemaining(c.responseDeadlineAt))
    .sort((a, b) => a.ms - b.ms)[0];

  const draftCount = cases.filter((c) => isDraftAwaitingReview(c)).length;
  const impact = cases.reduce((sum, c) => sum + c.disputedAmountIdr, 0);

  const urgent = nearest ? nearest.overdue || nearest.urgent : false;

  return (
    <section
      aria-label="Ringkasan kasus"
      className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
    >
      <SummaryCard label="Kasus Terbuka">
        <p className="text-[26px] font-extrabold leading-none text-ink sm:text-[32px]">
          {openCases.length}
          <span className="ml-1.5 text-[15px] font-bold text-muted sm:text-[18px]">
            Kasus
          </span>
        </p>
      </SummaryCard>

      <SummaryCard label="Tenggat Terdekat">
        {nearest ? (
          <p
            className={`flex items-center gap-1.5 text-[22px] font-extrabold leading-none sm:text-[30px] ${
              urgent ? "text-danger" : "text-warning-ink"
            }`}
          >
            <Icon
              name="clock"
              size={24}
              strokeWidth={2.4}
              className={urgent ? "text-danger" : "text-warning"}
            />
            {nearest.overdue
              ? `Lewat ${nearest.labelHours} jam`
              : `Sisa ${nearest.labelHours} jam`}
          </p>
        ) : (
          <p className="text-[22px] font-extrabold text-muted">—</p>
        )}
      </SummaryCard>

      <SummaryCard label="Siap Ditinjau">
        <p className="text-[26px] font-extrabold leading-none text-primary sm:text-[32px]">
          {draftCount}
          <span className="ml-1.5 text-[15px] font-bold text-muted sm:text-[18px]">
            Draf
          </span>
        </p>
      </SummaryCard>

      <SummaryCard label="Dampak Retur">
        <p
          className="truncate text-[19px] font-extrabold leading-none text-ink sm:text-[24px]"
          title={formatRupiah(impact)}
        >
          {formatRupiah(impact)}
        </p>
      </SummaryCard>
    </section>
  );
}

function SummaryCard({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[20px] border border-line bg-card p-4 shadow-card sm:p-5">
      <p className="text-[12px] font-bold text-muted sm:text-[13.5px]">
        {label}
      </p>
      <div className="mt-2.5 sm:mt-3">{children}</div>
    </div>
  );
}

export function SummaryCardsSkeleton() {
  return (
    <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="rounded-[20px] border border-line bg-card p-4 shadow-card sm:p-5"
        >
          <div className="skeleton h-3.5 w-24" />
          <div className="skeleton mt-3 h-8 w-28" />
        </div>
      ))}
    </section>
  );
}
