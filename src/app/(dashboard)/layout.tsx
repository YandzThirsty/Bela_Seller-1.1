"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { Icon } from "@/components/ui/Icon";
import { getSession } from "@/lib/api-client";
import type { Session } from "@/lib/types";

function AuthSplash() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-canvas">
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-[18px] bg-primary text-white animate-pulse-ring">
        <Icon name="shieldCheck" size={28} />
      </span>
      <p className="text-sm font-bold text-muted">Memuat ruang kerja…</p>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    const current = getSession();
    if (!current) {
      router.replace("/login");
      return;
    }
    setSession(current);
  }, [router]);

  // Sembunyikan bottom nav global pada halaman sub-alur (detail & draft),
  // karena halaman tersebut punya action bar sticky sendiri.
  const isSubFlow =
    /^\/cases\/[^/]+(\/draft)?\/?$/.test(pathname) ||
    /^\/cases\/[^/]+\/draft\/?$/.test(pathname);

  if (session === undefined || session === null) {
    return <AuthSplash />;
  }

  return (
    <div className="min-h-dvh bg-canvas">
      <Sidebar />
      <div className="lg:pl-[288px] xl:pl-[304px]">
        <div className="min-h-dvh">{children}</div>
      </div>
      {!isSubFlow && <MobileNav />}
    </div>
  );
}
