import { handleRoute, HttpError, jsonData } from "@/server/http";
import { findOrder } from "@/server/mock-store";

export const dynamic = "force-dynamic";

interface Ctx {
  params: Promise<{ orderId: string }>;
}

/** GET /api/mock-marketplace/orders/[orderId] — mock API data pesanan (Tool 2). */
export const GET = handleRoute(async (_request: Request, ctx: Ctx) => {
  const { orderId } = await ctx.params;
  const order = findOrder(orderId);
  if (!order) throw new HttpError("order_not_found", `Order ${orderId} tidak ditemukan.`, 404);
  return jsonData(order);
});
