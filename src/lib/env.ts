import '~/arktype.config';

import { createEnv } from '@t3-oss/env-core';
import { type } from 'arktype';

export const env = createEnv({
  server: {
    BETTER_AUTH_SECRET: type('string'),
    BETTER_AUTH_URL: type('string | undefined'),
    GOOGLE_CLIENT_ID: type('string'),
    GOOGLE_CLIENT_SECRET: type('string'),
    R2_ACCESS_KEY_ID: type('string'),
    R2_SECRET_ACCESS_KEY: type('string'),
    R2_ENDPOINT: type('string'),
    R2_BUCKET_NAME: type('string'),
    CLOUDFLARE_CDN_URL: type('string'),
    AI_API_KEY: type('string | undefined'),
    AI_BASE_URL: type('string | undefined'),
    AI_MODEL: type('string | undefined'),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
});
