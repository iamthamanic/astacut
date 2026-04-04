import { Bot, InlineKeyboard } from 'grammy';
import { apiClient } from '@astacut/api';
import { extractDomain, formatScore, getScoreEmoji } from '@astacut/shared';

// Bot Token
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '8753336783:AAGBUlwjEyTzcKigYLCFOk5HYe5cNUyb3P0';
const WEBHOOK_URL = process.env.WEBHOOK_URL || 'https://astacut-api.your-worker.workers.dev/webhook';

const bot = new Bot(BOT_TOKEN);

// Commands
bot.command('start', (ctx) => {
  ctx.reply(
    `⚡ *Astacut Bot*\n\n` +
    `Schicke mir:\n` +
    `• *Text* zum Fact-Checken\n` +
    `• *Links* zur Vertrauensprüfung\n\n` +
    `Ich sage dir, ob die Information vertrauenswürdig ist.`,
    { parse_mode: 'Markdown' }
  );
});

// Text handler
bot.on('message:text', async (ctx) => {
  const text = ctx.message.text;
  
  if (text.startsWith('/')) return;
  
  if (text.startsWith('http://') || text.startsWith('https://')) {
    // Link check
    const loadingMsg = await ctx.reply('🌐 Prüfe Link...');
    
    try {
      const result = await apiClient.checkLink({ url: text });
      const domain = extractDomain(text);
      
      let message = '';
      if (result.warning) {
        message += '🚨 *WARNUNG: Unzuverlässige Quelle*\n\n';
      } else if (result.domainScore >= 70) {
        message += '✅ *Vertrauenswürdige Quelle*\n\n';
      } else {
        message += '⚠️ *Vorsicht*\n\n';
      }
      
      message += `*Domain:* ${domain}\n`;
      message += `*Vertrauens-Score:* ${formatScore(result.domainScore)}\n`;
      message += `\n${result.explanation}`;
      
      await ctx.deleteMessage(loadingMsg.message_id);
      await ctx.reply(message, { parse_mode: 'Markdown' });
    } catch (error) {
      await ctx.deleteMessage(loadingMsg.message_id);
      await ctx.reply('❌ Fehler beim Prüfen des Links.');
    }
    return;
  }
  
  // Text check
  const loadingMsg = await ctx.reply('🔍 Prüfe Text...');
  
  try {
    const result = await apiClient.checkText({ text });
    const emoji = getScoreEmoji(result.score);
    
    let message = `${emoji} *Vertrauens-Score: ${formatScore(result.score)}*\n\n`;
    message += `*Status:* ${result.status.toUpperCase()}\n`;
    message += `*Erklärung:* ${result.explanation}\n\n`;
    
    if (result.sources.length > 0) {
      message += `*Quellen:*\n`;
      result.sources.slice(0, 3).forEach(source => {
        message += `• ${source.name}\n`;
      });
    }
    
    await ctx.deleteMessage(loadingMsg.message_id);
    await ctx.reply(message, { 
      parse_mode: 'Markdown',
      reply_markup: new InlineKeyboard()
        .text('👍 Hilfreich', 'feedback:up')
        .text('👎 Nicht hilfreich', 'feedback:down')
    });
  } catch (error) {
    await ctx.deleteMessage(loadingMsg.message_id);
    await ctx.reply('❌ Fehler beim Prüfen. Bitte versuche es später erneut.');
  }
});

export { bot };

// For webhook mode (Cloudflare Worker)
export default {
  async fetch(request: Request) {
    return new Response('Bot webhook endpoint');
  }
};
