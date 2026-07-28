import { defineMiddleware } from 'astro:middleware';

const LONG_CACHE = 'public, max-age=31536000, immutable';
const DAY_CACHE = 'public, max-age=86400';

function isStaticAsset(pathname: string) {
  return (
    pathname.startsWith('/_astro/') ||
    pathname.startsWith('/images/') ||
    pathname.startsWith('/uploads/') ||
    /\.(?:js|css|webp|jpg|jpeg|png|svg|ico|woff2?)$/i.test(pathname)
  );
}

export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  const { pathname } = context.url;

  if (!isStaticAsset(pathname)) return response;

  const headers = new Headers(response.headers);
  if (pathname.startsWith('/_astro/') || pathname.endsWith('.woff2')) {
    headers.set('Cache-Control', LONG_CACHE);
  } else if (pathname.startsWith('/uploads/')) {
    headers.set('Cache-Control', LONG_CACHE);
  } else {
    headers.set('Cache-Control', DAY_CACHE);
  }

  // Help browsers pick modern formats when available via CDN/proxy negotiation later.
  if (!headers.has('Vary')) {
    headers.set('Vary', 'Accept-Encoding');
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
});
