# 🤖 SavahToolsBot

A free, all-in-one Telegram utility bot built with Node.js and hosted on Railway.app.
**No paid API keys required.**

> Built by [@savahvfx](https://t.me/savahvfx)

---

## 🛠 Features

| Tool | Description |
|------|-------------|
| 📁 File Converter | PDF ↔ DOCX, PDF → TXT |
| 🔲 QR Code | Generate & read QR codes |
| ▦ Barcode | Generate & read barcodes (Code 128) |
| 💱 Currency | Live rates, 2-way & multi conversion |
| 🌍 Timezone | Lookup by city or UTC offset |
| 🔗 URL Shortener | Shorten + custom alias + click stats |

---

## 🚀 Setup & Deployment

### 1. Clone the repo
```bash
git clone https://github.com/yourusername/savah-tools-bot.git
cd savah-tools-bot
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment
```bash
cp .env.example .env
# Edit .env and add your BOT_TOKEN from @BotFather
```

### 4. Run locally
```bash
npm start
```

---

## ☁️ Deploy to Railway

1. Push your code to GitHub
2. Go to [railway.app](https://railway.app) and create a new project
3. Connect your GitHub repo
4. Add environment variable: `BOT_TOKEN = your_token_here`
5. Railway will auto-detect the `Dockerfile` and deploy

---

## 📁 Project Structure

```
savah-tools-bot/
├── src/
│   ├── index.js              # Entry point
│   ├── handlers.js           # Main router
│   ├── commands/
│   │   ├── start.js
│   │   ├── home.js
│   │   ├── help.js
│   │   ├── about.js
│   │   ├── qr.js
│   │   ├── barcode.js
│   │   ├── currency.js
│   │   ├── timezone.js
│   │   ├── url.js
│   │   ├── fileConvert.js
│   │   ├── textInput.js
│   │   ├── documentInput.js
│   │   └── photoInput.js
│   ├── tools/
│   │   ├── qrTool.js
│   │   ├── barcodeTool.js
│   │   ├── currencyTool.js
│   │   ├── timezoneTool.js
│   │   ├── urlTool.js
│   │   └── fileTool.js
│   ├── utils/
│   │   ├── constants.js
│   │   ├── stateManager.js
│   │   ├── keyboards.js
│   │   └── helpers.js
│   └── db/
│       └── database.js
├── data/                     # SQLite DB (auto-created)
├── temp/                     # Temp files (auto-created)
├── Dockerfile
├── railway.toml
├── .env.example
└── package.json
```

---

## 🔧 Commands

| Command | Description |
|---------|-------------|
| `/start` | Welcome message & main menu |
| `/help` | Full guide for each tool |
| `/about` | Bot info & owner credit |
| `/qr` | Open QR Code tool |
| `/barcode` | Open Barcode tool |
| `/currency` | Open Currency Converter |
| `/timezone` | Open Timezone Checker |
| `/url` | Open URL Shortener |
| `/convert` | Open File Converter |

---

## 📦 Dependencies

All free, no API keys needed:

- `node-telegram-bot-api` — Telegram bot framework
- `better-sqlite3` — Local database for URL tracking
- `qrcode` — QR code generation
- `bwip-js` — Barcode generation
- `jimp` — Image processing & watermarking
- `mammoth` — DOCX text extraction
- `pdf-lib` — PDF creation
- `pdf-parse` — PDF text extraction
- `moment-timezone` — Timezone lookup
- `axios` — HTTP requests
- `uuid` — Unique file names

---

## 👤 Owner

**@savahvfx** — [Telegram](https://t.me/savahvfx)
