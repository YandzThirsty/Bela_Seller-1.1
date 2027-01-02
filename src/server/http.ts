/**
 * Helper HTTP terpusat untuk Route Handlers BelaSeller.
 * Menyamakan bentuk error dengan api-client:
 *   { error: { code, message, details? } }
 * dan sukses yang konsisten.
 */

import { NextResponse } from "next/server";

export class HttpError extends Error {
  code: string;
  status: number;
  details?: unknown;

  constructor(code: string, message: string, status: number, details?: unknown) {
    super(message);
    this.name = "HttpError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function jsonOk<T>(data: T, init?: ResponseInit): NextResponse {
  return NextResponse.json(data, init);
}

/** Sukses dengan dibungkus { data } — cocok dengan unwrapOne api-client. */
export function jsonData<T>(data: T, init?: ResponseInit): NextResponse {
  return NextResponse.json({ data }, init);
}

export function jsonList<T>(items: T[], init?: ResponseInit): NextResponse {
  // Array mentah langsung dikenali unwrapList di api-client.
  return NextResponse.json(items, init);
}

export function jsonError(
  code: string,
  message: string,
  status: number,
  details?: unknown,
): NextResponse {
  return NextResponse.json(
    { error: { code, message, ...(details !== undefined ? { details } : {}) } },
    { status },
  );
}

/** Bungkus handler route sehingga HttpError/error tak terduga jadi JSON rapi. */
export function handleRoute<Args extends unknown[]>(
  fn: (...args: Args) => Promise<Response>,
): (...args: Args) => Promise<Response> {
  return async (...args: Args) => {
    try {
      return await fn(...args);
    } catch (err) {
      if (err instanceof HttpError) {
        return jsonError(err.code, err.message, err.status, err.details);
      }
      // StoreError dan error lain yang membawa { code, status }.
      const shaped = err as {
        code?: unknown;
        status?: unknown;
        details?: unknown;
      };
      if (
        typeof shaped?.status === "number" &&
        typeof shaped?.code === "string"
      ) {
        return jsonError(
          shaped.code,
          err instanceof Error ? err.message : "Permintaan ditolak.",
          shaped.status,
          shaped.details,
        );
      }
      const message =
        err instanceof Error ? err.message : "Terjadi kesalahan pada server.";
      // Jangan bocorkan stack trace mentah ke klien.
      console.error("[api] unhandled error:", err);
      return jsonError("internal_error", message, 500);
    }
  };
}

export async function readJson<T = Record<string, unknown>>(
  request: Request,
): Promise<T> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new HttpError("invalid_json", "Body permintaan bukan JSON yang valid.", 400);
  }
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError("invalid_body", "Body permintaan harus berupa objek JSON.", 400);
  }
  return body as T;
}

export function requireString(
  value: unknown,
  field: string,
  opts: { min?: number; max?: number } = {},
): string {
  if (typeof value !== "string") {
    throw new HttpError("validation_error", `${field} wajib berupa teks.`, 400);
  }
  const trimmed = value.trim();
  if (opts.min !== undefined && trimmed.length < opts.min) {
    throw new HttpError(
      "validation_error",
      `${field} minimal ${opts.min} karakter.`,
      400,
    );
  }
  if (opts.max !== undefined && trimmed.length > opts.max) {
    throw new HttpError(
      "validation_error",
      `${field} maksimal ${opts.max} karakter.`,
      400,
    );
  }
  return trimmed;
}
