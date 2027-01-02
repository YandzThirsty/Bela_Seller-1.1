"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "@/components/ui/Icon";

const ITEMS: Array<{ href: string; label: string; icon: IconName }> = [
  { href: "/cases", label: "Kasus", icon: "folder" },
  { href: "/logs", label: "Riwayat", icon: "history" },
  { href: "/profile", label: "Profil", icon: "user" },
];

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Navigasi bawah"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_28px_-18px_rgba(15,23,42,0.35)] backdrop-blur lg:hidden"
    >
      <div className="grid grid-cols-3">
        {ITEMS.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-col items-center gap-1 py-2.5 text-[11.5px] font-extrabold transition-colors",
                active
                  ? "text-primary"
                  : "text-[#6b7a88] dark:text-slate-400",
              )}
            >
              <Icon
                name={item.icon}
                size={23}
                strokeWidth={active ? 2.3 : 1.8}
              />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
