import { CliExit, runMain } from 'cf';
import { config } from 'dotenv';

import { workerName, workerSecrets } from '../cloudflare.config.ts';

config({ quiet: true });
const workerSecretNames = Object.keys(workerSecrets);
const missing = workerSecretNames.filter((name) => !process.env[name]);
if (missing.length) throw new Error(`Missing deployment variables: ${missing.join(', ')}`);

const secrets = Object.fromEntries(
  workerSecretNames.map((name) => [name, { name, type: 'secret_text', text: process.env[name] }]),
);
try {
  // Call cf in-process to keep the JSON body out of OS process arguments.
  await runMain([
    'workers',
    'secrets',
    'bulk-edit',
    '--worker',
    workerName,
    '--body',
    JSON.stringify({ secrets }),
  ]);
} catch (error) {
  process.exitCode = error instanceof CliExit ? error.code : 1;
}
