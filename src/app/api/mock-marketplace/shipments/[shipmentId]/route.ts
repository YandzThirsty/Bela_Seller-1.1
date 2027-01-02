import { handleRoute, HttpError, jsonData } from "@/server/http";
import { findShipment } from "@/server/mock-store";

export const dynamic = "force-dynamic";

interface Ctx {
  params: Promise<{ shipmentId: string }>;
}

/** GET /api/mock-marketplace/shipments/[shipmentId] — mock data pengiriman (Tool 3). */
export const GET = handleRoute(async (_request: Request, ctx: Ctx) => {
  const { shipmentId } = await ctx.params;
  const shipment = findShipment(shipmentId);
  if (!shipment)
    throw new HttpError("shipment_not_found", `Pengiriman ${shipmentId} tidak ditemukan.`, 404);
  return jsonData(shipment);
});
