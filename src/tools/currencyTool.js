const axios = require('axios');

// Uses exchangerate-api.com open endpoint — no API key needed
const BASE_URL = 'https://open.er-api.com/v6/latest';

const POPULAR_CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'AED', 'SAR', 'CAD', 'AUD', 'CHF', 'CNY'];

async function getRates(base = 'USD') {
  const res = await axios.get(`${BASE_URL}/${base.toUpperCase()}`, { timeout: 8000 });
  if (res.data.result !== 'success') throw new Error('Failed to fetch rates');
  return res.data.rates;
}

async function convertTwo(amount, from, to) {
  const rates = await getRates(from.toUpperCase());
  const toRate = rates[to.toUpperCase()];
  if (!toRate) throw new Error(`Currency "${to.toUpperCase()}" not found.`);
  const result = (amount * toRate).toFixed(4);
  return { from: from.toUpperCase(), to: to.toUpperCase(), amount, result };
}

async function convertMulti(amount, from) {
  const rates = await getRates(from.toUpperCase());
  const results = {};
  for (const cur of POPULAR_CURRENCIES) {
    if (cur === from.toUpperCase()) continue;
    if (rates[cur]) results[cur] = (amount * rates[cur]).toFixed(2);
  }
  return { from: from.toUpperCase(), amount, results };
}

async function listCurrencies() {
  const rates = await getRates('USD');
  return Object.keys(rates).sort();
}

module.exports = { convertTwo, convertMulti, listCurrencies };
