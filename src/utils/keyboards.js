const { EMOJIS } = require('./constants');

// Persistent reply keyboard (above typing bar)
const mainReplyKeyboard = {
  reply_markup: {
    keyboard: [
      [`${EMOJIS.file} File Convert`, `${EMOJIS.qr} QR Code`],
      [`${EMOJIS.barcode} Barcode`, `${EMOJIS.currency} Currency`],
      [`${EMOJIS.timezone} Timezone`, `${EMOJIS.url} URL Shortener`],
      [`${EMOJIS.help} Help`, `${EMOJIS.about} About`],
    ],
    resize_keyboard: true,
    persistent: true,
  },
};

// Inline keyboards
const homeInline = {
  reply_markup: {
    inline_keyboard: [
      [{ text: `${EMOJIS.home} Back to Home`, callback_data: 'home' }],
    ],
  },
};

const retryInline = (retryCallback) => ({
  reply_markup: {
    inline_keyboard: [
      [
        { text: '🔄 Try Again', callback_data: retryCallback },
        { text: `${EMOJIS.home} Home`, callback_data: 'home' },
      ],
    ],
  },
});

const fileConvertInline = {
  reply_markup: {
    inline_keyboard: [
      [{ text: '📄 PDF → DOCX', callback_data: 'convert_pdf_docx' }],
      [{ text: '📝 DOCX → PDF', callback_data: 'convert_docx_pdf' }],
      [{ text: '🔤 PDF → TXT', callback_data: 'convert_pdf_txt' }],
      [{ text: `${EMOJIS.home} Home`, callback_data: 'home' }],
    ],
  },
};

const qrMenuInline = {
  reply_markup: {
    inline_keyboard: [
      [{ text: '✨ Generate QR Code', callback_data: 'qr_generate' }],
      [{ text: '📷 Read QR from Image', callback_data: 'qr_read' }],
      [{ text: `${EMOJIS.home} Home`, callback_data: 'home' }],
    ],
  },
};

const barcodeMenuInline = {
  reply_markup: {
    inline_keyboard: [
      [{ text: '✨ Generate Barcode', callback_data: 'barcode_generate' }],
      [{ text: '📷 Read Barcode from Image', callback_data: 'barcode_read' }],
      [{ text: `${EMOJIS.home} Home`, callback_data: 'home' }],
    ],
  },
};

const currencyMenuInline = {
  reply_markup: {
    inline_keyboard: [
      [{ text: '🔄 Convert (2 currencies)', callback_data: 'currency_two' }],
      [{ text: '🌐 Convert to Multiple', callback_data: 'currency_multi' }],
      [{ text: '📋 List All Currencies', callback_data: 'currency_list' }],
      [{ text: `${EMOJIS.home} Home`, callback_data: 'home' }],
    ],
  },
};

const urlMenuInline = {
  reply_markup: {
    inline_keyboard: [
      [{ text: '✂️ Shorten URL', callback_data: 'url_shorten' }],
      [{ text: '🏷️ Shorten with Custom Alias', callback_data: 'url_alias' }],
      [{ text: '📊 Check Click Stats', callback_data: 'url_stats' }],
      [{ text: `${EMOJIS.home} Home`, callback_data: 'home' }],
    ],
  },
};

const cancelInline = {
  reply_markup: {
    inline_keyboard: [
      [{ text: '❌ Cancel', callback_data: 'cancel' }],
    ],
  },
};

module.exports = {
  mainReplyKeyboard,
  homeInline,
  retryInline,
  fileConvertInline,
  qrMenuInline,
  barcodeMenuInline,
  currencyMenuInline,
  urlMenuInline,
  cancelInline,
};
