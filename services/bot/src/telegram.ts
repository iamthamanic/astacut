import type { Context } from 'grammy';

export async function deleteReplyById(ctx: Context, messageId: number) {
  if (!ctx.chat) {
    return;
  }

  await ctx.api.deleteMessage(ctx.chat.id, messageId);
}
