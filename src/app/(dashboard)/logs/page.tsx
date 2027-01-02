"use client";

import { useEffect, useMemo, useState } from "react";
import { getLogs } from "@/lib/api-client";
import type { AgentLog, LogActor } from "@/lib/types";
import { PageHeader } from "@/components/layout/PageHeader";
import { LogCard, LogCardSkeleton } from "@/components/agent/LogCard";
import { EmptyState, ErrorState } from "@/components/ui/Feedback";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";

type Filter = "ALL" | "AGENT" | "HUMAN";

const FILTERS: Array<{ key: Filter; label: string; actor?: LogActor }> = [
  { key: "ALL", label: "Semua" },
  { key: "AGENT", label: "Agen", actor: "AGENT" },
  { key: "HUMAN", label: "Manusia", actor: "SELLER" },
];

export default function LogsPage() {
  const [logs, setLogs] = useState<AgentLog[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("ALL");

  useEffect(() => {
    let active = true;
    getLogs()
      .then((data) => active && setLogs(data))
      .catch((err: unknown) => {
        if (active)
          setError(err instanceof Error ? err.message : "Gagal memuat log.");
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (!logs) return [];
    if (filter === "AGENT") return logs.filter((l) => l.actor === "AGENT");
    if (filter === "HUMAN") return logs.filter((l) => l.actor === "SELLER");
    return logs;
  }, [logs, filter]);

  const counts = useMemo(() => {
    return {
      ALL: logs?.length ?? 0,
      AGENT: logs?.filter((l) => l.actor === "AGENT").length ?? 0,
      HUMAN: logs?.filter((l) => l.actor === "SELLER").length ?? 0,
    };
  }, [logs]);

  return (
    <div className="mx-auto w-full max-w-[980px] px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pb-16 lg:pt-8">
      <PageHeader
        title="Riwayat Aksi"
        subtitle="Semua langkah agen & keputusanmu tercatat transparan."
      />

      {/* Filter chip */}
      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              aria-pressed={active}
              className={cn(
                "inline-flex h-11 items-center gap-2 rounded-full border-2 px-5 text-[14.5px] font-extrabold transition active:scale-[0.98]",
                active
                  ? "border-primary bg-primary text-white shadow-[0_8px_20px_-8px_rgba(15,118,110,0.8)]"
                  : "border-line bg-card text-body hover:border-primary/35 hover:text-primary",
              )}
            >
              {f.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 font-mono text-[11px]",
                  active ? "bg-white/20 text-white" : "bg-slate-100 text-muted",
                )}
              >
                {counts[f.key]}
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <ErrorState
          title="Log tidak dapat dimuat"
          message={error}
          onRetry={() => window.location.reload()}
        />
      )}

      {!error && logs === null && (
        <div className="flex flex-col gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <LogCardSkeleton key={i} />
          ))}
        </div>
      )}

      {!error && logs !== null && filtered.length === 0 && (
        <EmptyState
          icon="history"
          title={
            filter === "ALL"
              ? "Belum ada aksi tercatat"
              : `Belum ada log ${filter === "AGENT" ? "agen" : "manusia"}`
          }
          description={
            filter === "ALL"
              ? "Jalankan agen pada sebuah kasus atau setujui draf; setiap langkah tool call dan keputusan akan muncul di sini."
              : "Coba filter lain, atau jalankan alur investigasi terlebih dahulu."
          }
          action={
            filter !== "ALL" ? (
              <Button variant="outline" onClick={() => setFilter("ALL")}>
                <Icon name="filter" size={16} />
                Tampilkan Semua
              </Button>
            ) : undefined
          }
        />
      )}

      {!error && filtered.length > 0 && (
        <div className="stagger flex flex-col gap-4">
          {filtered.map((log) => (
            <LogCard key={log.id} log={log} />
          ))}
        </div>
      )}
    </div>
  );
}
