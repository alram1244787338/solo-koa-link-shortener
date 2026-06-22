const fs = require('fs');
const path = require('path');

const DATA_DIR = path.resolve(__dirname, '../../data');
const LINKS_FILE = path.join(DATA_DIR, 'links.json');

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(LINKS_FILE)) {
    fs.writeFileSync(LINKS_FILE, JSON.stringify({}), 'utf8');
  }
}

function readAll() {
  ensureDataFile();
  const raw = fs.readFileSync(LINKS_FILE, 'utf8');
  try {
    const data = JSON.parse(raw);
    return data && typeof data === 'object' ? data : {};
  } catch (_) {
    return {};
  }
}

function writeAll(data) {
  ensureDataFile();
  const tmp = LINKS_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmp, LINKS_FILE);
}

function createLink(shortCode, originalUrl) {
  const all = readAll();
  const entry = {
    shortCode,
    originalUrl,
    visits: 0,
    createdAt: new Date().toISOString(),
  };
  all[shortCode] = entry;
  writeAll(all);
  return entry;
}

function getLink(shortCode) {
  const all = readAll();
  return all[shortCode] || null;
}

function incrementVisits(shortCode) {
  const all = readAll();
  if (!all[shortCode]) return null;
  all[shortCode].visits += 1;
  writeAll(all);
  return all[shortCode];
}

module.exports = {
  createLink,
  getLink,
  incrementVisits,
};
