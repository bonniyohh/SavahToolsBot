const fs = require('fs');
const path = require('path');
const { getTempPath, cleanupFile } = require('../utils/helpers');
const { v4: uuidv4 } = require('uuid');

// PDF → TXT
async function pdfToTxt(inputPath) {
  const pdfParse = require('pdf-parse');
  const dataBuffer = fs.readFileSync(inputPath);
  const data = await pdfParse(dataBuffer);
  const outPath = getTempPath(`${uuidv4()}.txt`);
  fs.writeFileSync(outPath, data.text, 'utf-8');
  return outPath;
}

// DOCX → PDF (using pdf-lib + mammoth for text extraction)
async function docxToPdf(inputPath) {
  const mammoth = require('mammoth');
  const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');

  const result = await mammoth.extractRawText({ path: inputPath });
  const text = result.value;

  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontSize = 11;
  const margin = 50;
  const pageWidth = 595;
  const pageHeight = 842;
  const lineHeight = fontSize * 1.4;
  const maxWidth = pageWidth - margin * 2;

  const lines = [];
  for (const paragraph of text.split('\n')) {
    if (!paragraph.trim()) {
      lines.push('');
      continue;
    }
    // Word wrap
    const words = paragraph.split(' ');
    let currentLine = '';
    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const textWidth = font.widthOfTextAtSize(testLine, fontSize);
      if (textWidth > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    lines.push(currentLine);
  }

  // Paginate
  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;

  for (const line of lines) {
    if (y < margin + lineHeight) {
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      y = pageHeight - margin;
    }
    if (line.trim()) {
      page.drawText(line, { x: margin, y, size: fontSize, font, color: rgb(0, 0, 0) });
    }
    y -= lineHeight;
  }

  // Footer watermark on each page
  const pages = pdfDoc.getPages();
  for (const p of pages) {
    p.drawText('SavahToolsBot', {
      x: margin,
      y: 20,
      size: 8,
      font,
      color: rgb(0.6, 0.6, 0.6),
    });
  }

  const pdfBytes = await pdfDoc.save();
  const outPath = getTempPath(`${uuidv4()}.pdf`);
  fs.writeFileSync(outPath, pdfBytes);
  return outPath;
}

// PDF → DOCX (text extraction → docx)
async function pdfToDocx(inputPath) {
  const pdfParse = require('pdf-parse');
  const { Document, Packer, Paragraph, TextRun } = require('docx');

  const dataBuffer = fs.readFileSync(inputPath);
  const data = await pdfParse(dataBuffer);
  const paragraphs = data.text.split('\n').map((line) =>
    new Paragraph({
      children: [new TextRun({ text: line, size: 22 })],
    })
  );

  // Add watermark paragraph at end
  paragraphs.push(
    new Paragraph({
      children: [new TextRun({ text: 'Converted by SavahToolsBot', size: 16, color: '888888' })],
    })
  );

  const doc = new Document({ sections: [{ children: paragraphs }] });
  const buffer = await Packer.toBuffer(doc);
  const outPath = getTempPath(`${uuidv4()}.docx`);
  fs.writeFileSync(outPath, buffer);
  return outPath;
}

module.exports = { pdfToTxt, docxToPdf, pdfToDocx };
