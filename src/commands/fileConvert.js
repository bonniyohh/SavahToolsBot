const { setState, clearState, getState } = require('../utils/stateManager');
const { STATES } = require('../utils/constants');
const { fileConvertInline, cancelInline, homeInline } = require('../utils/keyboards');
const { sendTyping, sendError } = require('../utils/helpers');

async function handleFileCallback(bot, msg, query) {
  const chatId = msg.chat.id;
  const userId = query.from ? query.from.id : msg.from.id;
  const data = query.data;
  const isCallback = !!(query.id);

  if (data === 'file_menu') {
    const text = `📁 *File Converter*\n\nChoose a conversion type:`;
    if (isCallback) {
      try {
        await bot.editMessageText(text, {
          chat_id: chatId,
          message_id: msg.message_id,
          parse_mode: 'Markdown',
          ...fileConvertInline,
        });
        return;
      } catch {}
    }
    await bot.sendMessage(chatId, text, { parse_mode: 'Markdown', ...fileConvertInline });
    return;
  }

  if (data === 'convert_pdf_docx') {
    setState(userId, STATES.AWAIT_FILE_CONVERT, { type: 'pdf_docx' });
    await bot.sendMessage(chatId,
      `📄 *PDF → DOCX*\n\nSend me your PDF file and I'll convert it to a Word document.`,
      { parse_mode: 'Markdown', ...cancelInline }
    );
    return;
  }

  if (data === 'convert_docx_pdf') {
    setState(userId, STATES.AWAIT_FILE_CONVERT, { type: 'docx_pdf' });
    await bot.sendMessage(chatId,
      `📝 *DOCX → PDF*\n\nSend me your Word document (.docx) and I'll convert it to PDF.`,
      { parse_mode: 'Markdown', ...cancelInline }
    );
    return;
  }

  if (data === 'convert_pdf_txt') {
    setState(userId, STATES.AWAIT_FILE_CONVERT, { type: 'pdf_txt' });
    await bot.sendMessage(chatId,
      `🔤 *PDF → TXT*\n\nSend me your PDF file and I'll extract the text.`,
      { parse_mode: 'Markdown', ...cancelInline }
    );
    return;
  }
}

async function processFileConvert(bot, msg, filePath, fileName) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const { state, data } = getState(userId);

  if (state !== STATES.AWAIT_FILE_CONVERT) return;

  await sendTyping(bot, chatId);
  clearState(userId);

  const processingMsg = await bot.sendMessage(chatId, `⏳ Converting your file, please wait...`);

  try {
    const { pdfToDocx, docxToPdf, pdfToTxt } = require('../tools/fileTool');
    let outPath;
    let outName;
    let mimeType;

    const baseName = fileName.replace(/\.[^.]+$/, '');

    if (data.type === 'pdf_docx') {
      outPath = await pdfToDocx(filePath);
      outName = `${baseName}.docx`;
      mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    } else if (data.type === 'docx_pdf') {
      outPath = await docxToPdf(filePath);
      outName = `${baseName}.pdf`;
      mimeType = 'application/pdf';
    } else if (data.type === 'pdf_txt') {
      outPath = await pdfToTxt(filePath);
      outName = `${baseName}.txt`;
      mimeType = 'text/plain';
    }

    await bot.deleteMessage(chatId, processingMsg.message_id).catch(() => {});

    await bot.sendDocument(chatId, outPath, {
      caption: `✅ *Conversion Complete!*\n\n📎 File: \`${outName}\`\n\n_Converted by SavahToolsBot_`,
      parse_mode: 'Markdown',
      ...homeInline,
    }, {
      filename: outName,
      contentType: mimeType,
    });

    const fs = require('fs');
    try { fs.unlinkSync(outPath); } catch {}
    try { fs.unlinkSync(filePath); } catch {}

  } catch (err) {
    console.error('File convert error:', err.message);
    await bot.deleteMessage(chatId, processingMsg.message_id).catch(() => {});
    await sendError(bot, chatId, `Conversion failed: ${err.message || 'Please check the file and try again.'}`, 'file_menu');
  }
}

module.exports = handleFileCallback;
module.exports.processFileConvert = processFileConvert;
