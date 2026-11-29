
import { createServer } from './index.mjs';
import assert from 'node:assert/strict';

const server = createServer({
  key: 'test',
  fetcher: async (url, options) => {
    assert.equal(options.headers['x-goog-api-key'], 'test');

    return new Response(JSON.stringify({
      candidates: [{
        content: {
          parts: [{ text: 'Mock guidance' }]
        }
      }]
    }));
  }
});

await new Promise(resolve =>
  server.listen(0, '127.0.0.1', resolve)
);

const base = `http://127.0.0.1:${server.address().port}`;
let passed = 0;

async function check(name, path, options, status, validate) {
  const response = await fetch(base + path, options);
  assert.equal(response.status, status, name);

  if (validate) await validate(response);

  passed++;
  console.log(`PASS: ${name}`);
}

const post = body => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body
});

try {
  for (const route of [
    'chat',
    'family-routine',
    'community-plan'
  ]) {
    await check(
      `${route} successful response`,
      `/api/gemini/${route}`,
      post(JSON.stringify({ context: { city: 'Delhi' } })),
      200,
      async response => {
        assert.equal(
          (await response.json()).reply,
          'Mock guidance'
        );
      }
    );
  }

  await check(
    'Reject unsupported HTTP method',
    '/api/gemini/chat',
    { method: 'GET' },
    405
  );

  await check(
    'Reject unknown API endpoint',
    '/api/unknown',
    {},
    404
  );

  await check(
    'Reject malformed JSON',
    '/api/gemini/chat',
    post('{invalid'),
    400
  );

  await check(
    'Reject missing context',
    '/api/gemini/chat',
    post('{}'),
    400
  );

  await check(
    'Reject null payload',
    '/api/gemini/chat',
    post('null'),
    400
  );

  await check(
    'Reject oversized request',
    '/api/gemini/chat',
    post(JSON.stringify({ context: 'x'.repeat(25000) })),
    413
  );

  await check(
    'Verify HTTP security headers',
    '/api/unknown',
    {},
    404,
    response => {
      assert.equal(
        response.headers.get('x-content-type-options'),
        'nosniff'
      );
      assert.equal(
        response.headers.get('x-frame-options'),
        'DENY'
      );
      assert.equal(
        response.headers.get('referrer-policy'),
        'strict-origin-when-cross-origin'
      );
      assert.ok(response.headers.get('permissions-policy'));
    }
  );

  await check(
    'Prevent caching of API responses',
    '/api/unknown',
    {},
    404,
    response => {
      assert.equal(
        response.headers.get('cache-control'),
        'no-store'
      );
    }
  );

  console.log(`\nAll ${passed} backend tests passed.`);
} finally {
  server.close();
}
