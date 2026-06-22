const Koa = require('koa');
const bodyParser = require('koa-bodyparser');
const router = require('./routes');

const app = new Koa();
const PORT = process.env.PORT || 3000;

app.use(async (ctx, next) => {
  try {
    await next();
  } catch (err) {
    ctx.status = err.status || 500;
    ctx.body = { error: err.message || 'Internal server error' };
  }
});

app.use(bodyParser({
  onerror: (err, ctx) => {
    ctx.status = 400;
    ctx.body = { error: 'Invalid JSON body' };
    throw err;
  },
}));
app.use(router.routes());
app.use(router.allowedMethods({
  throw: true,
}));

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
