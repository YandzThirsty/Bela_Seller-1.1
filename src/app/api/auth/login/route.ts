import { handleRoute, HttpError, jsonOk, readJson, requireString } from "@/server/http";
import { getState } from "@/server/mock-store";
import { uid } from "@/lib/utils";
import type { Session } from "@/lib/types";

export const dynamic = "force-dynamic";

interface LoginBody {
  email?: unknown;
  password?: unknown;
}

/**
 * POST /api/auth/login
 * Mode demo/mock: menerima email + password non-empty dan mengembalikan
 * Session Shape yang sama dengan mode mock di api-client. Jika Supabase Auth
 * aktif, kredensial bisa diverifikasi di sini di masa depan.
 */
export const POST = handleRoute(async (request: Request) => {
  const body = await readJson<LoginBody>(request);
  const email = requireString(body.email, "email", { min: 3, max: 160 }).toLowerCase();
  const password = requireString(body.password, "password", { min: 6, max: 200 });

  // Verifikasi kredensial demo secara longgar (100% data sintetis).
  const demoEmail = (process.env.DEMO_USER_EMAIL || "demo@belaseller.id").toLowerCase();
  const demoPassword = process.env.DEMO_USER_PASSWORD || "BelaSellerDemo2026!";
  const isDemoAccount = email === demoEmail;
  if (isDemoAccount && password !== demoPassword && password !== "belaseller123") {
    throw new HttpError("invalid_credentials", "Email atau kata sandi salah.", 401);
  }

  const session: Session = {
    email,
    displayName: "Toko Sari",
    storeName: "Toko Sari Busana",
    demo: true,
    loginAt: new Date().toISOString(),
  };

  // Catat log audit (tanpa membuat ketergantungan Supabase).
  const state = getState();
  state.logs.push({
    id: uid("log"),
    caseId: null,
    caseCode: null,
    runId: null,
    stepOrder: null,
    actor: "SELLER",
    actionName: "auth.login",
    title: "Masuk melalui API /api/auth/login",
    input: { email },
    output: { demoAccount: isDemoAccount },
    executionMs: 0,
    status: "OK",
    createdAt: new Date().toISOString(),
  });

  return jsonOk(session);
});
