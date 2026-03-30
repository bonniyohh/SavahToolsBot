const fs = require('fs');
const path = require('path');
const axios = require('axios');
const { getState } = require('../utils/stateManager');
const { STATES } = require('../utils/constants');
const { getTempPath, sendError } = require('../utils/helpers');
const { v4: uuidv4 } = require('uuid');

const { processFileConvert } = require('./fileConvert');

async function downloadFile(bot, fileId, destPath) {
  const fileInfo = await bot.getFile(fileId);
  const fileUrl = `https://api.telegram.org/file/bot${process.env.BOT_TOKEN}/${fileInfo.file_path}`;
  const res = await axios.get(fileUrl, { responseType: 'arraybuffer', timeout: 30000 });
  fs.writeFileSync(destPath, res.data);
}

async function handleDocumentInput(bot, msg) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const { state, data } = getState(userId);

  if (state !== STATES.AWAIT_FILE_CONVERT) {
    await bot.sendMessage(chatId,
      `📎 I received your file! Please choose a conversion type first using 📁 *File Convert*.`,
      { parse_mode: 'Markdown' }
    );
    return;
  }

  const doc = msg.document;
  const fileName = doc.file_name || 'file';
  const mimeType = doc.mime_type || '';
  const fileSize = doc.file_size || 0;

  // Validate file size (20MB limit)
  if (fileSize > 20 * 1024 * 1024) {
    await sendError(bot, chatId, 'File is too large. Maximum allowed size is *20MB*.', 'file_menu');
    return;
  }

  // Validate file type
  const validTypes = {
    pdf_docx: ['.pdf', 'application/pdf'],
    docx_pdf: ['.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    pdf_txt: ['.pdf', 'application/pdf'],
  };

  const allowed = validTypes[data.type];
  const ext = path.extname(fileName).toLowerCase();
  if (allowed && !allowed.includes(ext) && !allowed.includes(mimeType)) {
    const expectedExt = data.type === 'docx_pdf' ? '.docx' : '.pdf';
    await sendError(bot, chatId, `Wrong file type! Please send a \`${expectedExt}\` file.`, 'file_menu');
    return;
  }

  const tempPath = getTempPath(`${uuidv4()}${ext}`);

  try {
    await bot.sendChatAction(chatId, 'upload_document');
    await downloadFile(bot, doc.file_id, tempPath);
    await processFileConvert(bot, msg, tempPath, fileName);
  } catch (err) {
    console.error('Document download error:', err.message);
    await sendError(bot, chatId, 'Could not download your file. Please try again.', 'file_menu');
    try { fs.unlinkSync(tempPath); } catch {}
  }
}

module.exports = handleDocumentInput;
module.exports.downloadFile = downloadFile;
