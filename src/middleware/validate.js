function validateShortenBody(ctx, next) {
  const { url } = ctx.request.body || {};

  if (!url || typeof url !== 'string') {
    ctx.status = 400;
    ctx.body = { error: 'Missing required field: url' };
    return;
  }

  let parsed;
  try {
    parsed = new URL(url);
  } catch (_) {
    ctx.status = 400;
    ctx.body = { error: 'Invalid URL format' };
    return;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    ctx.status = 400;
    ctx.body = { error: 'URL must start with http:// or https://' };
    return;
  }

  return next();
}

module.exports = {
  validateShortenBody,
};
