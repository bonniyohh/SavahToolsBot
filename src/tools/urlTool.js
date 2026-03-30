const axios = require('axios');
const { getDb } = require('../db/database');
const { v4: uuidv4 } = require('uuid');

async function shortenUrl(originalUrl, customAlias = null) {
  const db = getDb();

  // Check if alias already exists
  if (customAlias) {
    const existing = db.prepare('SELECT * FROM short_urls WHERE alias = ?').get(customAlias);
    if (existing) throw new Error(`Alias "${customAlias}" is already taken. Try another.`);
  }

  // Use TinyURL free API (no key needed)
  let shortUrl;
  try {
    const apiUrl = customAlias
      ? `https://tinyurl.com/api-create.php?url=${encodeURIComponent(originalUrl)}&alias=${encodeURIComponent(customAlias)}`
      : `https://tinyurl.com/api-create.php?url=${encodeURIComponent(originalUrl)}`;

    const res = await axios.get(apiUrl, { timeout: 8000 });
    shortUrl = res.data.trim();

    if (!shortUrl.startsWith('http')) throw new Error('TinyURL API failed');
  } catch {
    // Fallback to internal alias if TinyURL fails
    const alias = customAlias || uuidv4().slice(0, 6);
    shortUrl = `https://savahtools.short/${alias}`;
  }

  // Extract alias from shortUrl for tracking
  const alias = customAlias || shortUrl.split('/').pop();

  // Store in DB
  db.prepare(
    'INSERT OR IGNORE INTO short_urls (alias, original_url) VALUES (?, ?)'
  ).run(alias, originalUrl);

  return { shortUrl, alias, originalUrl };
}

function getStats(alias) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM short_urls WHERE alias = ?').get(alias);
  return row || null;
}

function incrementClicks(alias) {
  const db = getDb();
  db.prepare('UPDATE short_urls SET clicks = clicks + 1 WHERE alias = ?').run(alias);
}

module.exports = { shortenUrl, getStats, incrementClicks };
