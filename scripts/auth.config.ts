// Schema generation uses an isolated local D1 binding, never production data.
import { createRequire } from 'node:module';
import type { getPlatformProxy as WranglerPlatformProxy } from 'wrangler';

import { createAuth } from '../src/lib/auth-options';
import { createDatabase } from '../src/lib/db';

// Load Wrangler natively instead of through the Better Auth CLI's TS loader.
const getPlatformProxy: typeof WranglerPlatformProxy =
  createRequire(import.meta.url)('wrangler').getPlatformProxy;
const platform = await getPlatformProxy<Cloudflare.Env>({ remoteBindings: false });
export const auth = createAuth(createDatabase(platform.env.DB), {
  secret: 'schema-generation-only-not-a-runtime-secret',
  googleClientId: '',
  googleClientSecret: '',
});
await platform.dispose();
