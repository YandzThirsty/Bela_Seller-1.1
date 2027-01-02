"use client";

import { useEffect, useState } from "react";
import { getSession } from "@/lib/api-client";
import type { Session } from "@/lib/types";
import { cn, initialsOf } from "@/lib/utils";

export function ProfileChip({
  variant = "pill",
  className,
}: {
  variant?: "pill" | "avatar";
  className?: string;
}) {
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    setSession(getSession());
  }, []);

  const name = session?.storeName ?? "Toko Sari Busana";
  const initials = initialsOf(name);

  if (variant === "avatar") {
    return (
      <span
        aria-label={name}
        className={cn(
          "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-[15px] font-extrabold text-white shadow-[0_6px_16px_-6px_rgba(15,118,110,0.7)]",
          className,
        )}
      >
        {initials}
      </span>
    );
  }

  return (
    <span
      className={cn(
        "hidden items-center gap-2.5 rounded-full border border-line bg-card py-1.5 pl-1.5 pr-4 shadow-sm sm:inline-flex",
        className,
      )}
    >
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-[12px] font-extrabold text-white">
        {initials}
      </span>
      <span className="max-w-[180px] truncate text-[14px] font-extrabold text-ink">
        {name}
      </span>
    </span>
  );
}
