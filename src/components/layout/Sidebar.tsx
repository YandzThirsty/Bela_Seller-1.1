"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "@/components/ui/Icon";

const NAV: Array<{ href: string; label: string; icon: IconName }> = [
  { href: "/cases", label: "Kasus Retur", icon: "folder" },
  { href: "/logs", label: "Riwayat Aksi", icon: "history" },
  { href: "/profile", label: "Profil Toko", icon: "user" },
];

export function Sidebar() {
  const pathname = usePathname();

  const isActive = (href: string): boolean =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[288px] flex-col border-r border-line bg-card px-5 py-7 lg:flex xl:w-[304px]">
      <Link href="/cases" className="flex items-center gap-3 px-1">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-[15px] bg-primary text-white shadow-[0_10px_22px_-8px_rgba(15,118,110,0.8)]">
          <Icon name="shieldCheck" size={27} strokeWidth={2.1} />
        </span>
        <span className="leading-tight">
          <span className="block text-[21px] font-extrabold tracking-tight text-ink">
            BelaSeller
          </span>
          <span className="block text-[12.5px] font-bold text-muted">
            Simulasi Marketplace
          </span>
        </span>
      </Link>

      <nav className="mt-9 flex flex-col gap-1.5" aria-label="Navigasi utama">
        {NAV.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3.5 rounded-2xl px-4 py-3 text-[15.5px] font-bold transition-all duration-150",
                active
                  ? "bg-brand-100/80 text-brand-800 shadow-[inset_0_0_0_1px_rgba(15,118,110,0.12)]"
                  : "text-[#3f4d5a] hover:bg-slate-100/80 hover:text-ink dark:text-slate-300 dark:hover:bg-white/5",
              )}
            >
              <Icon
                name={item.icon}
                size={22}
                strokeWidth={active ? 2.3 : 1.9}
                className={
                  active
                    ? "text-primary"
                    : "text-[#5b6b78] dark:text-slate-400"
                }
              />
              {item.label}
            </Link>
          );
        })}

        <Link
          href="/mock-marketplace"
          aria-current={isActive("/mock-marketplace") ? "page" : undefined}
          className={cn(
            "mt-2 flex items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-bold transition",
            isActive("/mock-marketplace")
              ? "text-primary"
              : "text-faint hover:text-primary",
          )}
        >
          <Icon name="store" size={16} />
          Portal Sengketa (Marketplace)
          <Icon name="arrowRight" size={14} />
        </Link>
      </nav>

      <div className="mt-auto">
        <div className="flex items-center gap-2.5 rounded-2xl border border-line bg-canvas px-4 py-3.5">
          <Icon name="shieldCheck" size={20} className="shrink-0 text-primary" />
          <p className="text-[13.5px] font-extrabold leading-5 text-ink">
            Kamu yang memutuskan.
          </p>
        </div>
      </div>
    </aside>
  );
}
