import { handleRoute, HttpError, jsonData } from "@/server/http";
import { findChat } from "@/server/mock-store";

export const dynamic = "force-dynamic";

interface Ctx {
  params: Promise<{ chatId: string }>;
}

/** GET /api/mock-marketplace/chats/[chatId] — mock transkrip chat (Tool 4). */
export const GET = handleRoute(async (_request: Request, ctx: Ctx) => {
  const { chatId } = await ctx.params;
  const chat = findChat(chatId);
  if (!chat) throw new HttpError("chat_not_found", `Chat ${chatId} tidak ditemukan.`, 404);
  return jsonData(chat);
});
