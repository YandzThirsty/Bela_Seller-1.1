import { handleRoute, jsonData, jsonList, readJson } from "@/server/http";
import { listSubmissions, receiveMarketplaceTicket } from "@/server/mock-store";
import type { MarketplaceSubmission } from "@/lib/types";

export const dynamic = "force-dynamic";

/** GET /api/mock-marketplace/disputes — kotak masuk tiket portal sengketa. */
export const GET = handleRoute(async () => {
  return jsonList(listSubmissions());
});

/**
 * POST /api/mock-marketplace/disputes — penerima webhook simulasi.
 * Biasanya dipanggil internal oleh submitDispute; endpoint ini menerima
 * tiket eksternal apa pun untuk keperluan demo portal.
 */
export const POST = handleRoute(async (request: Request) => {
  const body = await readJson<Partial<MarketplaceSubmission> & Record<string, unknown>>(request);
  const ticket = receiveMarketplaceTicket(body);
  return jsonData(ticket, { status: 201 });
});
