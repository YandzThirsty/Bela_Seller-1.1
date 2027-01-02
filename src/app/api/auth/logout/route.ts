import { handleRoute, jsonOk } from "@/server/http";

export const dynamic = "force-dynamic";

/** POST /api/auth/logout — stateless untuk demo; klien membersihkan sesi. */
export const POST = handleRoute(async () => {
  return jsonOk({ success: true });
});
