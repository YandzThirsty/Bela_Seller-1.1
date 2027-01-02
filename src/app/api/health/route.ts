import { jsonOk } from "@/server/http";
import { getState } from "@/server/mock-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = getState();
  return jsonOk({
    status: "ok",
    timestamp: new Date().toISOString(),
    mode: process.env.NEXT_PUBLIC_API_MODE === "live" ? "live" : "mock-server",
    cases: state.cases.length,
    submissions: state.submissions.length,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    supabaseConfigured: Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
        process.env.SUPABASE_SERVICE_ROLE_KEY,
    ),
  });
}
