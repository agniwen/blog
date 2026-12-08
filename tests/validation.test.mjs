import { describe, expect, test } from 'bun:test';
import { type } from 'arktype';
import { Hono } from 'hono';
import { sValidator } from '@hono/standard-validator';

import { jsonValue, postsCreateSchema, postsUpdateSchema } from '../src/server/routes/posts/schema.ts';

function parsed(schema, value) {
  const out = schema(value);
  if (out instanceof type.errors) return { ok: false, summary: out.summary, message: out.issues[0]?.message };
  return { ok: true, data: out };
}

describe('post schemas', () => {
  test('drops undeclared keys and explicit undefined', () => {
    expect(parsed(postsCreateSchema, { title: 't', extra: 1, tagIds: ['a'] }).data).toEqual({
      title: 't',
      tagIds: ['a'],
    });
    expect(parsed(postsCreateSchema, { title: undefined, published: false }).data).toEqual({
      published: false,
    });
  });

  test('accepts an empty banner and trims a url', () => {
    expect(parsed(postsCreateSchema, { banner: '' }).data).toEqual({ banner: '' });
    expect(parsed(postsCreateSchema, { banner: '  https://example.com/a \n' }).data).toEqual({
      banner: 'https://example.com/a',
    });
    const bad = parsed(postsCreateSchema, { banner: 'nope' });
    expect(bad.ok).toBe(false);
    expect(bad.message).toBe('Invalid URL');
  });

  test('requires an update id and accepts json values', () => {
    expect(parsed(postsUpdateSchema, { title: 't' }).ok).toBe(false);
    expect(parsed(postsUpdateSchema, { id: '' }).message).toBe('ID is required');
    expect(parsed(postsUpdateSchema, { id: 'x', leftover: true }).data).toEqual({ id: 'x' });
    expect(parsed(jsonValue, { type: 'doc', content: [] }).ok).toBe(true);
    expect(parsed(jsonValue, [1, 'a', null]).ok).toBe(true);
    expect(parsed(jsonValue, null).data).toBe(null);
    expect(parsed(jsonValue, new Date()).ok).toBe(false);
    expect(parsed(jsonValue, undefined).ok).toBe(false);
  });
});

describe('standard schema middleware', () => {
  test('validates ArkType schemas and drops undeclared keys', async () => {
    const app = new Hono().post('/', sValidator('json', postsCreateSchema), (c) => {
      return c.json(c.req.valid('json'));
    });

    const ok = await app.request('/', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ title: 't', extra: 1 }),
    });
    expect(ok.status).toBe(200);
    expect(await ok.json()).toEqual({ title: 't' });

    const bad = await app.request('/', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ banner: 'nope' }),
    });
    expect(bad.status).toBe(400);
    const body = await bad.json();
    expect(JSON.stringify(body)).toContain('Invalid URL');
  });
});

describe('request schemas', () => {
  test('trims text and keeps the previous error messages', async () => {
    for (const key of [
      'BETTER_AUTH_SECRET',
      'GOOGLE_CLIENT_ID',
      'GOOGLE_CLIENT_SECRET',
      'R2_ACCESS_KEY_ID',
      'R2_SECRET_ACCESS_KEY',
      'R2_ENDPOINT',
      'R2_BUCKET_NAME',
      'CLOUDFLARE_CDN_URL',
    ]) {
      if (!process.env[key]) process.env[key] = 'test';
    }

    const { summarySchema } = await import('../src/server/routes/ai.ts');
    const { urlSchema } = await import('../src/server/routes/bookmark.ts');
    const { replySchema } = await import('../src/server/routes/comments.ts');
    const { presignedUrlSchema } = await import('../src/server/routes/s3.ts');
    const { tagBodySchema } = await import('../src/server/routes/tags.ts');
    const { banBodySchema } = await import('../src/server/routes/users.ts');
    const { loginFormSchema } = await import('../src/components/features/login-form.tsx');

    const longEnough = `  ${'文'.repeat(20)}  `;
    expect(parsed(summarySchema, { content: longEnough }).data.content).toBe('文'.repeat(20));
    expect(parsed(summarySchema, { content: '  too short  ' }).message).toBe(
      '文章内容至少需要 20 个字才能生成摘要',
    );

    expect(parsed(urlSchema, { url: '  https://example.com \t' }).data).toEqual({
      url: 'https://example.com',
    });
    expect(parsed(urlSchema, { url: 'nope' }).message).toBe('Invalid URL');

    expect(parsed(replySchema, { postId: 'p', content: '  hi  ' }).data).toEqual({
      postId: 'p',
      content: 'hi',
    });
    expect(parsed(replySchema, { postId: 'p', content: '   ' }).message).toBe('回复内容不能为空');

    expect(parsed(presignedUrlSchema, { fileName: '', fileType: 'image/png' }).message).toBe(
      '文件名不能为空',
    );

    expect(parsed(tagBodySchema, { name: '  随笔  ' }).data).toEqual({ name: '随笔' });
    expect(parsed(tagBodySchema, { name: '   ' }).message).toBe('标签名称不能为空');
    expect(parsed(tagBodySchema, { name: '字'.repeat(41) }).message).toBe(
      '标签名称不能超过 40 字',
    );

    expect(parsed(banBodySchema, { banned: true, banReason: '  reason  ' }).data).toEqual({
      banned: true,
      banReason: 'reason',
    });
    expect(parsed(banBodySchema, { banned: false }).data).toEqual({ banned: false });

    expect(parsed(loginFormSchema, { email: 'a@b.co', password: '12345678' }).ok).toBe(true);
    expect(parsed(loginFormSchema, { email: 'not-an-email', password: '12345678' }).ok).toBe(
      false,
    );
    expect(parsed(loginFormSchema, { email: 'a@b.co', password: 'short' }).ok).toBe(false);
  });
});
