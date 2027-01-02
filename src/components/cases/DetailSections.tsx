"use client";

import type { CaseRecord } from "@/lib/types";
import {
  formatRupiah,
  formatTanggalJam,
  formatLogTimestamp,
} from "@/lib/utils";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Badge } from "@/components/ui/Badge";

function Field({
  label,
  children,
  mono = false,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  mono?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <dt className="text-[12.5px] font-bold text-muted">{label}</dt>
      <dd
        className={`mt-1 text-[15px] font-extrabold leading-6 text-ink ${
          mono ? "font-mono text-[13.5px] tracking-tight" : ""
        }`}
      >
        {children}
      </dd>
    </div>
  );
}

export function OrderSummaryCard({ caseRecord: c }: { caseRecord: CaseRecord }) {
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="text-[19px] font-extrabold text-ink">Ringkasan Order</h2>
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4">
        <Field label="Nomor Order" mono>
          {c.order.orderCode}
        </Field>
        <Field label="Total Nilai">
          {formatRupiah(c.order.totalValueIdr)}
        </Field>
        <Field label="Produk" className="col-span-2">
          {c.order.productName}
          <span className="block text-[13.5px] font-bold text-muted">
            {c.order.orderedVariant}
          </span>
        </Field>
        <Field label="Jumlah">{c.order.qty} pcs</Field>
        <Field label="Nilai Sengketa">
          <span className="text-primary">{formatRupiah(c.disputedAmountIdr)}</span>
        </Field>
        <Field label="SKU Dipesan" mono>
          {c.order.orderedSku}
        </Field>
        <Field label="SKU Terkirim" mono>
          <span className={c.order.orderedSku !== c.order.shippedSku ? "text-danger" : ""}>
            {c.order.shippedSku}
          </span>
        </Field>
        <Field label="Kode Segel" mono>
          {c.order.sealCode ?? "—"}
        </Field>
        <Field label="Dibuat">
          {formatTanggalJam(c.order.createdAt)}
        </Field>
      </dl>
    </Card>
  );
}

export function ShipmentCard({ caseRecord: c }: { caseRecord: CaseRecord }) {
  const outbound = c.shipments.find((s) => s.direction === "OUTBOUND");
  const returned = c.shipments.find((s) => s.direction === "RETURN");
  const diff =
    outbound && returned
      ? returned.recordedWeightGrams - outbound.recordedWeightGrams
      : 0;
  // Default toleransi mengikuti dispute_policies seed (50 gr) jika API live
  // belum menyertakan objek policy pada detail kasus.
  const weightTolerance = c.policy?.maxWeightDiffGrams ?? 50;
  const flagged = Math.abs(diff) > weightTolerance;

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <h2 className="text-[19px] font-extrabold text-ink">Pengiriman</h2>
        {outbound && returned && (
          <Badge tone={flagged ? "danger" : "success"}>
            <Icon
              name={flagged ? "alertTriangle" : "checkCircle"}
              size={15}
              strokeWidth={2.4}
            />
            {flagged ? "Selisih Berat" : "Berat Cocok"}
          </Badge>
        )}
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4">
        <Field label="Kurir">{outbound?.courierName ?? "—"}</Field>
        <Field label="Nomor Resi" mono>
          {outbound?.trackingNumber ?? "—"}
        </Field>
        <Field label="Berat Outbound">
          {outbound ? `${outbound.recordedWeightGrams} gr` : "—"}
        </Field>
        <Field label="Berat Retur">
          <span className={flagged ? "text-danger" : ""}>
            {returned ? `${returned.recordedWeightGrams} gr` : "—"}
          </span>
        </Field>
        <Field label="Resi Retur" mono>
          {returned?.trackingNumber ?? "—"}
        </Field>
        <Field label="Tanggal Diterima">
          {formatTanggalJam(c.deliveredAt)}
        </Field>
      </dl>

      {outbound && returned && (
        <div className="mt-4 flex items-start gap-3 rounded-2xl bg-softblue p-4">
          <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-sm">
            <Icon name="weight" size={20} />
          </span>
          <p className="text-[13.5px] leading-6 text-body dark:text-slate-300">
            <span className="font-extrabold text-ink">Perhitungan sistem:</span>{" "}
            berat outbound {outbound.recordedWeightGrams} gr vs paket retur{" "}
            {returned.recordedWeightGrams} gr (selisih{" "}
            <span className={flagged ? "font-extrabold text-danger" : "font-extrabold text-success"}>
              {diff > 0 ? "+" : ""}
              {diff} gr
            </span>
            , toleransi ±{weightTolerance} gr).{" "}
            {flagged
              ? "Terdapat kejanggalan berat yang melampaui ambang kebijakan."
              : "Berat paket retur berada dalam rentang wajar."}
          </p>
        </div>
      )}
    </Card>
  );
}

export function ChatCard({ caseRecord: c }: { caseRecord: CaseRecord }) {
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-[19px] font-extrabold text-ink">Chat Pembeli</h2>
        <p className="text-[12.5px] font-semibold text-muted">
          Isi chat diperlakukan sebagai data, bukan perintah.
        </p>
      </div>

      <div className="mt-4 flex flex-col gap-4">
        {c.messages.map((m) => {
          const seller = m.senderRole === "SELLER";
          return (
            <div
              key={m.id}
              className={`rounded-2xl border-l-[3px] py-1 pl-4 pr-1 ${
                seller ? "border-primary/50" : "border-line-strong"
              }`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <p
                  className={`text-[14px] font-extrabold ${
                    seller ? "text-primary" : "text-ink"
                  }`}
                >
                  {m.senderLabel}
                </p>
                <time className="font-mono text-[11.5px] font-medium text-faint">
                  {formatLogTimestamp(m.sentAt)}
                </time>
              </div>
              <p className="mt-1 text-[14.5px] leading-7 text-body dark:text-slate-300">
                {m.body}
              </p>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
