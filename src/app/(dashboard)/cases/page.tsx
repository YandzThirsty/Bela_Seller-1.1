"use client";

import { useCallback, useEffect, useState } from "react";
import { getCases } from "@/lib/api-client";
import type { CaseRecord } from "@/lib/types";
import { PageHeader } from "@/components/layout/PageHeader";
import { CaseCard, CaseCardSkeleton } from "@/components/cases/CaseCard";
import {
  SummaryCards,
  SummaryCardsSkeleton,
} from "@/components/cases/SummaryCards";
import { EmptyState, ErrorState } from "@/components/ui/Feedback";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

type LoadState =
  | { status: "loading" }
  | { status: "success"; cases: CaseRecord[] }
  | { status: "error"; message: string };

export default function CasesPage() {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  const load = useCallback(async () => {
    setState((prev) =>
      prev.status === "success" ? prev : { status: "loading" },
    );
    try {
      const cases = await getCases();
      setState({ status: "success", cases });
    } catch (err) {
      setState({
        status: "error",
        message:
          err instanceof Error
            ? err.message
            : "Gagal memuat daftar kasus. Coba lagi.",
      });
    }
  }, []);

  useEffect(() => {
    let active = true;
    getCases()
      .then((cases) => {
        if (active) setState({ status: "success", cases });
      })
      .catch((err: unknown) => {
        if (active)
          setState({
            status: "error",
            message:
              err instanceof Error ? err.message : "Gagal memuat kasus.",
          });
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pb-16 lg:pt-8">
      <PageHeader
        title="Kasus Retur"
        subtitle="Pilih kasus untuk memeriksa bukti dan meninjau draf sanggahan."
      />

      {state.status === "loading" && (
        <div className="flex flex-col gap-5">
          <SummaryCardsSkeleton />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <CaseCardSkeleton key={i} />
            ))}
          </div>
        </div>
      )}

      {state.status === "error" && (
        <ErrorState
          title="Kasus tidak dapat dimuat"
          message={state.message}
          onRetry={load}
        />
      )}

      {state.status === "success" && state.cases.length === 0 && (
        <EmptyState
          icon="folder"
          title="Belum ada kasus retur"
          description="Kasus baru dari marketplace akan muncul di sini. Untuk demo, jalankan Reset Demo pada halaman Portal Sengketa."
          action={
            <Button variant="outline" onClick={load}>
              <Icon name="refresh" size={17} />
              Muat ulang
            </Button>
          }
        />
      )}

      {state.status === "success" && state.cases.length > 0 && (
        <>
          <SummaryCards cases={state.cases} />

          <div className="mb-3.5 mt-8 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-[19px] font-extrabold text-ink">
                Daftar Kasus
              </h2>
              <p className="text-[13px] font-semibold text-muted">
                {state.cases.length} kasus · urut berdasarkan tenggat terdekat
              </p>
            </div>
          </div>

          <div className="stagger grid grid-cols-1 gap-4 lg:grid-cols-2">
            {[...state.cases]
              .sort(
                (a, b) =>
                  new Date(a.responseDeadlineAt).getTime() -
                  new Date(b.responseDeadlineAt).getTime(),
              )
              .map((c) => (
                <CaseCard key={c.id} caseRecord={c} />
              ))}
          </div>
        </>
      )}
    </div>
  );
}
