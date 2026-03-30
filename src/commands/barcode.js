const { setState, clearState } = require('../utils/stateManager');
const { STATES } = require('../utils/constants');
const { barcodeMenuInline, cancelInline, homeInline } = require('../utils/keyboards');
const { sendTyping, sendError } = require('../utils/helpers');

async function handleBarcodeCallback(bot, msg, query) {
  const chatId = msg.chat.id;
  const userId = query.from ? query.from.id : msg.from.id;
  const data = query.data;
  const isCallback = !!(query.id);

  if (data === 'barcode_menu') {
    const text = `▦ *Barcode Tool*\n\nWhat would you like to do?`;
    if (isCallback) {
      try {
        await bot.editMessageText(text, {
          chat_id: chatId,
          message_id: msg.message_id,
          parse_mode: 'Markdown',
          ...barcodeMenuInline,
        });
        return;
      } catch {}
    }
    await bot.sendMessage(chatId, text, { parse_mode: 'Markdown', ...barcodeMenuInline });
    return;
  }

  if (data === 'barcode_generate') {
    setState(userId, STATES.AWAIT_BARCODE_INPUT);
    await bot.sendMessage(chatId,
      `▦ *Generate Barcode*\n\nSend me a number or short text to generate a barcode (Code 128 format).`,
      { parse_mode: 'Markdown', ...cancelInline }
    );
    return;
  }

  if (data === 'barcode_read') {
    setState(userId, STATES.AWAIT_BARCODE_READ_IMAGE);
    await bot.sendMessage(chatId,
      `📷 *Read Barcode*\n\nSend me a clear photo of the barcode and I'll decode it!`,
      { parse_mode: 'Markdown', ...cancelInline }
    );
    return;
  }
}

async function processBarcodeGenerate(bot, msg, text) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  await sendTyping(bot, chatId);
  clearState(userId);

  try {
    const { generateBarcode } = require('../tools/barcodeTool');
    const filePath = await generateBarcode(text);

    await bot.sendPhoto(chatId, filePath, {
      caption: `✅ *Barcode Generated!*\n\n📝 Content: \`${text}\`\n\n_Powered by SavahToolsBot_`,
      parse_mode: 'Markdown',
      ...homeInline,
    });

    const fs = require('fs');
    try { fs.unlinkSync(filePath); } catch {}
  } catch (err) {
    console.error('Barcode generate error:', err.message);
    await sendError(bot, chatId, 'Could not generate barcode. Please check your input.', 'barcode_generate');
  }
}

async function processBarcodeRead(bot, msg, imagePath) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  await sendTyping(bot, chatId);
  clearState(userId);

  try {
    const { readBarcode } = require('../tools/barcodeTool');
    const result = await readBarcode(imagePath);

    if (!result) {
      await sendError(bot, chatId,
        'Could not detect a barcode in this image. Try a clearer, well-lit photo.',
        'barcode_read'
      );
    } else {
      await bot.sendMessage(chatId,
        `✅ *Barcode Decoded!*\n\n📋 *Content:*\n\`${result}\``,
        { parse_mode: 'Markdown', ...homeInline }
      );
    }

    const fs = require('fs');
    try { fs.unlinkSync(imagePath); } catch {}
  } catch (err) {
    console.error('Barcode read error:', err.message);
    await sendError(bot, chatId, 'Failed to read barcode. Please try a clearer image.', 'barcode_read');
  }
}

module.exports = handleBarcodeCallback;
module.exports.processBarcodeGenerate = processBarcodeGenerate;
module.exports.processBarcodeRead = processBarcodeRead;
