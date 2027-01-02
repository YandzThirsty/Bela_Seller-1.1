"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSession } from "@/lib/api-client";
import { Icon } from "@/components/ui/Icon";

export default function HomePage() {
  const router = useRouter();
  const [phase, setPhase] = useState<"checking" | "redirecting">("checking");

  useEffect(() => {
    const session = getSession();
    setPhase("redirecting");
    router.replace(session ? "/cases" : "/login");
  }, [router]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-canvas px-6 text-center">
      <span className="inline-flex h-16 w-16 items-center justify-center rounded-[20px] bg-primary text-white shadow-[0_18px_40px_-14px_rgba(15,118,110,0.9)] animate-pulse-ring">
        <Icon name="shieldCheck" size={34} />
      </span>
      <div>
        <p className="text-2xl font-extrabold tracking-tight text-ink">
          BelaSeller
        </p>
        <p className="mt-1 text-sm font-semibold text-muted">
          {phase === "checking" ? "Memeriksa sesi…" : "Mengalihkan…"}
        </p>
      </div>
    </main>
  );
}
