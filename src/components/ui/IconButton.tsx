"use client";

import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./Icon";

export function IconButton({
  icon,
  label,
  size = "md",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: IconName;
  label: string;
  size?: "sm" | "md";
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border border-line bg-card text-ink shadow-sm transition hover:bg-slate-50 active:scale-95 dark:hover:bg-white/5",
        size === "md" ? "h-11 w-11" : "h-9 w-9",
        className,
      )}
      {...props}
    >
      <Icon name={icon} size={size === "md" ? 21 : 17} />
    </button>
  );
}
