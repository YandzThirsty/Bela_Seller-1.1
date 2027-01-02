/**
 * BelaSeller — Browser-side Supabase client.
 *
 * Untuk client components (React hooks, UI components).
 * Menggunakan next/auth untuk session management.
 *
 * @see src/lib/supabase/server.ts — Server client untuk API routes
 */

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./types";

/**
 * Create browser Supabase client.
 * Client ini otomatis sync dengan cookie.
 */
export function getBrowserSupabase() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}

/**
 * Get current user session dari browser.
 */
export function getCurrentUser() {
  const supabase = getBrowserSupabase();
  return supabase.auth.getUser();
}
