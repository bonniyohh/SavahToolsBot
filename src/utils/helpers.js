const fs = require('fs');
const path = require('path');

const TEMP_DIR = path.join(__dirname, '../../temp');
if (!fs.existsSync(TEMP_DIR)) fs.mkdirSync(TEMP_DIR, { recursive: true });

function getTempPath(filename) {
  return path.join(TEMP_DIR, filename);
}

function cleanupFile(filePath) {
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch {}
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isValidUrl(str) {
  try {
    new URL(str);
    return true;
  } catch {
    return false;
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function sendTyping(bot, chatId) {
  try {
    await bot.sendChatAction(chatId, 'typing');
  } catch {}
}

async function sendError(bot, chatId, message, retryCallback = null) {
  const { retryInline, homeInline } = require('./keyboards');
  const keyboard = retryCallback ? retryInline(retryCallback) : homeInline;
  await bot.sendMessage(chatId, `❌ *Oops!* ${message}`, {
    parse_mode: 'Markdown',
    ...keyboard,
  });
}

module.exports = {
  getTempPath,
  cleanupFile,
  formatBytes,
  isValidUrl,
  sleep,
  sendTyping,
  sendError,
  TEMP_DIR,
};
