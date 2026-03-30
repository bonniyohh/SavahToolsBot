const fs = require('fs');
const axios = require('axios');
const { getState } = require('../utils/stateManager');
const { STATES } = require('../utils/constants');
const { getTempPath, sendError } = require('../utils/helpers');
const { v4: uuidv4 } = require('uuid');

const { processQrRead } = require('./qr');
const { processBarcodeRead } = require('./barcode');

async function downloadPhoto(bot, fileId, destPath) {
  const fileInfo = await bot.getFile(fileId);
  const fileUrl = `https://api.telegram.org/file/bot${process.env.BOT_TOKEN}/${fileInfo.file_path}`;
  const res = await axios.get(fileUrl, { responseType: 'arraybuffer', timeout: 20000 });
  fs.writeFileSync(destPath, res.data);
}

async function handlePhotoInput(bot, msg) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const { state } = getState(userId);

  if (state !== STATES.AWAIT_QR_READ_IMAGE && state !== STATES.AWAIT_BARCODE_READ_IMAGE) {
    await bot.sendMessage(chatId,
      `📷 I received your photo! To read a QR or barcode, first choose the tool from 🔲 *QR Code* or ▦ *Barcode*.`,
      { parse_mode: 'Markdown' }
    );
    return;
  }

  // Get highest-resolution photo
  const photos = msg.photo;
  const photo = photos[photos.length - 1];
  const tempPath = getTempPath(`${uuidv4()}.jpg`);

  try {
    await bot.sendChatAction(chatId, 'typing');
    await downloadPhoto(bot, photo.file_id, tempPath);

    if (state === STATES.AWAIT_QR_READ_IMAGE) {
      await processQrRead(bot, msg, tempPath);
    } else if (state === STATES.AWAIT_BARCODE_READ_IMAGE) {
      await processBarcodeRead(bot, msg, tempPath);
    }
  } catch (err) {
    console.error('Photo download error:', err.message);
    await sendError(bot, chatId, 'Could not process your photo. Please try again.', null);
    try { fs.unlinkSync(tempPath); } catch {}
  }
}

module.exports = handlePhotoInput;
