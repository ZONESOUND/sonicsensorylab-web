import type { APIRoute } from 'astro';
import { url, works } from '../i18n';

export const GET: APIRoute = async ({ site }) => {
  const paths = ['', 'about/', ...(await works()).map(work => `works/${work.id}/`)];
  const entries = paths.flatMap(path => (['en', 'zh'] as const).map(lang => {
    const loc = new URL(url(lang, path), site).href.replaceAll('&', '&amp;');
    return `  <url><loc>${loc}</loc></url>`;
  }));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`, { headers: { 'Content-Type': 'application/xml' } });
};
