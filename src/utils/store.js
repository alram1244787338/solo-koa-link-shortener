const fs = require('fs');
const path = require('path');
const { nanoid } = require('nanoid');

const DATA_DIR = path.resolve(__dirname, '../../data');
const LINKS_FILE = path.join(DATA_DIR, 'links.json');
const MAX_RETRIES = 3;

let _writeQueue = Promise.resolve();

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

function createLink(originalUrl) {
  for (let attempt = 0; attempt < MAX_RETRIES; attempt += 1) {
    const shortCode = nanoid(6);
    if (getLink(shortCode)) {
      continue;
    }
    const all = readAll();
    if (all[shortCode]) {
      continue;
    }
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
  return null;
}

function getLink(shortCode) {
  const all = readAll();
  return all[shortCode] || null;
}

function incrementVisits(shortCode) {
  return new Promise((resolve, reject) => {
    _writeQueue = _writeQueue
      .then(() => {
        const all = readAll();
        if (!all[shortCode]) {
          resolve(null);
          return;
        }
        all[shortCode].visits += 1;
        writeAll(all);
        resolve(all[shortCode]);
      })
      .catch((err) => {
        reject(err);
      });
  });
}

module.exports = {
  createLink,
  getLink,
  incrementVisits,
};
