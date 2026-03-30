const QRCode = require('qrcode');
const Jimp = require('jimp');
const path = require('path');
const fs = require('fs');
const { getTempPath, cleanupFile } = require('../utils/helpers');
const { v4: uuidv4 } = require('uuid');

const WATERMARK = 'SavahToolsBot';

async function generateQR(text) {
  const filename = `qr_${uuidv4()}.png`;
  const filePath = getTempPath(filename);

  await QRCode.toFile(filePath, text, {
    width: 400,
    margin: 2,
    color: { dark: '#000000', light: '#FFFFFF' },
  });

  // Add watermark text at bottom
  const image = await Jimp.read(filePath);
  const font = await Jimp.loadFont(Jimp.FONT_SANS_16_BLACK);
  image.print(font, 0, image.bitmap.height - 24, {
    text: WATERMARK,
    alignmentX: Jimp.HORIZONTAL_ALIGN_CENTER,
    alignmentY: Jimp.VERTICAL_ALIGN_MIDDLE,
  }, image.bitmap.width, 24);

  await image.writeAsync(filePath);
  return filePath;
}

async function readQR(imagePath) {
  try {
    // Use jimp to read the image then decode
    const Jimp = require('jimp');
    const image = await Jimp.read(imagePath);
    const { data, width, height } = image.bitmap;

    // Use jsQR for decoding
    const jsQR = require('jsqr');
    const result = jsQR(data, width, height);

    if (result) return result.data;
    return null;
  } catch (err) {
    console.error('QR read error:', err.message);
    return null;
  }
}

module.exports = { generateQR, readQR };
