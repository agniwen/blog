import { fileURLToPath } from 'node:url';

import { cloudflare } from '@cloudflare/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig(({ command, mode }) => ({
  // cf invokes Vite without a mode for TanStack Start, including branch Preview builds.
  mode: command === 'build' && mode === 'production' ? 'cloudflare' : mode,
  server: { port: 3000 },
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
  resolve: {
    alias: { '~': fileURLToPath(new URL('./src', import.meta.url)) },
    // ProseMirror commands and the editor must share the same model classes.
    dedupe: ['prosemirror-model', 'prosemirror-transform', 'prosemirror-view'],
  },
  plugins: [
    cloudflare({
      viteEnvironment: { name: 'ssr' },
      remoteBindings: true,
    }),
    tanstackStart(),
    tailwindcss(),
    react(),
  ],
}));
