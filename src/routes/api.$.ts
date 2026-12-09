import { createFileRoute } from '@tanstack/react-router';

async function handler({ request }: { request: Request }): Promise<Response> {
  const { app } = await import('~/server');
  return app.fetch(request);
}

export const Route = createFileRoute('/api/$')({
  server: {
    handlers: {
      GET: handler,
      POST: handler,
      PUT: handler,
      PATCH: handler,
      DELETE: handler,
      OPTIONS: handler,
      HEAD: handler,
    },
  },
});
