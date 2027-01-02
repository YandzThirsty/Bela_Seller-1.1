/**
 * BelaSeller — Admin/Service role Supabase client (server-only).
 *
 * Digunakan oleh orchestrator agent, mock webhook, dan reset demo saat
 * integrasi Supabase penuh aktif. Kunci server TIDAK boleh diekspos ke client.
 *
 * Catatan: client dibuat secara LAZY. Mengimpor modul ini tanpa env yang
 * lengkap tidak akan melempar error; error jelas hanya muncul ketika
 * getAdminClient() benar-benar dipanggil. Jalur demo saat ini memakai
 * in-memory store (src/server/mock-store.ts) sehingga tetap berjalan dengan
 * .env kosong.
 *
 * @see src/lib/supabase/server.ts — SSR client untuk UI requests
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Service role key — hanya boleh diimpor di server-only module
const SUPABASE_URL = process.env.SUPABASE_SERVICE_ROLE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

let cachedClient: SupabaseClient | null = null;

/**
 * Buat (atau ambil singleton) admin client.
 * Service role bypass RLS — bisa akses semua data.
 */
export function getAdminClient(): SupabaseClient {
  if (cachedClient) return cachedClient;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_URL dan SUPABASE_SERVICE_ROLE_KEY harus di-set untuk memakai admin client.",
    );
  }
  cachedClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    global: {
      headers: {
        "User-Agent": "BelaSeller/1.0 (Server; Agent)",
      },
    },
  });
  return cachedClient;
}
