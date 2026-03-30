const { getState } = require('../utils/stateManager');
const { STATES } = require('../utils/constants');

const { processQrGenerate } = require('./qr');
const { processBarcodeGenerate } = require('./barcode');
const { processCurrencyInput } = require('./currency');
const { processTimezoneInput } = require('./timezone');
const { processTimezoneShow } = require('./timezone');
const { processUrlInput } = require('./url');

async function handleTextInput(bot, msg) {
  const { state } = getState(msg.from.id);
  const text = msg.text.trim();

  switch (state) {
    case STATES.AWAIT_QR_INPUT:
      await processQrGenerate(bot, msg, text);
      break;

    case STATES.AWAIT_BARCODE_INPUT:
      await processBarcodeGenerate(bot, msg, text);
      break;

    case STATES.AWAIT_CURRENCY_FROM:
    case STATES.AWAIT_CURRENCY_TO:
    case STATES.AWAIT_CURRENCY_AMOUNT:
    case STATES.AWAIT_CURRENCY_MULTI_FROM:
    case STATES.AWAIT_CURRENCY_MULTI_AMOUNT:
      await processCurrencyInput(bot, msg, text);
      break;

    case STATES.AWAIT_TIMEZONE_QUERY:
      await processTimezoneInput(bot, msg, text);
      break;

    case STATES.AWAIT_URL_SHORTEN:
    case STATES.AWAIT_URL_ALIAS:
    case STATES.AWAIT_URL_STATS:
      await processUrlInput(bot, msg, text);
      break;

    default:
      break;
  }
}

module.exports = handleTextInput;
