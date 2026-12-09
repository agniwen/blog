import { test } from 'bun:test';
import assert from 'node:assert/strict';

import { coverImageSource } from '../src/lib/cover-image';

const baseUrl = process.env.TEST_BASE_URL;
async function request(path, expectedStatus, init = {}) {
  const response = await fetch(new URL(path, baseUrl), {
    redirect: 'manual',
    signal: AbortSignal.timeout(10000),
    ...init,
  });
  assert.equal(response.status, expectedStatus, `${path}: unexpected status`);
  console.log(`PASS ${init.method || 'GET'} ${path}: ${expectedStatus}`);
  return response;
}

test.skipIf(!baseUrl)(
  'HTTP smoke checks against TEST_BASE_URL',
  async () => {
    const [homeResponse, postsResponse] = await Promise.all([
      request('/', 200),
      request('/api/posts/public', 200),
    ]);
    assert.match(homeResponse.headers.get('cache-control'), /\bpublic\b/);
    assert.match(homeResponse.headers.get('cache-control'), /\bs-maxage=60\b/);
    assert.match(postsResponse.headers.get('cache-control'), /\bpublic\b/);
    assert.match(postsResponse.headers.get('cache-control'), /\bs-maxage=60\b/);
    const home = await homeResponse.text();
    const { data: posts } = await postsResponse.json();
    assert.match(home, /<html[^>]*\blang="zh-CN"/);
    assert.match(home, /<title>wen<\/title>/);
    assert.match(home, /property="og:image"[^>]*content="[^"]*\/og-default\.png"/);
    assert.match(home, /name="twitter:card"\s+content="summary_large_image"/);
    assert.match(home, /rel="canonical"/);
    assert.match(home, /type="application\/rss\+xml"/);
    assert.doesNotMatch(home, /Switched to client rendering because|Cannot find module/);
    const fontStylesheet = '/fonts/misans-4.1.0.css';
    assert.ok(home.includes(fontStylesheet), 'SSR must link the same-origin MiSans stylesheet');
    const stylesheet = [...home.matchAll(/<link\b[^>]*>/g)]
      .map(([tag]) => (/rel="stylesheet"/.test(tag) ? tag.match(/href="([^"]+)"/)?.[1] : undefined))
      .find(
        (href) =>
          href &&
          href !== fontStylesheet &&
          new URL(href, baseUrl).origin === new URL(baseUrl).origin,
      );
    assert.ok(stylesheet, 'SSR document must link a stylesheet');
    const cssResponse = await fetch(new URL(stylesheet.replaceAll('&amp;', '&'), baseUrl), {
      signal: AbortSignal.timeout(10000),
    });
    assert.equal(cssResponse.status, 200);
    assert.match(cssResponse.headers.get('content-type'), /text\/css/);
    assert.match(await cssResponse.text(), /--color-background/);
    const fontCss = await request(fontStylesheet, 200);
    assert.match(fontCss.headers.get('content-type'), /text\/css/);
    assert.match(await fontCss.text(), /font-display:\s*swap\b/);
    assert.match(home, /<h1\b[^>]*>Hi, I(?:&#x27;|&#39;|&apos;|')m (?:<!-- -->)?wen<\/h1>/);
    assert.match(home, /home-avatar/);
    assert.match(home, /<a\b[^>]*href="\/rss\.xml"[^>]*aria-label="RSS"/);
    const blogRedirect = await request('/blog', 308);
    assert.equal(blogRedirect.headers.get('location'), '/');
    const ids = [
      ...new Set([...home.matchAll(/href="\/blog\/([^"?#]+)"/g)].map((match) => match[1])),
    ];
    assert.deepEqual(
      ids,
      posts.map((post) => encodeURIComponent(post.id)),
      'SSR must stream the published post list',
    );
    const sitemap = await request('/sitemap.xml', 200);
    assert.match(sitemap.headers.get('content-type'), /application\/xml/);
    const xml = await sitemap.text();
    assert.doesNotMatch(xml, /\/blog<\/loc>/);
    assert.doesNotMatch(xml, /\/studio/);
    for (const { id, banner } of posts) {
      const encodedId = encodeURIComponent(id);
      const [articleResponse, postResponse, commentsResponse] = await Promise.all([
        request(`/blog/${encodedId}`, 200),
        request(`/api/posts/public/${encodedId}`, 200),
        request(`/api/comments/public/${encodedId}`, 200),
      ]);
      for (const response of [articleResponse, postResponse, commentsResponse]) {
        assert.match(response.headers.get('cache-control'), /\bno-store\b/);
      }
      const article = await articleResponse.text();
      assert.match(article, /<h1[^>]*>[^<]+<\/h1>/);
      assert.match(article, /<meta name="description" content="/);
      assert.match(article, /property="og:type"\s+content="article"/);
      const ogImage = article.match(/property="og:image"[^>]*content="([^"]*)"/)?.[1];
      const cover = banner ? coverImageSource(banner) : null;
      if (cover) {
        assert.equal(ogImage, cover.href);
      } else {
        assert.match(ogImage ?? '', /\/og-default\.png$/);
      }
      assert.match(article, /name="twitter:card"\s+content="summary_large_image"/);
      assert.match(article, /rel="canonical"/);
      assert.match(article, /class="tiptap ProseMirror"/);
      assert.match(article, /article-sticky-header/);
      assert.match(article, /name="comment"/);
      if (banner) assert.match(article, /<img\b[^>]*data-slot="article-banner-image"/);
      assert.ok(xml.includes(`/blog/${encodedId}</loc>`), 'published article missing from sitemap');
    }
    const staticOg = await request('/og-default.png', 200);
    assert.match(staticOg.headers.get('content-type'), /image\/png/);
    const staticOgBytes = new Uint8Array(await staticOg.arrayBuffer());
    assert.deepEqual([...staticOgBytes.subarray(0, 4)], [0x89, 0x50, 0x4e, 0x47]);

    const homeOg = await request('/og', 200);
    assert.match(homeOg.headers.get('content-type'), /image\/png/);
    assert.match(homeOg.headers.get('cache-control'), /public/);
    const homeOgBytes = new Uint8Array(await homeOg.arrayBuffer());
    assert.deepEqual(homeOgBytes, staticOgBytes);

    if (ids.length > 0) {
      const postOg = await request(`/og?id=${encodeURIComponent(ids[0])}`, 200);
      assert.match(postOg.headers.get('content-type'), /image\/png/);
      const postOgBytes = new Uint8Array(await postOg.arrayBuffer());
      assert.deepEqual(postOgBytes, staticOgBytes);
    }

    const missingOg = await request('/og?id=migration-smoke-missing-post', 404);
    assert.match(missingOg.headers.get('cache-control'), /no-store/);
    const legacyOgHead = await request('/og', 200, { method: 'HEAD' });
    assert.match(legacyOgHead.headers.get('content-type'), /image\/png/);
    assert.equal((await legacyOgHead.arrayBuffer()).byteLength, 0);

    const robots = await request('/robots.txt', 200);
    const robotsText = await robots.text();
    assert.match(robotsText, /Disallow:\s*\/studio/);
    assert.match(robotsText, /Sitemap:/);

    const rss = await request('/rss.xml', 200);
    assert.match(rss.headers.get('content-type'), /application\/rss\+xml/);
    const rssXml = await rss.text();
    assert.match(rssXml, /<rss version="2\.0"/);
    assert.doesNotMatch(rssXml, /\/studio/);
    for (const id of ids) {
      assert.ok(rssXml.includes(`/blog/${id}</link>`), 'published article missing from rss');
    }
    await request('/blog/migration-smoke-missing-post', 404);
    await request('/migration-smoke-missing-route', 404);
    await request('/studio/projects', 404);
    for (const path of [
      '/studio',
      '/studio/posts',
      '/studio/posts/upsert',
      '/studio/posts/upsert/missing',
    ]) {
      const response = await request(path, 307);
      assert.equal(response.headers.get('location'), '/');
      assert.match(response.headers.get('cache-control'), /no-store/);
    }
    const login = await request('/studio/login', 200);
    assert.match(login.headers.get('cache-control'), /private, no-store/);
    const loginHtml = await login.text();
    assert.match(loginHtml, /Login to your account/);
    assert.match(loginHtml, /<label\b[^>]*\bfor="email"/);
    assert.match(loginHtml, /<label\b[^>]*\bfor="password"/);
    assert.match(loginHtml, /<input\b[^>]*\bid="email"[^>]*autocomplete="username"/i);
    assert.match(loginHtml, /<input\b[^>]*\bid="password"[^>]*autocomplete="current-password"/i);
    assert.doesNotMatch(loginHtml, /button-paper/);
    const session = await request('/api/auth/get-session', 200);
    assert.match(session.headers.get('cache-control'), /private, no-store/);
    assert.equal(await session.json(), null);
    const sessionSummary = await request('/api/session', 200);
    assert.match(sessionSummary.headers.get('cache-control'), /private, no-store/);
    assert.deepEqual(await sessionSummary.json(), { code: 200, data: null });
    assert.notEqual(
      session.headers.get('access-control-allow-origin'),
      '*',
      'credentialed auth must not use wildcard CORS',
    );
    // Authorization runs before body validation: these requests must never write data.
    for (const path of ['/api/posts', '/api/s3/presigned-url', '/api/bookmark/fetch-og-data']) {
      const response = await request(path, 401, { method: path === '/api/posts' ? 'GET' : 'POST' });
      assert.match(response.headers.get('cache-control'), /private, no-store/);
    }
    for (const method of ['POST', 'PUT', 'DELETE']) {
      const response = await request(
        method === 'DELETE' ? '/api/posts/migration-smoke-missing-post' : '/api/posts',
        401,
        { method },
      );
      assert.match(response.headers.get('cache-control'), /private, no-store/);
    }
    await request('/api/posts', 403, {
      method: 'POST',
      headers: { Origin: 'https://other.invalid' },
    });
    assert.match(home, /href="\/favicon\.svg"/);
    await request('/favicon.svg', 200);
    await request('/api/images/cover?width=999&path=%2Fassets%2Fimage%2Fwebp%2Ffake.webp', 404);
    await request('/api/images/cover?width=480&path=https%3A%2F%2Fother.invalid%2Fimage.webp', 404);
    console.log(`All smoke checks passed (${ids.length} published articles).`);
  },
  60000,
);
