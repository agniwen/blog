import handler from '@tanstack/react-start/server-entry';

import { canonicalRedirect } from './lib/canonical-redirect';
import { createDatabase, requestDatabase } from './lib/db';
import { DEFAULT_OG_IMAGE_PATH } from './lib/og';
import { success } from './lib/result';
import { hasSessionCredentials } from './lib/session-credentials';

function isEdgeCacheablePublicRequest(request: Request, url: URL): boolean {
  return (
    request.method === 'GET' &&
    url.search === '' &&
    (url.pathname === '/' || url.pathname === '/api/posts/public')
  );
}

function getDefaultEdgeCache(): Cache | null {
  if (typeof caches === 'undefined' || !('default' in caches)) return null;
  return (caches as unknown as { default: Cache }).default;
}

async function serveLegacyOgImage(
  request: Request,
  url: URL,
  env: Cloudflare.Env,
): Promise<Response> {
  const postId = url.searchParams.get('id')?.trim();
  if (postId) {
    const published = await env.DB.prepare('SELECT 1 FROM posts WHERE id = ? AND published = 1')
      .bind(postId)
      .first();
    if (!published) {
      return new Response('Not Found', {
        status: 404,
        headers: { 'Cache-Control': 'private, no-store' },
      });
    }
  }

  const assetRequest = new Request(new URL(DEFAULT_OG_IMAGE_PATH, url), request);
  const asset = await env.ASSETS.fetch(assetRequest);
  const response = new Response(asset.body, asset);
  if (response.ok) response.headers.set('Cache-Control', 'public, max-age=3600');
  return response;
}

/**
 * Cloudflare Worker HTTP 入口。
 *
 * 1. 先执行规范域名 308 重定向，保证 Better Auth Cookie 与 OAuth 回调始终落在同一主域名下；
 * 2. 对公开首页与文章列表只读请求启用 Worker 边缘缓存，命中时跳过 SSR/D1；
 * 3. 为每个请求创建独立的 Drizzle D1 实例并通过 AsyncLocalStorage 向下游隔离传递，严禁跨请求共享。
 */
export default {
  async fetch(request, env, ctx) {
    const redirect = canonicalRedirect(request.url, env.BETTER_AUTH_URL);
    if (redirect)
      return new Response(null, {
        status: 308,
        headers: { Location: redirect, 'Cache-Control': 'private, no-store' },
      });

    const url = new URL(request.url);
    if (url.pathname === '/og' && (request.method === 'GET' || request.method === 'HEAD')) {
      return serveLegacyOgImage(request, url, env);
    }
    if (
      request.method === 'GET' &&
      (url.pathname === '/api/session' || url.pathname === '/api/auth/get-session') &&
      !hasSessionCredentials(request.headers)
    ) {
      return Response.json(url.pathname === '/api/session' ? success(null) : null, {
        headers: { 'Cache-Control': 'private, no-store' },
      });
    }

    const edgeCache = isEdgeCacheablePublicRequest(request, url) ? getDefaultEdgeCache() : null;
    const cacheKey = edgeCache ? new Request(request.url, { method: 'GET' }) : null;
    if (edgeCache && cacheKey) {
      const cached = await edgeCache.match(cacheKey);
      if (cached) return cached;
    }

    const response = await requestDatabase.run(createDatabase(env.DB), () =>
      handler.fetch(request),
    );
    if (edgeCache && cacheKey && response.status === 200) {
      const cacheControl = response.headers.get('Cache-Control') || '';
      if (cacheControl.includes('public')) {
        ctx.waitUntil(edgeCache.put(cacheKey, response.clone()));
      }
    }
    return response;
  },
} satisfies ExportedHandler<Cloudflare.Env>;
