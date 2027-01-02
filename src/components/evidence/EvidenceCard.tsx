"use client";

import type { EvidenceItem } from "@/lib/types";
import { cn, formatBytes } from "@/lib/utils";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ReliabilityBadge } from "@/components/ui/Badge";

function evidenceIcon(e: EvidenceItem): IconName {
  if (e.mimeType.startsWith("image/")) return "image";
  if (e.mimeType.includes("pdf")) return "fileText";
  if (e.mimeType.startsWith("video/")) return "play";
  if (e.evidenceType === "CHAT_SCREENSHOT") return "chat";
  if (e.evidenceType === "COURIER_RECEIPT") return "fileText";
  return "file";
}

function fileName(path: string): string {
  const parts = path.split("/");
  return parts[parts.length - 1] || path;
}

export function EvidenceCard({
  evidence,
  className,
}: {
  evidence: EvidenceItem;
  className?: string;
}) {
  const icon = evidenceIcon(evidence);
  return (
    <div
      className={cn(
        "flex items-center gap-3.5 rounded-2xl border border-softblue-line/70 bg-softblue/70 p-3.5 transition hover:border-primary/25 hover:bg-softblue sm:p-4",
        className,
      )}
    >
      <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-card text-primary shadow-sm">
        {evidence.previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={evidence.previewUrl}
            alt={evidence.caption}
            className="h-full w-full object-cover"
          />
        ) : (
          <Icon name={icon} size={23} />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p
          className="truncate text-[14px] font-extrabold text-ink sm:text-[14.5px]"
          title={fileName(evidence.storagePath)}
        >
          {fileName(evidence.storagePath)}
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] font-medium text-muted">
          <span className="truncate">{evidence.caption}</span>
          <span className="text-faint">·</span>
          <span className="shrink-0">{formatBytes(evidence.fileSize)}</span>
        </p>
      </div>
      <ReliabilityBadge level={evidence.reliability} />
    </div>
  );
}
