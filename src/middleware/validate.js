function validateShortenBody(ctx, next) {
  const { url } = ctx.request.body || {};

  if (!url || typeof url !== 'string') {
    ctx.status = 400;
    ctx.body = { error: 'Missing required field: url' };
    return;
  }

  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    ctx.status = 400;
    ctx.body = { error: 'URL must start with http:// or https://' };
    return;
  }

  try {
    new URL(url);
  } catch (_) {
    ctx.status = 400;
    ctx.body = { error: 'Invalid URL format' };
    return;
  }

  return next();
}

module.exports = {
  validateShortenBody,
};
