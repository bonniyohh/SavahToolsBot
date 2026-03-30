const { setState, clearState, getState, updateData } = require('../utils/stateManager');
const { STATES } = require('../utils/constants');
const { urlMenuInline, cancelInline, homeInline } = require('../utils/keyboards');
const { sendTyping, sendError, isValidUrl } = require('../utils/helpers');

async function handleUrlCallback(bot, msg, query) {
  const chatId = msg.chat.id;
  const userId = query.from ? query.from.id : msg.from.id;
  const data = query.data;
  const isCallback = !!(query.id);

  if (data === 'url_menu') {
    const text = `🔗 *URL Shortener*\n\nWhat would you like to do?`;
    if (isCallback) {
      try {
        await bot.editMessageText(text, {
          chat_id: chatId,
          message_id: msg.message_id,
          parse_mode: 'Markdown',
          ...urlMenuInline,
        });
        return;
      } catch {}
    }
    await bot.sendMessage(chatId, text, { parse_mode: 'Markdown', ...urlMenuInline });
    return;
  }

  if (data === 'url_shorten') {
    setState(userId, STATES.AWAIT_URL_SHORTEN);
    await bot.sendMessage(chatId,
      `✂️ *Shorten URL*\n\nSend me the URL you want to shorten:`,
      { parse_mode: 'Markdown', ...cancelInline }
    );
    return;
  }

  if (data === 'url_alias') {
    setState(userId, STATES.AWAIT_URL_SHORTEN);
    updateData(userId, { withAlias: true });
    await bot.sendMessage(chatId,
      `🏷️ *Custom Alias URL Shortener*\n\nStep 1/2: Send me the URL you want to shorten:`,
      { parse_mode: 'Markdown', ...cancelInline }
    );
    return;
  }

  if (data === 'url_stats') {
    setState(userId, STATES.AWAIT_URL_STATS);
    await bot.sendMessage(chatId,
      `📊 *Check Click Stats*\n\nSend me the alias you used when shortening the URL.\n\nExample: if your link was \`tinyurl.com/my-link\`, send \`my-link\``,
      { parse_mode: 'Markdown', ...cancelInline }
    );
    return;
  }
}

async function processUrlInput(bot, msg, text) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const { state, data } = getState(userId);

  // Stats check
  if (state === STATES.AWAIT_URL_STATS) {
    clearState(userId);
    const { getStats } = require('../tools/urlTool');
    const row = getStats(text.trim());
    if (!row) {
      await sendError(bot, chatId, `No record found for alias \`${text.trim()}\`. Only aliases created through this bot are tracked.`, 'url_stats');
    } else {
      await bot.sendMessage(chatId,
        `📊 *Click Stats*\n\n🏷 Alias: \`${row.alias}\`\n🔗 Original: ${row.original_url}\n👆 Clicks: *${row.clicks}*\n📅 Created: ${row.created_at}`,
        { parse_mode: 'Markdown', ...homeInline }
      );
    }
    return;
  }

  // URL entry (step 1 for both shorten and alias)
  if (state === STATES.AWAIT_URL_SHORTEN) {
    if (!isValidUrl(text.trim())) {
      await bot.sendMessage(chatId, `⚠️ That doesn't look like a valid URL. Please include \`https://\` or \`http://\``, { parse_mode: 'Markdown', ...cancelInline });
      return;
    }

    if (data.withAlias) {
      updateData(userId, { url: text.trim() });
      setState(userId, STATES.AWAIT_URL_ALIAS);
      await bot.sendMessage(chatId,
        `🏷️ Step 2/2: Enter your desired alias.\n\nOnly letters, numbers and hyphens. Example: \`my-link\``,
        { parse_mode: 'Markdown', ...cancelInline }
      );
      return;
    }

    // No alias — shorten directly
    clearState(userId);
    await sendTyping(bot, chatId);
    try {
      const { shortenUrl } = require('../tools/urlTool');
      const result = await shortenUrl(text.trim());
      await bot.sendMessage(chatId,
        `✅ *URL Shortened!*\n\n🔗 Short URL: ${result.shortUrl}\n📎 Original: ${result.originalUrl}`,
        { parse_mode: 'Markdown', ...homeInline }
      );
    } catch (err) {
      await sendError(bot, chatId, err.message || 'Could not shorten URL.', 'url_shorten');
    }
    return;
  }

  // Alias entry (step 2)
  if (state === STATES.AWAIT_URL_ALIAS) {
    const alias = text.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (!alias || alias.length < 2) {
      await bot.sendMessage(chatId, `⚠️ Alias too short or invalid. Use letters, numbers and hyphens only.`, { parse_mode: 'Markdown', ...cancelInline });
      return;
    }
    clearState(userId);
    await sendTyping(bot, chatId);
    try {
      const { shortenUrl } = require('../tools/urlTool');
      const result = await shortenUrl(data.url, alias);
      await bot.sendMessage(chatId,
        `✅ *URL Shortened with Custom Alias!*\n\n🔗 Short URL: ${result.shortUrl}\n🏷 Alias: \`${alias}\`\n📎 Original: ${result.originalUrl}\n\n_Use /url → Check Stats to track clicks_`,
        { parse_mode: 'Markdown', ...homeInline }
      );
    } catch (err) {
      await sendError(bot, chatId, err.message || 'Could not shorten URL.', 'url_alias');
    }
    return;
  }
}

module.exports = handleUrlCallback;
module.exports.processUrlInput = processUrlInput;
