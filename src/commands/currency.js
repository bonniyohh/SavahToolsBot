const { setState, clearState, getState, updateData } = require('../utils/stateManager');
const { STATES } = require('../utils/constants');
const { currencyMenuInline, cancelInline, homeInline } = require('../utils/keyboards');
const { sendTyping, sendError } = require('../utils/helpers');

async function handleCurrencyCallback(bot, msg, query) {
  const chatId = msg.chat.id;
  const userId = query.from ? query.from.id : msg.from.id;
  const data = query.data;
  const isCallback = !!(query.id);

  if (data === 'currency_menu') {
    const text = `💱 *Currency Converter*\n\nWhat would you like to do?`;
    if (isCallback) {
      try {
        await bot.editMessageText(text, {
          chat_id: chatId,
          message_id: msg.message_id,
          parse_mode: 'Markdown',
          ...currencyMenuInline,
        });
        return;
      } catch {}
    }
    await bot.sendMessage(chatId, text, { parse_mode: 'Markdown', ...currencyMenuInline });
    return;
  }

  if (data === 'currency_two') {
    setState(userId, STATES.AWAIT_CURRENCY_FROM);
    await bot.sendMessage(chatId,
      `💱 *Convert Currency*\n\nStep 1/3: Enter the *FROM* currency code.\n\nExample: \`USD\` \`EUR\` \`GBP\` \`AED\``,
      { parse_mode: 'Markdown', ...cancelInline }
    );
    return;
  }

  if (data === 'currency_multi') {
    setState(userId, STATES.AWAIT_CURRENCY_MULTI_FROM);
    await bot.sendMessage(chatId,
      `🌐 *Convert to Multiple Currencies*\n\nStep 1/2: Enter the *FROM* currency code.\n\nExample: \`USD\` \`EUR\` \`GBP\``,
      { parse_mode: 'Markdown', ...cancelInline }
    );
    return;
  }

  if (data === 'currency_list') {
    await sendTyping(bot, chatId);
    try {
      const { listCurrencies } = require('../tools/currencyTool');
      const currencies = await listCurrencies();
      const chunks = [];
      let chunk = '';
      for (const c of currencies) {
        if ((chunk + c + ' ').length > 3000) {
          chunks.push(chunk);
          chunk = '';
        }
        chunk += `\`${c}\` `;
      }
      if (chunk) chunks.push(chunk);

      await bot.sendMessage(chatId,
        `📋 *Supported Currencies (${currencies.length} total):*\n\n${chunks[0]}`,
        { parse_mode: 'Markdown', ...homeInline }
      );
    } catch (err) {
      await sendError(bot, chatId, 'Could not fetch currency list. Please try again.', 'currency_list');
    }
    return;
  }
}

async function processCurrencyInput(bot, msg, text) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const { state, data } = getState(userId);
  const input = text.trim().toUpperCase();

  // --- Two-currency flow ---
  if (state === STATES.AWAIT_CURRENCY_FROM) {
    if (!/^[A-Z]{3}$/.test(input)) {
      await bot.sendMessage(chatId, `⚠️ Please enter a valid 3-letter currency code (e.g. \`USD\`).`, { parse_mode: 'Markdown', ...cancelInline });
      return;
    }
    updateData(userId, { from: input });
    setState(userId, STATES.AWAIT_CURRENCY_TO);
    await bot.sendMessage(chatId,
      `💱 Step 2/3: Enter the *TO* currency code.\n\nExample: \`EUR\` \`AED\` \`JPY\``,
      { parse_mode: 'Markdown', ...cancelInline }
    );
    return;
  }

  if (state === STATES.AWAIT_CURRENCY_TO) {
    if (!/^[A-Z]{3}$/.test(input)) {
      await bot.sendMessage(chatId, `⚠️ Please enter a valid 3-letter currency code (e.g. \`EUR\`).`, { parse_mode: 'Markdown', ...cancelInline });
      return;
    }
    updateData(userId, { to: input });
    setState(userId, STATES.AWAIT_CURRENCY_AMOUNT);
    await bot.sendMessage(chatId,
      `💱 Step 3/3: Enter the *amount* to convert.\n\nExample: \`100\` \`50.5\``,
      { parse_mode: 'Markdown', ...cancelInline }
    );
    return;
  }

  if (state === STATES.AWAIT_CURRENCY_AMOUNT) {
    const amount = parseFloat(text.replace(',', '.'));
    if (isNaN(amount) || amount <= 0) {
      await bot.sendMessage(chatId, `⚠️ Please enter a valid positive number.`, { parse_mode: 'Markdown', ...cancelInline });
      return;
    }
    clearState(userId);
    await sendTyping(bot, chatId);
    try {
      const { convertTwo } = require('../tools/currencyTool');
      const result = await convertTwo(amount, data.from, data.to);
      await bot.sendMessage(chatId,
        `✅ *Currency Conversion*\n\n💵 ${result.amount} *${result.from}* = 💶 *${result.result} ${result.to}*\n\n_Live rates via open.er-api.com_`,
        { parse_mode: 'Markdown', ...homeInline }
      );
    } catch (err) {
      await sendError(bot, chatId, `${err.message || 'Conversion failed.'}`, 'currency_two');
    }
    return;
  }

  // --- Multi-currency flow ---
  if (state === STATES.AWAIT_CURRENCY_MULTI_FROM) {
    if (!/^[A-Z]{3}$/.test(input)) {
      await bot.sendMessage(chatId, `⚠️ Please enter a valid 3-letter currency code (e.g. \`USD\`).`, { parse_mode: 'Markdown', ...cancelInline });
      return;
    }
    updateData(userId, { from: input });
    setState(userId, STATES.AWAIT_CURRENCY_MULTI_AMOUNT);
    await bot.sendMessage(chatId,
      `🌐 Step 2/2: Enter the *amount* to convert.\n\nExample: \`100\``,
      { parse_mode: 'Markdown', ...cancelInline }
    );
    return;
  }

  if (state === STATES.AWAIT_CURRENCY_MULTI_AMOUNT) {
    const amount = parseFloat(text.replace(',', '.'));
    if (isNaN(amount) || amount <= 0) {
      await bot.sendMessage(chatId, `⚠️ Please enter a valid positive number.`, { parse_mode: 'Markdown', ...cancelInline });
      return;
    }
    clearState(userId);
    await sendTyping(bot, chatId);
    try {
      const { convertMulti } = require('../tools/currencyTool');
      const result = await convertMulti(amount, data.from);
      let lines = `✅ *${result.amount} ${result.from} equals:*\n\n`;
      for (const [cur, val] of Object.entries(result.results)) {
        lines += `• *${cur}:* ${val}\n`;
      }
      lines += `\n_Live rates via open.er-api.com_`;
      await bot.sendMessage(chatId, lines, { parse_mode: 'Markdown', ...homeInline });
    } catch (err) {
      await sendError(bot, chatId, `${err.message || 'Conversion failed.'}`, 'currency_multi');
    }
    return;
  }
}

module.exports = handleCurrencyCallback;
module.exports.processCurrencyInput = processCurrencyInput;
