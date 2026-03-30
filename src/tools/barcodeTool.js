const bwipjs = require('bwip-js');
const Jimp = require('jimp');
const { getTempPath } = require('../utils/helpers');
const { v4: uuidv4 } = require('uuid');

const WATERMARK = 'SavahToolsBot';

async function generateBarcode(text) {
  const filename = `barcode_${uuidv4()}.png`;
  const filePath = getTempPath(filename);

  const png = await bwipjs.toBuffer({
    bcid: 'code128',
    text: text,
    scale: 3,
    height: 20,
    includetext: true,
    textxalign: 'center',
  });

  // Write buffer to file
  const fs = require('fs');
  fs.writeFileSync(filePath, png);

  // Add watermark
  const image = await Jimp.read(filePath);
  const font = await Jimp.loadFont(Jimp.FONT_SANS_16_BLACK);

  // Extend canvas to fit watermark
  const newHeight = image.bitmap.height + 24;
  const newImage = new Jimp(image.bitmap.width, newHeight, 0xffffffff);
  newImage.composite(image, 0, 0);
  newImage.print(font, 0, image.bitmap.height, {
    text: WATERMARK,
    alignmentX: Jimp.HORIZONTAL_ALIGN_CENTER,
    alignmentY: Jimp.VERTICAL_ALIGN_MIDDLE,
  }, image.bitmap.width, 24);

  await newImage.writeAsync(filePath);
  return filePath;
}

async function readBarcode(imagePath) {
  try {
    const jsQR = require('jsqr');
    const Jimp = require('jimp');
    const image = await Jimp.read(imagePath);
    const { data, width, height } = image.bitmap;
    // jsQR can sometimes pick up barcodes
    const result = jsQR(data, width, height);
    if (result) return result.data;

    // Fallback: try with grayscale
    image.grayscale();
    const result2 = jsQR(image.bitmap.data, image.bitmap.width, image.bitmap.height);
    if (result2) return result2.data;

    return null;
  } catch (err) {
    console.error('Barcode read error:', err.message);
    return null;
  }
}

module.exports = { generateBarcode, readBarcode };
