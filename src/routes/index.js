const Router = require('koa-router');
const store = require('../utils/store');
const { validateShortenBody } = require('../middleware/validate');

const router = new Router();

router.get('/', (ctx) => {
  ctx.body = { message: 'ok' };
});

router.post('/api/shorten', validateShortenBody, (ctx) => {
  const { url } = ctx.request.body;
  const entry = store.createLink(url);
  if (!entry) {
    ctx.status = 500;
    ctx.body = { error: 'Failed to generate unique short code after retries' };
    return;
  }
  ctx.status = 201;
  ctx.body = {
    shortCode: entry.shortCode,
    shortUrl: `${ctx.protocol}://${ctx.host}/${entry.shortCode}`,
  };
});

router.get('/api/stats/:code', (ctx) => {
  const { code } = ctx.params;
  const entry = store.getLink(code);
  if (!entry) {
    ctx.status = 404;
    ctx.body = { error: 'Short code not found' };
    return;
  }
  ctx.body = {
    shortCode: entry.shortCode,
    originalUrl: entry.originalUrl,
    visits: entry.visits,
    createdAt: entry.createdAt,
  };
});

router.get('/:code', async (ctx) => {
  const { code } = ctx.params;
  const entry = await store.incrementVisits(code);
  if (!entry) {
    ctx.status = 404;
    ctx.body = { error: 'Short code not found' };
    return;
  }
  ctx.status = 301;
  ctx.redirect(entry.originalUrl);
});

module.exports = router;
