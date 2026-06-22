jest.mock('fs', () => {
  let files = {};
  return {
    existsSync: (p) => Object.prototype.hasOwnProperty.call(files, p),
    mkdirSync: () => {},
    writeFileSync: (p, content) => { files[p] = String(content); },
    readFileSync: (p) => (files[p] !== undefined ? files[p] : ''),
    renameSync: (from, to) => { files[to] = files[from]; delete files[from]; },
    __clear: () => { files = {}; },
  };
});

const fs = require('fs');
const store = require('../src/utils/store');

beforeEach(() => {
  fs.__clear();
});

describe('utils/store', () => {
  test('createLink generates a 6-char shortCode string', () => {
    const entry = store.createLink('https://example.com');
    expect(typeof entry.shortCode).toBe('string');
    expect(entry.shortCode).toHaveLength(6);
  });

  test('getLink returns the correct originalUrl', () => {
    const entry = store.createLink('https://example.com/path?q=1');
    const got = store.getLink(entry.shortCode);
    expect(got).not.toBeNull();
    expect(got.originalUrl).toBe('https://example.com/path?q=1');
    expect(got.shortCode).toBe(entry.shortCode);
    expect(got.visits).toBe(0);
    expect(got.createdAt).toBeDefined();
  });

  test('creating twice returns different shortCodes', () => {
    const a = store.createLink('https://a.com');
    const b = store.createLink('https://b.com');
    expect(a.shortCode).not.toBe(b.shortCode);
    expect(store.getLink(a.shortCode)).not.toBeNull();
    expect(store.getLink(b.shortCode)).not.toBeNull();
  });

  test('incrementVisits increments the counter sequentially', async () => {
    const entry = store.createLink('https://example.com');
    const after1 = await store.incrementVisits(entry.shortCode);
    expect(after1.visits).toBe(1);
    const after2 = await store.incrementVisits(entry.shortCode);
    expect(after2.visits).toBe(2);
    expect(store.getLink(entry.shortCode).visits).toBe(2);
  });

  test('concurrent incrementVisits (Promise.all x10) does not lose counts', async () => {
    const entry = store.createLink('https://example.com');
    const results = await Promise.all(
      Array.from({ length: 10 }, () => store.incrementVisits(entry.shortCode))
    );
    expect(results).toHaveLength(10);
    expect(results.every((r) => r !== null)).toBe(true);
    expect(store.getLink(entry.shortCode).visits).toBe(10);
  });

  test('incrementVisits on missing code resolves null', async () => {
    const res = await store.incrementVisits('no-such-code');
    expect(res).toBeNull();
  });
});
