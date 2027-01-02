"use client";

import Link from "next/link";
import type { CaseRecord } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";
import { DeadlineBadge, StatusBadge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Feedback";
import { deriveViewStatus } from "./case-status";

export function CaseCard({ caseRecord }: { caseRecord: CaseRecord }) {
  const c = caseRecord;
  const viewStatus = deriveViewStatus(c);

  const topRight =
    viewStatus === "APPROVED" ? (
      <StatusBadge status="APPROVED" />
    ) : viewStatus === "SUBMITTED" ? (
      <StatusBadge status="SUBMITTED" />
    ) : viewStatus === "REJECTED" ? (
      <StatusBadge status="REJECTED" />
    ) : viewStatus === "RETURN_ACCEPTED" ? (
      <StatusBadge status="RETURN_ACCEPTED" />
    ) : (
      <DeadlineBadge deadlineAt={c.responseDeadlineAt} />
    );

  let bottomRight: React.ReactNode = <StatusBadge status={viewStatus} />;
  if (viewStatus === "APPROVED") {
    bottomRight = (
      <span className="shrink-0 text-[13.5px] font-extrabold text-success">
        Siap dikirim
      </span>
    );
  } else if (viewStatus === "SUBMITTED") {
    bottomRight = (
      <span className="shrink-0 text-[13.5px] font-bold text-muted">
        Terkirim
      </span>
    );
  } else if (viewStatus === "REJECTED") {
    bottomRight = (
      <span className="shrink-0 text-[13.5px] font-bold text-danger">
        Ditahan
      </span>
    );
  } else if (viewStatus === "RETURN_ACCEPTED") {
    bottomRight = (
      <span className="shrink-0 text-[13.5px] font-extrabold text-primary">
        Retur disetujui
      </span>
    );
  }

  return (
    <Link
      href={`/cases/${c.id}`}
      className={cn(
        "group block rounded-[22px] border border-line bg-card p-4 shadow-card transition-all duration-200",
        "hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_18px_40px_-20px_rgba(15,118,110,0.45)]",
        "focus-visible:-translate-y-0.5 sm:p-5",
      )}
    >
      <div className="flex items-start gap-3.5">
        <Avatar initials={c.order.buyerInitials} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2.5">
            <h3 className="min-w-0 text-[17.5px] font-extrabold leading-snug text-ink sm:text-[18px]">
              {c.reasonTitle}
            </h3>
            <div className="shrink-0 pt-0.5">{topRight}</div>
          </div>
          <p className="mt-0.5 font-mono text-[12.5px] font-medium tracking-tight text-muted">
            {c.order.orderCode}
          </p>
        </div>
      </div>

      <div className="my-3.5 h-px bg-line" />

      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 flex-1 line-clamp-2 text-[14.5px] font-medium leading-6 text-body sm:text-[15.5px]">
          {c.order.productName}
          <span className="text-muted"> — {c.order.orderedVariant}</span>
        </p>
        <div className="shrink-0 self-center">{bottomRight}</div>
      </div>
    </Link>
  );
}

export function CaseCardSkeleton() {
  return (
    <div className="rounded-[22px] border border-line bg-card p-5 shadow-card">
      <div className="flex items-start gap-3.5">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="flex-1">
          <div className="flex justify-between gap-3">
            <Skeleton className="h-5 w-40 max-w-[60%]" />
            <Skeleton className="h-7 w-20 rounded-full" />
          </div>
          <Skeleton className="mt-2 h-3.5 w-28" />
        </div>
      </div>
      <Skeleton className="my-4 h-px w-full" />
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-4 w-44 max-w-[60%]" />
        <Skeleton className="h-7 w-28 rounded-full" />
      </div>
    </div>
  );
}
