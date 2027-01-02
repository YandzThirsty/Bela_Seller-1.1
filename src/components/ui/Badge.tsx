import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { getRemaining } from "@/lib/utils";
import type {
  CaseViewStatus,
  LogStatus,
  Reliability,
  RuleStatus,
} from "@/lib/types";
import { Icon } from "./Icon";

type Tone =
  | "neutral"
  | "brand"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "peach";

const tones: Record<Tone, string> = {
  neutral: "bg-[#e7edfc] text-[#3d4c70] dark:bg-white/10 dark:text-slate-200",
  brand: "bg-brand-100 text-brand-800",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning-ink",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
  peach: "bg-[#fbe4cb] text-[#9a5b13]",
};

export function Badge({
  tone = "neutral",
  icon,
  children,
  className,
  title,
}: {
  tone?: Tone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  title?: string;
}) {
  return (
    <span
      title={title}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-extrabold leading-5 whitespace-nowrap",
        tones[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}

const caseStatusMeta: Record<
  CaseViewStatus,
  { label: string; tone: Tone; icon?: "checkCircle" }
> = {
  OPEN: { label: "Open", tone: "neutral" },
  AWAITING_EVIDENCE: { label: "Awaiting Evidence", tone: "peach" },
  EVIDENCE_REQUESTED: { label: "Evidence Requested", tone: "peach" },
  DRAFT_READY: { label: "Draft Ready", tone: "brand" },
  APPROVED: { label: "Approved", tone: "success", icon: "checkCircle" },
  SUBMITTED: { label: "Submitted", tone: "neutral" },
  RETURN_ACCEPTED: { label: "Return Accepted", tone: "brand" },
  REJECTED: { label: "Ditolak", tone: "danger" },
};

export function StatusBadge({
  status,
  className,
}: {
  status: CaseViewStatus;
  className?: string;
}) {
  const meta = caseStatusMeta[status];
  return (
    <Badge tone={meta.tone} className={className}>
      {meta.icon && <Icon name={meta.icon} size={15} strokeWidth={2.4} />}
      {meta.label}
    </Badge>
  );
}

export function DeadlineBadge({
  deadlineAt,
  className,
  now,
}: {
  deadlineAt: string;
  className?: string;
  now?: number;
}) {
  const r = getRemaining(deadlineAt, now);
  const tone: Tone = r.overdue || r.urgent ? "danger" : "peach";
  return (
    <Badge tone={tone} className={className} title={`Tenggat ${deadlineAt}`}>
      <Icon
        name="clock"
        size={15}
        strokeWidth={2.3}
        className={r.overdue || r.urgent ? "text-danger" : "text-[#b45309]"}
      />
      {r.overdue ? r.label : r.label}
    </Badge>
  );
}

const reliabilityMeta: Record<Reliability, { label: string; tone: Tone }> = {
  KUAT: { label: "Kuat", tone: "success" },
  SEDANG: { label: "Sedang", tone: "peach" },
  LEMAH: { label: "Lemah", tone: "neutral" },
};

export function ReliabilityBadge({ level }: { level: Reliability }) {
  const meta = reliabilityMeta[level];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

const ruleMeta: Record<
  RuleStatus,
  { label: string; tone: Tone; icon: "checkCircle" | "alertTriangle" | "alertCircle" | "x" }
> = {
  PASS: { label: "PASS", tone: "success", icon: "checkCircle" },
  FLAG: { label: "FLAG", tone: "warning", icon: "alertTriangle" },
  MISSING: { label: "MISSING", tone: "danger", icon: "alertCircle" },
  SELLER_ERR: { label: "SELLER ERR", tone: "danger", icon: "x" },
};

export function RuleStatusBadge({ status }: { status: RuleStatus }) {
  const meta = ruleMeta[status];
  return (
    <Badge tone={meta.tone} className="tracking-wide">
      <Icon name={meta.icon} size={14} strokeWidth={2.5} />
      {meta.label}
    </Badge>
  );
}

const logMeta: Record<LogStatus, { label: string; tone: Tone }> = {
  OK: { label: "Berhasil", tone: "success" },
  WARN: { label: "Perlu Manusia", tone: "peach" },
  BLOCKED: { label: "Diblokir", tone: "danger" },
  ERROR: { label: "Gagal", tone: "danger" },
};

export function LogStatusBadge({ status }: { status: LogStatus }) {
  const meta = logMeta[status];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export function ActionTypeBadge({ action }: { action: string }) {
  const map: Record<string, { label: string; tone: Tone }> = {
    CONTEST_DISPUTE: { label: "Ajukan Sanggahan", tone: "brand" },
    REQUEST_MORE_EVIDENCE: { label: "Minta Bukti", tone: "warning" },
    ACCEPT_RETURN: { label: "Terima Retur", tone: "info" },
  };
  const meta = map[action] ?? { label: action, tone: "neutral" as Tone };
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}
