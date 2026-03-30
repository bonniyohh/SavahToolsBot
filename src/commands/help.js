const { EMOJIS, BOT_NAME } = require('../utils/constants');

const helpText = {
  main: `
❓ *${BOT_NAME} — Help Guide*

Choose a topic to learn more:
  `.trim(),
};

const helpInline = {
  reply_markup: {
    inline_keyboard: [
      [{ text: `${EMOJIS.file} File Converter`, callback_data: 'help_file' }],
      [{ text: `${EMOJIS.qr} QR Code`, callback_data: 'help_qr' }, { text: '▦ Barcode', callback_data: 'help_barcode' }],
      [{ text: `${EMOJIS.currency} Currency`, callback_data: 'help_currency' }],
      [{ text: `${EMOJIS.timezone} Timezone`, callback_data: 'help_timezone' }],
      [{ text: `${EMOJIS.url} URL Shortener`, callback_data: 'help_url' }],
      [{ text: `${EMOJIS.home} Home`, callback_data: 'home' }],
    ],
  },
};

const helpGuides = {
  help_file: `
📁 *File Converter Guide*

Supported conversions:
• *PDF → DOCX* — Extract and convert PDF to Word
• *DOCX → PDF* — Convert Word document to PDF
• *PDF → TXT* — Extract plain text from PDF

*How to use:*
1. Tap ${EMOJIS.file} File Convert
2. Choose your conversion type
3. Send the file when prompted
4. Receive your converted file instantly!

⚠️ Max file size: 20MB
  `.trim(),

  help_qr: `
🔲 *QR Code Guide*

*Generate QR:*
1. Tap ${EMOJIS.qr} QR Code → Generate
2. Send any text or URL
3. Get a QR code image with SavahToolsBot watermark

*Read QR:*
1. Tap ${EMOJIS.qr} QR Code → Read QR
2. Send a photo containing the QR code
3. Get the decoded text instantly
  `.trim(),

  help_barcode: `
▦ *Barcode Guide*

*Generate Barcode:*
1. Tap ▦ Barcode → Generate
2. Send any number or text (Code 128 format)
3. Get a barcode image with SavahToolsBot watermark

*Read Barcode:*
1. Tap ▦ Barcode → Read Barcode
2. Send a clear photo of the barcode
3. Get the decoded value instantly

💡 Tip: Make sure the barcode image is clear and well-lit for best results.
  `.trim(),

  help_currency: `
💱 *Currency Converter Guide*

*Convert between 2 currencies:*
1. Tap ${EMOJIS.currency} Currency → Convert
2. Enter FROM currency (e.g. USD)
3. Enter TO currency (e.g. EUR)
4. Enter the amount

*Convert to multiple currencies:*
1. Choose "Convert to Multiple"
2. Enter FROM currency and amount
3. Get conversion to 9 major currencies at once

*List currencies:*
• Shows all supported currency codes

💡 Uses live rates via open.er-api.com (no API key)
  `.trim(),

  help_timezone: `
🌍 *Timezone Checker Guide*

*Search by city:*
• Type a city name (e.g. \`London\`, \`Tokyo\`, \`Dubai\`)

*Search by timezone code:*
• Type a timezone code (e.g. \`America/New_York\`)
• Or UTC offset (e.g. \`UTC+3\`, \`+5:30\`)

*Result shows:*
• Current local time & date
• UTC offset
• Timezone abbreviation
  `.trim(),

  help_url: `
🔗 *URL Shortener Guide*

*Shorten a URL:*
1. Tap ${EMOJIS.url} URL Shortener → Shorten
2. Send any long URL
3. Get a short TinyURL link

*Custom Alias:*
1. Choose "Custom Alias"
2. Send your URL
3. Send your preferred alias (e.g. \`my-link\`)
4. Get: tinyurl.com/my-link

*Check Click Stats:*
1. Choose "Check Stats"
2. Send the alias you used
3. See how many clicks it got

💡 Stats are tracked for custom aliases created through this bot.
  `.trim(),
};

async function handleHelp(bot, msg) {
  await bot.sendMessage(msg.chat.id, helpText.main, {
    parse_mode: 'Markdown',
    ...helpInline,
  });
}

// Handle help callback queries
async function handleHelpCallback(bot, msg, query) {
  const guide = helpGuides[query.data];
  if (!guide) return;

  const backInline = {
    reply_markup: {
      inline_keyboard: [
        [{ text: '⬅️ Back to Help', callback_data: 'help_back' }],
        [{ text: `${EMOJIS.home} Home`, callback_data: 'home' }],
      ],
    },
  };

  try {
    await bot.editMessageText(guide, {
      chat_id: msg.chat.id,
      message_id: msg.message_id,
      parse_mode: 'Markdown',
      ...backInline,
    });
  } catch {
    await bot.sendMessage(msg.chat.id, guide, {
      parse_mode: 'Markdown',
      ...backInline,
    });
  }
}

async function handleHelpBack(bot, msg) {
  try {
    await bot.editMessageText(helpText.main, {
      chat_id: msg.chat.id,
      message_id: msg.message_id,
      parse_mode: 'Markdown',
      ...helpInline,
    });
  } catch {
    await bot.sendMessage(msg.chat.id, helpText.main, {
      parse_mode: 'Markdown',
      ...helpInline,
    });
  }
}

module.exports = handleHelp;
module.exports.handleHelpCallback = handleHelpCallback;
module.exports.handleHelpBack = handleHelpBack;
