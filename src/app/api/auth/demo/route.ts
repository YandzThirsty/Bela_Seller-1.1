import { handleRoute, jsonOk } from "@/server/http";
import { getState } from "@/server/mock-store";
import { uid } from "@/lib/utils";
import type { Session } from "@/lib/types";

export const dynamic = "force-dynamic";

/** POST /api/auth/demo — sesi demo satu klik (demo@belaseller.id). */
export const POST = handleRoute(async () => {
  const session: Session = {
    email: process.env.DEMO_USER_EMAIL || "demo@belaseller.id",
    displayName: "Toko Sari",
    storeName: "Toko Sari Busana",
    demo: true,
    loginAt: new Date().toISOString(),
  };

  const state = getState();
  state.logs.push({
    id: uid("log"),
    caseId: null,
    caseCode: null,
    runId: null,
    stepOrder: null,
    actor: "SELLER",
    actionName: "auth.demoLogin",
    title: "Masuk melalui Mode Demo (API)",
    input: { email: session.email },
    output: { session: "mock-server" },
    executionMs: 0,
    status: "OK",
    createdAt: new Date().toISOString(),
  });

  return jsonOk(session);
});
