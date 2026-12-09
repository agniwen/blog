import { createRequire } from 'node:module';

import type * as MiniflareModule from 'miniflare';

import { createAuth } from '../src/lib/auth-options';
import { createDatabase } from '../src/lib/db';

// The schema CLI introspects the adapter using an in-memory D1 binding.
const { Miniflare }: typeof MiniflareModule = createRequire(import.meta.url)('miniflare');
const platform = new Miniflare({
  workers: [
    {
      config: {
        name: 'auth-schema',
        compatibilityDate: '2026-09-14',
        manifest: {
          mainModule: 'schema.mjs',
          modules: { 'schema.mjs': { type: 'esm', contents: 'export default {}' } },
        },
        env: { DB: { type: 'd1', id: 'auth-schema' } },
      },
    },
  ],
});
export const auth = await (async () => {
  try {
    return createAuth(createDatabase(await platform.getD1Database('DB')), {
      secret: 'schema-generation-only-not-a-runtime-secret',
      googleClientId: '',
      googleClientSecret: '',
    });
  } finally {
    await platform.dispose();
  }
})();
