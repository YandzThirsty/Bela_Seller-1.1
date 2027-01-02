import { cn } from "@/lib/utils";

export function Avatar({
  initials,
  size = "md",
  className,
}: {
  initials: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizes = {
    sm: "h-9 w-9 text-[12px]",
    md: "h-12 w-12 text-[15px]",
    lg: "h-14 w-14 text-[17px]",
  } as const;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-[#e9eefb] font-extrabold text-[#3d4c70] dark:bg-white/10 dark:text-brand-200",
        sizes[size],
        className,
      )}
    >
      {initials}
    </span>
  );
}
