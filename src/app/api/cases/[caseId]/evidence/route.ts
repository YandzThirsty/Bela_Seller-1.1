import { handleRoute, HttpError, jsonData } from "@/server/http";
import { addEvidence } from "@/server/mock-store";
import type { EvidenceType } from "@/lib/types";

export const dynamic = "force-dynamic";

interface Ctx {
  params: Promise<{ caseId: string }>;
}

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;
const EVIDENCE_TYPES: EvidenceType[] = [
  "PACKING_PHOTO",
  "SEAL_PHOTO",
  "COURIER_RECEIPT",
  "CHAT_SCREENSHOT",
  "RETURN_UNBOXING_VIDEO",
  "PRODUCT_PHOTO",
  "OTHER_IMAGE",
];

/** POST /api/cases/[caseId]/evidence — unggah bukti gambar (multipart/form-data). */
export const POST = handleRoute(async (request: Request, ctx: Ctx) => {
  const { caseId } = await ctx.params;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    throw new HttpError("invalid_form", "Permintaan harus berupa multipart/form-data.", 400);
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    throw new HttpError("file_required", "Berkas 'file' wajib disertakan.", 400);
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new HttpError(
      "invalid_file_type",
      "Format tidak didukung. Gunakan JPEG, PNG, atau WebP.",
      415,
    );
  }
  if (file.size > MAX_BYTES) {
    throw new HttpError("file_too_large", "Ukuran file melebihi 5 MB.", 413);
  }

  const rawType = form.get("evidenceType");
  const evidenceType =
    typeof rawType === "string" && EVIDENCE_TYPES.includes(rawType as EvidenceType)
      ? (rawType as EvidenceType)
      : undefined;
  const captionRaw = form.get("caption");
  const caption = typeof captionRaw === "string" ? captionRaw : undefined;

  // Baca bytes hanya untuk memastikan berkas valid; store demo mencatat metadata.
  await file.arrayBuffer();

  const item = addEvidence(caseId, {
    fileName: file.name,
    mimeType: file.type,
    fileSize: file.size,
    evidenceType,
    caption,
  });
  return jsonData(item, { status: 201 });
});
