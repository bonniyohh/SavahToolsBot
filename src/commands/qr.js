const { setState, clearState } = require('../utils/stateManager');
const { STATES, EMOJIS } = require('../utils/constants');
const { qrMenuInline, cancelInline, homeInline } = require('../utils/keyboards');
const { sendTyping, sendError } = require('../utils/helpers');

async function handleQrCallback(bot, msg, query) {
  const chatId = msg.chat.id;
  const userId = query.from ? query.from.id : msg.from.id;
  const data = query.data;
  // Only edit if msg is from the bot (inline callback), otherwise send new
  const isCallback = !!(query.id);

  if (data === 'qr_menu') {
    const text = `🔲 *QR Code Tool*\n\nWhat would you like to do?`;
    if (isCallback) {
      try {
        await bot.editMessageText(text, {
          chat_id: chatId,
          message_id: msg.message_id,
          parse_mode: 'Markdown',
          ...qrMenuInline,
        });
        return;
      } catch {}
    }
    await bot.sendMessage(chatId, text, { parse_mode: 'Markdown', ...qrMenuInline });
    return;
  }

  if (data === 'qr_generate') {
    setState(userId, STATES.AWAIT_QR_INPUT);
    await bot.sendMessage(chatId,
      `🔲 *Generate QR Code*\n\nSend me any text or URL and I'll turn it into a QR code!`,
      { parse_mode: 'Markdown', ...cancelInline }
    );
    return;
  }

  if (data === 'qr_read') {
    setState(userId, STATES.AWAIT_QR_READ_IMAGE);
    await bot.sendMessage(chatId,
      `📷 *Read QR Code*\n\nSend me a photo containing the QR code and I'll decode it for you!`,
      { parse_mode: 'Markdown', ...cancelInline }
    );
    return;
  }
}

async function processQrGenerate(bot, msg, text) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  await sendTyping(bot, chatId);
  clearState(userId);

  try {
    const { generateQR } = require('../tools/qrTool');
    const filePath = await generateQR(text);

    await bot.sendPhoto(chatId, filePath, {
      caption: `✅ *QR Code Generated!*\n\n📝 Content: \`${text.slice(0, 100)}${text.length > 100 ? '...' : ''}\`\n\n_Powered by SavahToolsBot_`,
      parse_mode: 'Markdown',
      ...homeInline,
    });

    const fs = require('fs');
    try { fs.unlinkSync(filePath); } catch {}
  } catch (err) {
    console.error('QR generate error:', err.message);
    await sendError(bot, chatId, 'Could not generate QR code. Please try again.', 'qr_generate');
  }
}

async function processQrRead(bot, msg, imagePath) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  await sendTyping(bot, chatId);
  clearState(userId);

  try {
    const { readQR } = require('../tools/qrTool');
    const result = await readQR(imagePath);

    if (!result) {
      await sendError(bot, chatId,
        'Could not detect a QR code in this image. Make sure the QR code is clear and well-lit.',
        'qr_read'
      );
    } else {
      await bot.sendMessage(chatId,
        `✅ *QR Code Decoded!*\n\n📋 *Content:*\n\`${result}\``,
        { parse_mode: 'Markdown', ...homeInline }
      );
    }

    const fs = require('fs');
    try { fs.unlinkSync(imagePath); } catch {}
  } catch (err) {
    console.error('QR read error:', err.message);
    await sendError(bot, chatId, 'Failed to read QR code. Please try a clearer image.', 'qr_read');
  }
}

module.exports = handleQrCallback;
module.exports.processQrGenerate = processQrGenerate;
module.exports.processQrRead = processQrRead;
