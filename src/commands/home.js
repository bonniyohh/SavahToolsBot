const { mainReplyKeyboard } = require('../utils/keyboards');
const { BOT_NAME, EMOJIS } = require('../utils/constants');

async function handleHome(bot, msg, query) {
  const text = `🏠 *${BOT_NAME} — Main Menu*\n\nChoose a tool from the buttons below or use a command:`;

  if (query && query.id) {
    // Called from inline callback — edit or send new
    try {
      await bot.editMessageText(text, {
        chat_id: msg.chat.id,
        message_id: msg.message_id,
        parse_mode: 'Markdown',
      });
    } catch {
      await bot.sendMessage(msg.chat.id, text, {
        parse_mode: 'Markdown',
        ...mainReplyKeyboard,
      });
    }
  } else {
    await bot.sendMessage(msg.chat.id, text, {
      parse_mode: 'Markdown',
      ...mainReplyKeyboard,
    });
  }
}

module.exports = handleHome;
