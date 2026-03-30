const { BOT_NAME, BOT_USERNAME, OWNER, EMOJIS } = require('../utils/constants');
const { homeInline } = require('../utils/keyboards');

async function handleAbout(bot, msg) {
  const text = `
ℹ️ *About ${BOT_NAME}*

${BOT_NAME} is a free, all-in-one Telegram utility bot packed with everyday tools.

🛠 *Tools Available:*
• ${EMOJIS.file} File Converter
• ${EMOJIS.qr} QR Code Generator & Reader
• ▦ Barcode Generator & Reader
• ${EMOJIS.currency} Currency Converter
• ${EMOJIS.timezone} Timezone Checker
• ${EMOJIS.url} URL Shortener

👤 *Owner:* ${OWNER}
🤖 *Bot:* ${BOT_USERNAME}
⚙️ *Built with:* Node.js + Railway.app
💡 *100% Free — No API keys required*

_Made with ❤️ by ${OWNER}_
  `.trim();

  await bot.sendMessage(msg.chat.id, text, {
    parse_mode: 'Markdown',
    ...homeInline,
  });
}

module.exports = handleAbout;
