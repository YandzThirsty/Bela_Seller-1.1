/**
 * BelaSeller — Server-side Supabase client (SSR).
 *
 * Untuk endpoint API dan server components.
 * Menggunakan cookie-based authentication dari @supabase/ssr.
 *
 * @see src/lib/supabase/client.ts — Browser client untuk UI components
 */

import { createServerClient } from "@supabase/ssr";
import type { Database } from "./types";
import { cookies } from "next/headers";

/**
 * Create server-side Supabase client dengan cookie-based session.
 * Client ini otomatis membaca cookie dan menyimpan session.
 */
export function getServerSupabase() {
  const cookieStore = cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.then?.((c) => c.getAll()) ?? [];
        },
        setAll(cookiesToSet) {
          cookieStore.then?.((c) => {
            cookiesToSet.forEach(({ name, value, options }) => {
              c.set(name, value, options);
            });
          });
        },
      },
    },
  );
}

/**
 * Get current user ID dari session.
 * Returns null jika tidak ada session aktif.
 */
export async function getCurrentUserId(): Promise<string | null> {
  const supabase = getServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.id ?? null;
}

/**
 * Check if user is authenticated.
 */
export async function isAuthenticated(): Promise<boolean> {
  const userId = await getCurrentUserId();
  return userId !== null;
}
