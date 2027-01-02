"use client";

import { useRef, useState, type DragEvent as ReactDragEvent } from "react";
import { uploadEvidence, ApiClientError } from "@/lib/api-client";
import type { EvidenceItem, EvidenceType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import { useToast } from "@/components/ui/Toast";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

const TYPE_OPTIONS: Array<{ value: EvidenceType; label: string }> = [
  { value: "PACKING_PHOTO", label: "Foto Kemasan" },
  { value: "SEAL_PHOTO", label: "Foto Segel" },
  { value: "COURIER_RECEIPT", label: "Resi / Dokumen" },
  { value: "CHAT_SCREENSHOT", label: "Tangkapan Chat" },
  { value: "PRODUCT_PHOTO", label: "Foto Produk/Label" },
  { value: "OTHER_IMAGE", label: "Bukti Lainnya" },
];

export function EvidenceUploader({
  caseId,
  onUploaded,
}: {
  caseId: string;
  onUploaded: (item: EvidenceItem) => void;
}) {
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [evidenceType, setEvidenceType] =
    useState<EvidenceType>("PACKING_PHOTO");
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);

  function validate(file: File): string | null {
    if (!ALLOWED.includes(file.type)) {
      return "Format tidak didukung. Gunakan JPEG, PNG, atau WebP.";
    }
    if (file.size > MAX_BYTES) {
      return "Ukuran file melebihi 5 MB. Kompres atau pilih file lain.";
    }
    return null;
  }

  async function handleFile(file: File | undefined | null) {
    if (!file || uploading) return;
    setError(null);
    const validationError = validate(file);
    if (validationError) {
      setError(validationError);
      toast.error("Bukti ditolak", validationError);
      return;
    }
    setUploading(true);
    try {
      const item = await uploadEvidence(caseId, file, { evidenceType });
      onUploaded(item);
      toast.success(
        "Bukti berhasil ditambahkan",
        `${item.caption} tersimpan pada sesi mock ini.`,
      );
      if (inputRef.current) inputRef.current.value = "";
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Unggahan gagal. Coba lagi.";
      setError(message);
      toast.error("Unggahan gagal", message);
    } finally {
      setUploading(false);
    }
  }

  function onDrop(e: ReactDragEvent<HTMLElement>) {
    e.preventDefault();
    setDragging(false);
    void handleFile(e.dataTransfer.files?.[0]);
  }

  return (
    <div className="rounded-2xl border border-dashed border-line-strong bg-card/60 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label
            htmlFor="evidence-type"
            className="mb-1.5 block text-[12.5px] font-extrabold text-ink"
          >
            Jenis bukti
          </label>
          <select
            id="evidence-type"
            value={evidenceType}
            onChange={(e) => setEvidenceType(e.target.value as EvidenceType)}
            className="h-11 w-full rounded-xl border border-line-strong/70 bg-card px-3 text-[14px] font-semibold text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          >
            {TYPE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            "flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 text-[14px] font-extrabold transition sm:flex-none sm:px-6",
            dragging
              ? "border-primary bg-primary-softer text-primary"
              : "border-primary/35 bg-primary-softer/50 text-primary hover:border-primary/60 hover:bg-primary-softer",
            uploading && "cursor-wait opacity-70",
          )}
        >
          {uploading ? (
            <span className="h-4.5 w-4.5 h-[18px] w-[18px] rounded-full border-2 border-primary/30 border-t-primary animate-spin-slow" />
          ) : (
            <Icon name="upload" size={18} />
          )}
          {uploading ? "Mengunggah…" : "Unggah / Seret foto bukti"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
      </div>
      <p className="mt-2 text-[12px] font-medium text-faint">
        JPEG, PNG, atau WebP · maksimal 5 MB. Pada mode mock, berkas dicatat di
        sesi browser ini (tidak dikirim ke server).
      </p>
      {error && (
        <p
          role="alert"
          className="mt-2 flex items-start gap-1.5 text-[12.5px] font-bold text-danger"
        >
          <Icon name="alertCircle" size={16} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
