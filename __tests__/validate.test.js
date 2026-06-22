const { validateShortenBody } = require('../src/middleware/validate');

function run(body) {
  let nextCalled = false;
  const ctx = { request: { body }, status: null, body: null };
  validateShortenBody(ctx, () => { nextCalled = true; });
  return { ctx, nextCalled };
}

describe('middleware/validate', () => {
  test('valid http URL passes through to next()', () => {
    const { ctx, nextCalled } = run({ url: 'http://example.com' });
    expect(nextCalled).toBe(true);
    expect(ctx.status).toBeNull();
  });

  test('valid https URL passes through to next()', () => {
    const { nextCalled } = run({ url: 'https://example.com/a/b?c=1' });
    expect(nextCalled).toBe(true);
  });

  test('invalid protocol ftp:// returns 400', () => {
    const { ctx, nextCalled } = run({ url: 'ftp://example.com' });
    expect(nextCalled).toBe(false);
    expect(ctx.status).toBe(400);
    expect(ctx.body).toHaveProperty('error');
    expect(ctx.body.error).toMatch(/http/i);
  });

  test('missing url field returns 400', () => {
    const { ctx, nextCalled } = run({});
    expect(nextCalled).toBe(false);
    expect(ctx.status).toBe(400);
    expect(ctx.body.error).toMatch(/missing/i);
  });

  test('url is not a string returns 400', () => {
    const { ctx, nextCalled } = run({ url: 12345 });
    expect(nextCalled).toBe(false);
    expect(ctx.status).toBe(400);
  });
});
