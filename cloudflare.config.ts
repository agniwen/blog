import { bindings, defineConfig } from 'cf/config';
import { loadEnv } from 'vite';

export const workerName = 'blog';
export const d1DatabaseId = '7381a7aa-92cc-411d-aabe-35c74abebea6';
export const workerSecrets = {
  BETTER_AUTH_SECRET: bindings.secret(),
  GOOGLE_CLIENT_ID: bindings.secret(),
  GOOGLE_CLIENT_SECRET: bindings.secret(),
  R2_ACCESS_KEY_ID: bindings.secret(),
  R2_SECRET_ACCESS_KEY: bindings.secret(),
  R2_ENDPOINT: bindings.secret(),
  R2_BUCKET_NAME: bindings.secret(),
  CLOUDFLARE_CDN_URL: bindings.secret(),
};

export default defineConfig(({ isPreview, mode }) => {
  const localEnv =
    mode && mode !== 'cloudflare' && mode !== 'production' && !isPreview
      ? loadEnv(mode, process.cwd(), ['BETTER_AUTH_URL', 'AI_'])
      : undefined;

  return {
    accountId: 'b8f52910e25273ecc2fc719d582dece7',
    worker: {
      name: workerName,
      entrypoint: './src/worker.ts',
      compatibilityDate: '2026-09-14',
      compatibilityFlags: ['nodejs_compat'],
      workersDev: true,
      domains: isPreview ? [] : ['akumanoko.com', 'www.akumanoko.com'],
      observability: { enabled: true, headSamplingRate: 1, traces: { enabled: true } },
      env: {
        ASSETS: bindings.assets(),
        DB: bindings.d1({ name: 'blog', id: d1DatabaseId, dev: { remote: true } }),
        BETTER_AUTH_URL: bindings.text(
          localEnv ? localEnv.BETTER_AUTH_URL || 'http://localhost:3000' : 'https://akumanoko.com',
        ),
        ...workerSecrets,
        // Vite v2 loads only declared secrets from the project's local .env files.
        AI_API_KEY: localEnv?.AI_API_KEY ? bindings.secret() : undefined,
        AI_BASE_URL: localEnv?.AI_BASE_URL ? bindings.secret() : undefined,
        AI_MODEL: localEnv?.AI_MODEL ? bindings.secret() : undefined,
      },
    },
  };
});
