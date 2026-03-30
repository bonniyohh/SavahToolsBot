require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const { initDb } = require('./db/database');
const { registerHandlers } = require('./handlers');

const TOKEN = process.env.BOT_TOKEN;
if (!TOKEN) {
  console.error('❌ BOT_TOKEN is not set in environment variables.');
  process.exit(1);
}

const bot = new TelegramBot(TOKEN, { polling: true });

initDb();

registerHandlers(bot);

bot.on('polling_error', (err) => {
  console.error('Polling error:', err.message);
});

console.log('🤖 SavahToolsBot is running...');
