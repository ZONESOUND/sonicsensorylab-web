import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const rules = import.meta.env.BASE_URL === '/'
    ? `Allow: /\nSitemap: ${new URL('/sitemap.xml', site).href}`
    : 'Disallow: /';
  return new Response(`User-agent: *\n${rules}\n`, { headers: { 'Content-Type': 'text/plain' } });
};
