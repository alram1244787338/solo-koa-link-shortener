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

const request = require('supertest');
const fs = require('fs');
const app = require('../src/app');

beforeEach(() => {
  fs.__clear();
});

function createLink(url) {
  return request(app.callback())
    .post('/api/shorten')
    .send({ url })
    .then((res) => res.body);
}

describe('routes', () => {
  test('GET / returns ok', async () => {
    const res = await request(app.callback()).get('/');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: 'ok' });
  });

  test('POST /api/shorten returns 201 with shortCode and shortUrl', async () => {
    const res = await request(app.callback())
      .post('/api/shorten')
      .send({ url: 'https://example.com' });
    expect(res.status).toBe(201);
    expect(typeof res.body.shortCode).toBe('string');
    expect(res.body.shortCode).toHaveLength(6);
    expect(res.body.shortUrl).toContain('/' + res.body.shortCode);
  });

  test('GET /:code redirects 301 to the original URL', async () => {
    const created = await createLink('https://example.com/dest');
    const res = await request(app.callback())
      .get('/' + created.shortCode)
      .redirects(0);
    expect(res.status).toBe(301);
    expect(res.headers.location).toBe('https://example.com/dest');
  });

  test('GET /api/stats/:code returns stats after a visit', async () => {
    const created = await createLink('https://example.com/stats');
    await request(app.callback()).get('/' + created.shortCode).redirects(0);
    const res = await request(app.callback()).get('/api/stats/' + created.shortCode);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      shortCode: created.shortCode,
      originalUrl: 'https://example.com/stats',
      visits: 1,
    });
    expect(res.body.createdAt).toBeDefined();
  });

  test('GET /:code with non-existent code returns 404', async () => {
    const res = await request(app.callback()).get('/nosuchcode').redirects(0);
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Short code not found' });
  });

  test('GET /api/stats/:code with non-existent code returns 404', async () => {
    const res = await request(app.callback()).get('/api/stats/nosuchcode');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Short code not found' });
  });
});
