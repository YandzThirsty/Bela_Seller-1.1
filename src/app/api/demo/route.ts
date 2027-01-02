import { jsonOk } from "@/server/http";
import { getState } from "@/server/mock-store";

export const dynamic = "force-dynamic";

/** Informasi demo + jumlah data store saat ini. */
export async function GET() {
  const state = getState();
  return jsonOk({
    message: "BelaSeller demo endpoint",
    store: "in-memory-mock",
    counts: {
      cases: state.cases.length,
      logs: state.logs.length,
      submissions: state.submissions.length,
    },
    demoAccount: {
      email: process.env.DEMO_USER_EMAIL || "demo@belaseller.id",
      storeName: "Toko Sari Busana",
    },
  });
}
