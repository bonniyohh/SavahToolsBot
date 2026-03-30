const moment = require('moment-timezone');

function searchTimezone(query) {
  const q = query.trim().toLowerCase();

  // Try direct timezone name match first (e.g. "America/New_York")
  const allZones = moment.tz.names();
  const exactMatch = allZones.find((z) => z.toLowerCase() === q);
  if (exactMatch) return [exactMatch];

  // Try UTC offset format (e.g. "UTC+3", "UTC-5", "+3", "-5:30")
  const utcMatch = q.match(/^(utc)?([+-]\d{1,2})(:\d{2})?$/);
  if (utcMatch) {
    const offset = parseInt(utcMatch[2]);
    return allZones
      .filter((z) => {
        const off = moment.tz(z).utcOffset();
        return Math.round(off / 60) === offset;
      })
      .slice(0, 10);
  }

  // Search by city/country name
  const city = q.replace(/\s+/g, '_');
  const matches = allZones
    .filter((z) => z.toLowerCase().includes(city) || z.toLowerCase().split('/').pop().includes(city))
    .slice(0, 10);

  return matches;
}

function getTimezoneInfo(timezone) {
  const now = moment.tz(timezone);
  const offset = now.format('Z');
  const name = now.format('zzz');
  const time = now.format('dddd, MMMM D YYYY • HH:mm:ss');
  const date = now.format('YYYY-MM-DD');

  return {
    timezone,
    offset,
    abbreviation: name,
    localTime: time,
    date,
  };
}

function compareTimezones(tz1, tz2) {
  const t1 = moment.tz(tz1);
  const t2 = moment.tz(tz2);
  const diffMinutes = t2.utcOffset() - t1.utcOffset();
  const diffHours = diffMinutes / 60;
  return {
    tz1: getTimezoneInfo(tz1),
    tz2: getTimezoneInfo(tz2),
    diffHours,
  };
}

module.exports = { searchTimezone, getTimezoneInfo, compareTimezones };
