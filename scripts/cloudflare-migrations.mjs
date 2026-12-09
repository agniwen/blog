import { spawnSync } from 'node:child_process';

import { d1DatabaseId } from '../cloudflare.config.ts';

const operation = process.argv[2];
if (operation !== 'list' && operation !== 'apply') {
  throw new Error('Expected a D1 migration operation: list or apply.');
}

const result = spawnSync(
  'cf',
  [
    'd1',
    'migrations',
    operation,
    d1DatabaseId,
    '--dir',
    './drizzle/d1',
    '--pattern',
    './drizzle/d1/*/migration.sql',
    '--table',
    'd1_migrations',
  ],
  { stdio: 'inherit' },
);
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
