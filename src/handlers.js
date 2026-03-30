const { getState, setState, clearState } = require('./utils/stateManager');
const { mainReplyKeyboard } = require('./utils/keyboards');
const { STATES, EMOJIS } = require('./utils/constants');
const { sendTyping } = require('./utils/helpers');

const handleStart = require('./commands/start');
const handleHelp = require('./commands/help');
const handleAbout = require('./commands/about');
const handleHome = require('./commands/home');

const handleQrCallback = require('./commands/qr');
const handleBarcodeCallback = require('./commands/barcode');
const handleCurrencyCallback = require('./commands/currency');
const handleTimezoneCallback = require('./commands/timezone');
const handleUrlCallback = require('./commands/url');
const handleFileCallback = require('./commands/fileConvert');

const handleTextInput = require('./commands/textInput');
const handleDocumentInput = require('./commands/documentInput');
const handlePhotoInput = require('./commands/photoInput');
const { handleHelpCallback, handleHelpBack } = require('./commands/help');
const { processTimezoneShow } = require('./commands/timezone');

function registerHandlers(bot) {
  // /start
  bot.onText(/\/start/, (msg) => {
    clearState(msg.from.id);
    handleStart(bot, msg);
  });

  // /help
  bot.onText(/\/help/, (msg) => handleHelp(bot, msg));

  // /about
  bot.onText(/\/about/, (msg) => handleAbout(bot, msg));

  // /qr
  bot.onText(/\/qr/, (msg) => {
    clearState(msg.from.id);
    handleQrCallback(bot, msg, { data: 'qr_menu', from: msg.from });
  });

  // /barcode
  bot.onText(/\/barcode/, (msg) => {
    clearState(msg.from.id);
    handleBarcodeCallback(bot, msg, { data: 'barcode_menu', from: msg.from });
  });

  // /currency
  bot.onText(/\/currency/, (msg) => {
    clearState(msg.from.id);
    handleCurrencyCallback(bot, msg, { data: 'currency_menu', from: msg.from });
  });

  // /timezone
  bot.onText(/\/timezone/, (msg) => {
    clearState(msg.from.id);
    handleTimezoneCallback(bot, msg, { data: 'timezone_menu', from: msg.from });
  });

  // /url
  bot.onText(/\/url/, (msg) => {
    clearState(msg.from.id);
    handleUrlCallback(bot, msg, { data: 'url_menu', from: msg.from });
  });

  // /convert
  bot.onText(/\/convert/, (msg) => {
    clearState(msg.from.id);
    handleFileCallback(bot, msg, { data: 'file_menu', from: msg.from });
  });

  // Reply keyboard button presses (text messages matching button labels)
  bot.on('message', async (msg) => {
    if (!msg.text) return;
    const text = msg.text.trim();
    const userId = msg.from.id;

    // Ignore commands
    if (text.startsWith('/')) return;

    const buttonMap = {
      [`${EMOJIS.file} File Convert`]: () => { clearState(userId); handleFileCallback(bot, msg, { data: 'file_menu', from: msg.from }); },
      [`${EMOJIS.qr} QR Code`]: () => { clearState(userId); handleQrCallback(bot, msg, { data: 'qr_menu', from: msg.from }); },
      [`${EMOJIS.barcode} Barcode`]: () => { clearState(userId); handleBarcodeCallback(bot, msg, { data: 'barcode_menu', from: msg.from }); },
      [`${EMOJIS.currency} Currency`]: () => { clearState(userId); handleCurrencyCallback(bot, msg, { data: 'currency_menu', from: msg.from }); },
      [`${EMOJIS.timezone} Timezone`]: () => { clearState(userId); handleTimezoneCallback(bot, msg, { data: 'timezone_menu', from: msg.from }); },
      [`${EMOJIS.url} URL Shortener`]: () => { clearState(userId); handleUrlCallback(bot, msg, { data: 'url_menu', from: msg.from }); },
      [`${EMOJIS.help} Help`]: () => handleHelp(bot, msg),
      [`${EMOJIS.about} About`]: () => handleAbout(bot, msg),
    };

    if (buttonMap[text]) {
      buttonMap[text]();
      return;
    }

    // Route to text input handler based on state
    const { state } = getState(userId);
    if (state !== STATES.IDLE) {
      await handleTextInput(bot, msg);
    }
  });

  // Document uploads
  bot.on('document', async (msg) => {
    await handleDocumentInput(bot, msg);
  });

  // Photo uploads
  bot.on('photo', async (msg) => {
    await handlePhotoInput(bot, msg);
  });

  // Callback queries (inline keyboard)
  bot.on('callback_query', async (query) => {
    const msg = query.message;
    const data = query.data;
    const userId = query.from.id;

    await bot.answerCallbackQuery(query.id);

    if (data === 'home' || data === 'cancel') {
      clearState(userId);
      await handleHome(bot, msg, query);
      return;
    }

    if (data === 'help_back') {
      await handleHelpBack(bot, msg);
      return;
    }

    if (data.startsWith('help_')) {
      await handleHelpCallback(bot, msg, query);
      return;
    }

    if (data.startsWith('timezone_show_')) {
      const tz = data.replace('timezone_show_', '');
      await processTimezoneShow(bot, msg, tz);
      return;
    }

    if (data.startsWith('qr_')) {
      await handleQrCallback(bot, msg, query);
    } else if (data.startsWith('barcode_')) {
      await handleBarcodeCallback(bot, msg, query);
    } else if (data.startsWith('currency_')) {
      await handleCurrencyCallback(bot, msg, query);
    } else if (data.startsWith('timezone_')) {
      await handleTimezoneCallback(bot, msg, query);
    } else if (data.startsWith('url_')) {
      await handleUrlCallback(bot, msg, query);
    } else if (data.startsWith('convert_') || data === 'file_menu') {
      await handleFileCallback(bot, msg, query);
    }
  });
}

module.exports = { registerHandlers };
