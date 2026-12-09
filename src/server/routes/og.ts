import { Hono } from 'hono';

import { DEFAULT_OG_IMAGE_PATH } from '~/lib/og';

export const legacyOgRouter = new Hono<{ Bindings: Pick<Cloudflare.Env, 'ASSETS' | 'DB'> }>().get(
  '/og',
  async (c) => {
    const postId = c.req.query('id')?.trim();
    if (postId) {
      const published = await c.env.DB.prepare('SELECT 1 FROM posts WHERE id = ? AND published = 1')
        .bind(postId)
        .first();
      if (!published) {
        return c.text('Not Found', 404, { 'Cache-Control': 'private, no-store' });
      }
    }

    const assetRequest = new Request(new URL(DEFAULT_OG_IMAGE_PATH, c.req.url), c.req.raw);
    const asset = await c.env.ASSETS.fetch(assetRequest);
    const response = new Response(asset.body, asset);
    if (response.ok) response.headers.set('Cache-Control', 'public, max-age=3600');
    return response;
  },
);
