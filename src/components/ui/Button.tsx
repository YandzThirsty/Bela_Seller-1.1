"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./Icon";

type Variant =
  | "primary"
  | "outline"
  | "danger"
  | "dangerSolid"
  | "success"
  | "ghost"
  | "soft"
  | "dark";
type Size = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: IconName;
  iconRight?: IconName;
  fullWidth?: boolean;
}

const base =
  "inline-flex items-center justify-center gap-2 font-bold rounded-xl transition-all duration-150 select-none whitespace-nowrap disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-[0.98]";

const variants: Record<Variant, string> = {
  primary:
    "bg-primary text-white shadow-[0_6px_16px_-6px_rgba(15,118,110,0.55)] hover:bg-primary-hover disabled:bg-[#9fc9c3] disabled:shadow-none disabled:text-white/90",
  outline:
    "border-2 border-primary/25 bg-card text-primary hover:border-primary/50 hover:bg-primary-softer disabled:text-faint disabled:border-line disabled:bg-card",
  danger:
    "bg-danger-soft text-danger hover:bg-[#fbd5d5] disabled:opacity-60",
  dangerSolid:
    "bg-danger text-white hover:bg-[#991b1b] disabled:opacity-60",
  success:
    "bg-success text-white hover:bg-[#166534] disabled:opacity-60",
  ghost: "text-muted hover:bg-slate-100 hover:text-ink dark:hover:bg-white/5",
  soft: "bg-primary-soft text-primary-strong hover:bg-brand-200/70 disabled:opacity-60",
  dark: "bg-ink text-white hover:bg-slate-800",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-[13px]",
  md: "h-12 px-5 text-[15px]",
  lg: "h-[52px] px-7 text-base",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      icon,
      iconRight,
      fullWidth,
      children,
      disabled,
      ...props
    },
    ref,
  ) {
    return (
      <button
        ref={ref}
        className={cn(
          base,
          variants[variant],
          sizes[size],
          fullWidth && "w-full",
          className,
        )}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <span
            className="h-[1.15em] w-[1.15em] rounded-full border-2 border-current border-t-transparent animate-spin-slow"
            aria-hidden="true"
          />
        ) : (
          icon && <Icon name={icon} size={size === "sm" ? 17 : 19} />
        )}
        {children}
        {!loading && iconRight && (
          <Icon name={iconRight} size={size === "sm" ? 16 : 18} />
        )}
      </button>
    );
  },
);
