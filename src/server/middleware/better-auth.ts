import { getAuth } from '~/lib/auth';
import { hasSessionCredentials } from '~/lib/session-credentials';

import { factory } from '../factory';

const PUBLIC_READONLY_PREFIXES = ['/api/posts/public', '/api/comments/public'] as const;

function isPublicReadonlyRequest(method: string, path: string): boolean {
  if (method !== 'GET') return false;
  return PUBLIC_READONLY_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
}

export const betterAuthMiddleware = factory.createMiddleware(async (c, next) => {
  if (
    isPublicReadonlyRequest(c.req.method, c.req.path) ||
    !hasSessionCredentials(c.req.raw.headers)
  ) {
    c.set('user', null);
    c.set('session', null);
    return next();
  }

  const session = await getAuth().api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session) {
    c.set('user', null);
    c.set('session', null);
    return next();
  }

  c.set('user', session.user);
  c.set('session', session.session);
  return next();
});
