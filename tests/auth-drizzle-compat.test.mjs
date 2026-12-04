import { Database } from 'bun:sqlite';
import { expect, test } from 'bun:test';
import { readFile } from 'node:fs/promises';

import { createAuth } from '~/lib/auth-options';
import { createDatabase } from '~/lib/db';

test('Better Auth and Relations v2 read existing D1 schema without a migration', async () => {
  const sqlite = new Database(':memory:');
  try {
    const baseline = new URL(
      '../drizzle/d1/20260914150827_hard_doorman/migration.sql',
      import.meta.url,
    );
    sqlite.exec(await readFile(baseline, 'utf8'));
    sqlite.exec(`
      INSERT INTO users (id, name, email, email_verified, created_at, updated_at, role)
        VALUES ('u1', 'Admin', 'admin@example.com', 1, 1700000000000, 1700000000000, 'admin');
      INSERT INTO sessions (id, token, expires_at, created_at, updated_at, user_id)
        VALUES ('s1', 'existing-token', 2000000000000, 1700000000000, 1700000000000, 'u1');
      INSERT INTO accounts (id, account_id, provider_id, user_id, created_at, updated_at)
        VALUES ('a1', 'google-user', 'google', 'u1', 1700000000000, 1700000000000);
      INSERT INTO posts (id, title, published, created_at, updated_at)
        VALUES ('p1', 'Published', 1, 1700000000000, 1700000000000);
      INSERT INTO tags (id, name, updated_at) VALUES ('t1', 'TypeScript', 1700000000000);
      INSERT INTO post_tags (post_id, tag_id) VALUES ('p1', 't1');
      INSERT INTO comments (id, post_id, user_id, created_at, content)
        VALUES ('c1', 'p1', 'u1', 1700000000000, 'Existing comment');
    `);

    // Exercise the real D1 driver and adapter against SQLite, without a Cloudflare binding.
    const db = createDatabase({
      prepare(sql) {
        const statement = sqlite.prepare(sql);
        return {
          bind(...values) {
            return {
              raw: async () => statement.values(...values),
              all: async () => ({ results: statement.all(...values) }),
            };
          },
        };
      },
    });
    const auth = createAuth(db, {
      secret: 'isolated-test-only-secret-not-for-use-in-workers',
      baseURL: 'http://localhost:3000',
      googleClientId: 'fixture-client',
      googleClientSecret: 'fixture-secret',
    });
    const { internalAdapter } = await auth.$context;

    expect(await internalAdapter.findSession('existing-token')).toMatchObject({
      session: { id: 's1', expiresAt: new Date(2000000000000) },
      user: { id: 'u1', emailVerified: true, role: 'admin' },
    });
    expect(await internalAdapter.findSession('unknown-token')).toBeNull();
    expect(await internalAdapter.findAccounts('u1')).toMatchObject([
      { id: 'a1', providerId: 'google', accountId: 'google-user' },
    ]);
    expect(
      await db.query.posts.findFirst({
        where: { id: 'p1' },
        with: { tags: true, comments: { with: { user: true } } },
      }),
    ).toMatchObject({
      id: 'p1',
      published: true,
      createdAt: new Date(1700000000000),
      tags: [{ id: 't1', name: 'TypeScript' }],
      comments: [{ id: 'c1', user: { id: 'u1', role: 'admin' } }],
    });
  } finally {
    sqlite.close();
  }
});
