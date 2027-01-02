import { handleRoute, jsonList, readJson } from "@/server/http";
import { createCase, listCases, type CreateCaseInput } from "@/server/mock-store";

export const dynamic = "force-dynamic";

/** GET /api/cases — daftar seluruh kasus retur. */
export const GET = handleRoute(async () => {
  return jsonList(listCases());
});

/** POST /api/cases — buat kasus baru (klien admin / seed tambahan). */
export const POST = handleRoute(async (request: Request) => {
  const body = await readJson<Partial<CreateCaseInput>>(request);
  const created = createCase(body);
  return Response.json({ data: created }, { status: 201 });
});
