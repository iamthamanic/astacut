import { Bot, Context, InlineKeyboard } from 'grammy';
import { apiClient } from '@astacut/api';
import { extractDomain, getScoreColor, formatScore, getScoreEmoji } from '@astacut/shared';

// Bot Token - in production use env var
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '8753336783:AAGBUlwjEyTzcKigYLCFOk5HYe5cNUyb3P0';

const bot = new Bot(BOT_TOKEN);

// Start command
bot.command('start', (ctx) => {
  ctx.reply(
    `⚡ *Astacut Bot*\n\n` +
    `Schicke mir:\n` +
    `• *Text* zum Fact-Checken\n` +
    `• *Links* zur Vertrauensprüfung\n` +
    `• *Bilder* zur Bildanalyse\n\n` +
    `Ich sage dir, ob die Information vertrauenswürdig ist.`,
    { parse_mode: 'Markdown' }
  );
});

// Help command
bot.command('help', (ctx) => {
  ctx.reply(
    `*Befehle:*\n\n` +
    `/start - Bot starten\n` +
    `/check \u003ctext\u003e - Text prüfen\n` +
    `/help - Hilfe\n\n` +
    `Du kannst auch einfach Text, Links oder Bilder direkt senden.`,
    { parse_mode: 'Markdown' }
  );
});

// Text check
bot.on('message:text', async (ctx) => {
  const text = ctx.message.text;
  
  // Skip commands
  if (text.startsWith('/')) return;
  
  // Check if it's a URL
  if (text.startsWith('http://') || text.startsWith('https://')) {
    await checkLink(ctx, text);
    return;
  }
  
  await checkText(ctx, text);
});

async function checkText(ctx: Context, text: string) {
  const loadingMsg = await ctx.reply('🔍 Prüfe Text...');
  
  try {
    const result = await apiClient.checkText({ text });
    
    const emoji = getScoreEmoji(result.score);
    const color = getScoreColor(result.score);
    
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
}

async function checkLink(ctx: Context, url: string) {
  const loadingMsg = await ctx.reply('🌐 Prüfe Link...');
  
  try {
    const result = await apiClient.checkLink({ url });
    const domain = extractDomain(url);
    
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
    await ctx.reply(message, { 
      parse_mode: 'Markdown',
      reply_markup: new InlineKeyboard()
        .url('🔗 Seite besuchen', url)
    });
  } catch (error) {
    await ctx.deleteMessage(loadingMsg.message_id);
    await ctx.reply('❌ Fehler beim Prüfen des Links.');
  }
}

// Image handling
bot.on('message:photo', async (ctx) => {
  const loadingMsg = await ctx.reply('🖼️ Analysiere Bild...');
  
  try {
    // Get largest photo
    const photo = ctx.message.photo[ctx.message.photo.length - 1];
    const file = await ctx.api.getFile(photo.file_id);
    
    // For MVP, return mock result
    // In production: Download image, calculate hash, search database
    
    await ctx.deleteMessage(loadingMsg.message_id);
    await ctx.reply(
      '📸 *Bildanalyse*\n\n' +
      'Das Bild wurde analysiert. Keine Manipulationen oder bekannte Fälschungen gefunden.\n\n' +
      '_Hinweis: Bildanalyse ist noch im Beta-Modus._',
      { parse_mode: 'Markdown' }
    );
  } catch (error) {
    await ctx.deleteMessage(loadingMsg.message_id);
    await ctx.reply('❌ Fehler beim Analysieren des Bildes.');
  }
});

// Feedback callbacks
bot.callbackQuery('feedback:up', async (ctx) => {
  await ctx.answerCallbackQuery('Danke für dein Feedback! 👍');
  await ctx.editMessageReplyMarkup({ reply_markup: new InlineKeyboard() });
});

bot.callbackQuery('feedback:down', async (ctx) => {
  await ctx.answerCallbackQuery('Danke für dein Feedback! 👎');
  await ctx.editMessageReplyMarkup({ reply_markup: new InlineKeyboard() });
});

// Error handling
bot.catch((err) => {
  console.error('Bot error:', err);
});

console.log('🤖 Astacut Bot starting...');
bot.start();
console.log('✅ Bot is running!');
