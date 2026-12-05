import type { QueryClient } from '@tanstack/react-query';
import { createRootRouteWithContext, HeadContent, Outlet, Scripts } from '@tanstack/react-router';
import { type ComponentType, type PropsWithChildren, useEffect, useState } from 'react';

import NotFound from '~/components/features/not-found';
import { PageError } from '~/components/features/page-error';
import { Background } from '~/components/ui/background';
import {
  buildHomeOgUrl,
  getSiteOrigin,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_WIDTH,
  SITE_DESCRIPTION,
  SITE_TITLE,
} from '~/lib/site-meta';

import '~/styles/app.css';

function DeferredToaster() {
  const [Provider, setProvider] = useState<ComponentType<
    PropsWithChildren<{ position?: 'top-center' }>
  > | null>(null);

  useEffect(() => {
    let cancelled = false;
    void import('~/components/ui/toast').then((mod) => {
      if (!cancelled) {
        setProvider(() => mod.ToastProvider);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!Provider) return null;
  return <Provider position='top-center'>{null}</Provider>;
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => {
    const origin = getSiteOrigin();
    const ogImage = buildHomeOgUrl(origin);
    return {
      meta: [
        { charSet: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { title: SITE_TITLE },
        { name: 'description', content: SITE_DESCRIPTION },
        { property: 'og:site_name', content: SITE_TITLE },
        { property: 'og:locale', content: 'zh_CN' },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: SITE_TITLE },
        { property: 'og:description', content: SITE_DESCRIPTION },
        { property: 'og:url', content: `${origin}/` },
        { property: 'og:image', content: ogImage },
        { property: 'og:image:width', content: String(OG_IMAGE_WIDTH) },
        { property: 'og:image:height', content: String(OG_IMAGE_HEIGHT) },
        { property: 'og:image:type', content: 'image/png' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: SITE_TITLE },
        { name: 'twitter:description', content: SITE_DESCRIPTION },
        { name: 'twitter:image', content: ogImage },
      ],
      links: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        {
          rel: 'alternate',
          type: 'application/rss+xml',
          title: `${SITE_TITLE} RSS`,
          href: '/rss.xml',
        },
        { rel: 'preload', as: 'style', href: '/fonts/misans-4.1.0.css' },
      ],
    };
  },
  notFoundComponent: NotFound,
  errorComponent: PageError,
  component: () => <Outlet />,
  shellComponent: ({ children }) => (
    <html suppressHydrationWarning lang='zh-CN'>
      <head>
        <link rel='preconnect' href='https://cdn.jsdelivr.net' crossOrigin='anonymous' />
        <HeadContent />
        <noscript>
          <link rel='stylesheet' href='/fonts/misans-4.1.0.css' />
        </noscript>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var h='/fonts/misans-4.1.0.css';if(document.querySelector('link[rel="stylesheet"][href="'+h+'"]'))return;var l=document.createElement('link');l.rel='stylesheet';l.href=h;l.media='print';l.onload=function(){l.media='all'};document.head.appendChild(l);})();`,
          }}
        />
      </head>
      <body className='relative antialiased'>
        <div className='relative isolate min-h-svh'>{children}</div>
        <DeferredToaster />
        <Background />
        <Scripts />
      </body>
    </html>
  ),
});
