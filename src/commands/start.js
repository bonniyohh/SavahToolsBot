const { mainReplyKeyboard } = require('../utils/keyboards');
const { BOT_NAME, EMOJIS } = require('../utils/constants');

async function handleStart(bot, msg) {
  const name = msg.from.first_name || 'there';
  const text = `
👋 *Welcome to ${BOT_NAME}, ${name}!*

I'm your all-in-one Telegram utility bot. Here's what I can do:

${EMOJIS.file} *File Convert* — PDF ↔ DOCX, PDF → TXT
${EMOJIS.qr} *QR Code* — Generate & read QR codes
▦ *Barcode* — Generate & read barcodes
${EMOJIS.currency} *Currency* — Live currency conversion
${EMOJIS.timezone} *Timezone* — Check time anywhere
${EMOJIS.url} *URL Shortener* — Shorten with alias & stats

Use the buttons below or type a command like /help to get started!
  `.trim();

  await bot.sendMessage(msg.chat.id, text, {
    parse_mode: 'Markdown',
    ...mainReplyKeyboard,
  });
}

module.exports = handleStart;
