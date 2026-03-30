const { setState, clearState } = require('../utils/stateManager');
const { STATES } = require('../utils/constants');
const { cancelInline, homeInline } = require('../utils/keyboards');
const { sendTyping, sendError } = require('../utils/helpers');

const timezoneMenuInline = {
  reply_markup: {
    inline_keyboard: [
      [{ text: '🔍 Search Timezone', callback_data: 'timezone_search' }],
      [{ text: '🏠 Home', callback_data: 'home' }],
    ],
  },
};

async function handleTimezoneCallback(bot, msg, query) {
  const chatId = msg.chat.id;
  const userId = query.from ? query.from.id : msg.from.id;
  const data = query.data;
  const isCallback = !!(query.id);

  if (data === 'timezone_menu') {
    const text = `🌍 *Timezone Checker*\n\nSearch by city name or UTC offset to get the current local time anywhere in the world.`;
    if (isCallback) {
      try {
        await bot.editMessageText(text, {
          chat_id: chatId,
          message_id: msg.message_id,
          parse_mode: 'Markdown',
          ...timezoneMenuInline,
        });
        return;
      } catch {}
    }
    await bot.sendMessage(chatId, text, { parse_mode: 'Markdown', ...timezoneMenuInline });
    return;
  }

  if (data === 'timezone_search') {
    setState(userId, STATES.AWAIT_TIMEZONE_QUERY);
    await bot.sendMessage(chatId,
      `🌍 *Timezone Search*\n\nEnter a city name or UTC offset:\n\n📍 Examples:\n• \`London\`\n• \`Dubai\`\n• \`New York\`\n• \`UTC+3\`\n• \`America/Chicago\``,
      { parse_mode: 'Markdown', ...cancelInline }
    );
    return;
  }
}

async function processTimezoneInput(bot, msg, text) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  await sendTyping(bot, chatId);
  clearState(userId);

  try {
    const { searchTimezone, getTimezoneInfo } = require('../tools/timezoneTool');
    const matches = searchTimezone(text);

    if (!matches || matches.length === 0) {
      await sendError(bot, chatId,
        `No timezone found for "*${text}*". Try a city name like \`London\` or offset like \`UTC+3\`.`,
        'timezone_search'
      );
      return;
    }

    if (matches.length === 1) {
      const info = getTimezoneInfo(matches[0]);
      await bot.sendMessage(chatId,
        `🌍 *Timezone Info*\n\n` +
        `📍 *Zone:* \`${info.timezone}\`\n` +
        `🕐 *Local Time:* ${info.localTime}\n` +
        `🌐 *UTC Offset:* ${info.offset}\n` +
        `🏷 *Abbreviation:* ${info.abbreviation}`,
        { parse_mode: 'Markdown', ...homeInline }
      );
    } else {
      // Multiple matches — show inline selection
      const buttons = matches.slice(0, 8).map((tz) => [{ text: tz, callback_data: `timezone_show_${tz}` }]);
      buttons.push([{ text: '🏠 Home', callback_data: 'home' }]);
      await bot.sendMessage(chatId,
        `🌍 Found *${matches.length}* matching timezones. Choose one:`,
        {
          parse_mode: 'Markdown',
          reply_markup: { inline_keyboard: buttons },
        }
      );
    }
  } catch (err) {
    console.error('Timezone error:', err.message);
    await sendError(bot, chatId, 'Could not look up timezone. Please try again.', 'timezone_search');
  }
}

async function processTimezoneShow(bot, msg, timezone) {
  const chatId = msg.chat.id;
  const { getTimezoneInfo } = require('../tools/timezoneTool');

  try {
    const info = getTimezoneInfo(timezone);
    try {
      await bot.editMessageText(
        `🌍 *Timezone Info*\n\n` +
        `📍 *Zone:* \`${info.timezone}\`\n` +
        `🕐 *Local Time:* ${info.localTime}\n` +
        `🌐 *UTC Offset:* ${info.offset}\n` +
        `🏷 *Abbreviation:* ${info.abbreviation}`,
        {
          chat_id: chatId,
          message_id: msg.message_id,
          parse_mode: 'Markdown',
          ...homeInline,
        }
      );
    } catch {
      await bot.sendMessage(chatId,
        `🌍 *Timezone Info*\n\n` +
        `📍 *Zone:* \`${info.timezone}\`\n` +
        `🕐 *Local Time:* ${info.localTime}\n` +
        `🌐 *UTC Offset:* ${info.offset}\n` +
        `🏷 *Abbreviation:* ${info.abbreviation}`,
        { parse_mode: 'Markdown', ...homeInline }
      );
    }
  } catch (err) {
    await sendError(bot, chatId, 'Could not get timezone info.', 'timezone_search');
  }
}

module.exports = handleTimezoneCallback;
module.exports.processTimezoneInput = processTimezoneInput;
module.exports.processTimezoneShow = processTimezoneShow;
