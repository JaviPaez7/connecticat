import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '../lib/site';
import { prisma } from '../lib/db';

function urlEntry(loc: string, lastmod?: Date, changefreq = 'weekly', priority = '0.7') {
  const mod = lastmod ? `<lastmod>${lastmod.toISOString()}</lastmod>` : '';
  return `<url><loc>${loc}</loc>${mod}<changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`;
}

export const GET: APIRoute = async () => {
  const staticPaths = ['/', '/feed', '/gatinder', '/curiosidades', '/foro', '/auth/login', '/auth/registro'];

  const curiosidades = await getCollection('curiosidades');
  const cats = await prisma.catProfile.findMany({
    select: { id: true, updatedAt: true },
    orderBy: { updatedAt: 'desc' },
    take: 500,
  });

  const urls = [
    ...staticPaths.map((p) => urlEntry(`${site.url}${p}`, undefined, p === '/' ? 'daily' : 'weekly', p === '/' ? '1.0' : '0.8')),
    ...curiosidades.map((c) =>
      urlEntry(`${site.url}/curiosidades/${c.id}`, c.data.publishedAt, 'monthly', '0.6'),
    ),
    ...cats.map((c) => urlEntry(`${site.url}/gato/${c.id}`, c.updatedAt, 'weekly', '0.5')),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
