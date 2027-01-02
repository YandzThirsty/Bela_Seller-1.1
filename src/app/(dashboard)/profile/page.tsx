"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSession, logout } from "@/lib/api-client";
import { POLICY, DEMO_STORE } from "@/lib/mock-data";
import type { Session } from "@/lib/types";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { useToast } from "@/components/ui/Toast";

export default function ProfilePage() {
  const router = useRouter();
  const toast = useToast();
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    setSession(getSession());
  }, []);

  async function handleLogout() {
    await logout();
    toast.info("Kamu telah keluar dari mode demo.");
    router.replace("/login");
  }

  return (
    <div className="mx-auto w-full max-w-[860px] px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pb-16 lg:pt-8">
      <PageHeader title="Profil Toko" subtitle="Identitas demo dan kebijakan sengketa yang dipakai simulasi." />

      <Card className="overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-brand-800 via-primary to-brand-600 sm:h-28" />
        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-9 flex flex-wrap items-end justify-between gap-4">
            <span className="inline-flex h-[72px] w-[72px] items-center justify-center rounded-[22px] border-4 border-card bg-primary text-[24px] font-extrabold text-white shadow-float">
              TS
            </span>
            <div className="flex flex-wrap gap-2 pb-1">
              <Badge tone="brand">
                <Icon name="sparkles" size={14} />
                Mode Demo
              </Badge>
              <Badge tone="neutral">
                <Icon name="store" size={14} />
                Simulasi Marketplace
              </Badge>
            </div>
          </div>

          <div className="mt-3">
            <h2 className="text-[23px] font-extrabold tracking-tight text-ink">
              {DEMO_STORE.storeName}
            </h2>
            <p className="mt-0.5 text-[14px] font-semibold text-muted">
              {session?.email ?? DEMO_STORE.canonicalEmail}
            </p>
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <InfoItem icon="store" label="Nama Toko" value={DEMO_STORE.storeName} />
            <InfoItem
              icon="keyRound"
              label="Akun"
              value={session?.demo ? "Penjual Demo (sintetis)" : "Penjual"}
            />
            <InfoItem
              icon="clock"
              label="SLA Tanggapan/Pengembalian"
              value={`${POLICY.slaReturnHours} jam`}
            />
            <InfoItem
              icon="weight"
              label="Toleransi Selisih Berat"
              value={`± ${POLICY.maxWeightDiffGrams} gram`}
            />
            <InfoItem
              icon="clipboardCheck"
              label="Bukti Wajib"
              value={`${POLICY.requiredEvidence.length} jenis`}
            />
            <InfoItem
              icon="checkCircle"
              label="Ambang Kelengkapan Bukti"
              value={`${Math.round(POLICY.minPassRatio * 100)}%`}
            />
          </dl>

          <div className="mt-7 flex flex-col gap-2.5 border-t border-line pt-6 sm:flex-row">
            <Link href="/mock-marketplace" className="flex-1">
              <Button variant="outline" fullWidth icon="store">
                Portal Sengketa
              </Button>
            </Link>
            <Link href="/logs" className="flex-1">
              <Button variant="outline" fullWidth icon="history">
                Riwayat Aksi
              </Button>
            </Link>
            <Button
              variant="danger"
              icon="logout"
              onClick={handleLogout}
              className="w-full sm:w-auto sm:flex-none sm:px-6"
            >
              Keluar
            </Button>
          </div>
        </div>
      </Card>

      <Card className="mt-5 p-5 sm:p-6">
        <h3 className="flex items-center gap-2 text-[16.5px] font-extrabold text-ink">
          <Icon name="shieldCheck" size={20} className="text-primary" />
          Catatan Mode Demo
        </h3>
        <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-5 text-[13.5px] font-medium leading-6 text-muted">
          <li>Seluruh kasus, pembeli, resi, dan nominal adalah data sintetis.</li>
          <li>
            Perubahan (draf, approval, tiket, log) tersimpan di{" "}
            <span className="font-mono text-[12px]">localStorage</span> browser
            ini dengan kunci{" "}
            <span className="font-mono text-[12px]">
              belaseller_mock_state_v1
            </span>
            .
          </li>
          <li>Gunakan Reset Demo pada halaman Portal Sengketa untuk kembali ke kondisi awal.</li>
          <li>Agen hanya menyusun dan menandai kejanggalan; keputusan akhir tetap ada di tangan penjual.</li>
        </ul>
      </Card>
    </div>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: Parameters<typeof Icon>[0]["name"];
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-line bg-canvas/70 p-3.5">
      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
        <Icon name={icon} size={19} />
      </span>
      <div className="min-w-0">
        <dt className="text-[12px] font-bold text-muted">{label}</dt>
        <dd className="mt-0.5 text-[14.5px] font-extrabold text-ink">{value}</dd>
      </div>
    </div>
  );
}
