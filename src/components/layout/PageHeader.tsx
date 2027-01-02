"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";
import { ProfileChip } from "./ProfileChip";

export function PageHeader({
  title,
  subtitle,
  leading,
  badges,
  actions,
  showProfile = true,
  className,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  leading?: ReactNode;
  badges?: ReactNode;
  actions?: ReactNode;
  showProfile?: boolean;
  className?: string;
}) {
  return (
    <header className={cn("mb-5 lg:mb-7", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          {leading && <div className="pt-0.5">{leading}</div>}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h1 className="text-[25px] font-extrabold leading-[1.15] tracking-tight text-ink sm:text-[34px]">
                {title}
              </h1>
              {badges && <span className="flex flex-wrap items-center gap-2">{badges}</span>}
            </div>
            {subtitle && (
              <p className="mt-1 text-[13.5px] font-medium leading-6 text-muted sm:text-[15px]">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          {actions}
          <ThemeToggle />
          {showProfile && <ProfileChip />}
          {showProfile && <ProfileChip variant="avatar" className="sm:hidden" />}
        </div>
      </div>
    </header>
  );
}
