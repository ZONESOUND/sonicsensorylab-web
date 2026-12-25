// Checks the built site: links resolve, both languages pair up, English pages contain no stray Chinese.
import { readFileSync, existsSync, globSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
const thumbnails = new Set();
const dist = 'dist', base = (process.env.BASE_PATH || '').replace(/\/$/, '');
const pages = globSync('**/*.html', { cwd: dist });
const errors = pages.length ? [] : ['no pages: build first']; let links = 0;
const origin = new URL(process.env.SITE_URL || 'https://sonicsensorylab.art').origin;
const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
const remaining = new Set(locations);
if (remaining.size !== locations.length) errors.push('Duplicate sitemap URLs');
const robots = readFileSync(join(dist, 'robots.txt'), 'utf8');
if (!base && (!robots.includes('Sitemap: ' + origin + '/sitemap.xml') || robots.includes('Disallow: /'))) {
  errors.push('Invalid production robots.txt');
}
const titles = new Set(), descriptions = new Set();
for (const p of pages) {
  const html = readFileSync(join(dist, p), 'utf8');
  // Search Console serves a single verification file at the site root.
  if (/^google[a-f0-9]+\.html$/.test(p)) {
    if (html.trim() !== 'google-site-verification: ' + p) errors.push(p + ': invalid verification file');
    continue;
  }
  if (html.includes('<header ')) {
    const path = origin + base + '/' + p.replace(/index\.html$/, '');
    if (!remaining.delete(path)) errors.push(p + ': missing in sitemap');
    if (!html.includes(`rel="canonical" href="${path}"`)) errors.push(p + ': wrong canonical');
    if (!base && html.includes('content="noindex"')) errors.push(p + ': unexpected noindex');
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    if (!title || titles.has(title)) errors.push(p + ': missing or repeated title');
    if (!description || descriptions.has(description)) errors.push(p + ': missing or repeated description');
    titles.add(title);
    descriptions.add(description);
  }
  const visibleText = html.replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi, '').replace(/<[^>]+>/g, '');
  const metadata = [...html.matchAll(/<(?:img|meta|video)\b[^>]*>|<script type="application\/ld\+json">[\s\S]*?<\/script>/g)].map(m => m[0]).join('');
  if (visibleText.includes('*') || metadata.includes('*')) errors.push(`${p}: unresolved editorial markup`);
  if (html.includes('<article>')) {
    if (!html.includes('<dl class="details">') || !html.includes('<dd class="venue">')) {
      errors.push(`${p}: missing labelled project details`);
    }
    const seen = new Set();
    const body = html.split('<div class="body">')[1]?.split('</div>')[0] ?? '';
    for (const [, name] of body.matchAll(/<b>([^<]+)<\/b>/g)) {
      if (seen.has(name)) errors.push(`${p}: name emphasised twice: ${name}`);
      seen.add(name);
    }
  }
  if (html.includes('<header ') && !/<style id="site-layout">[\s\S]+?\.site-header[^{]*\{/.test(html)) {
    errors.push(`${p}: missing inline layout`);
  }
  for (const [, u] of html.matchAll(/(?:href|src|poster)="([^"#]+)"/g)) {
    if (/^(https?:|mailto:|tel:|data:)/.test(u)) continue;
    links++;
    let f = decodeURIComponent(u);
    if (!f.startsWith(base + '/')) { errors.push(`${p}: outside base ${u}`); continue; }
    f = join(dist, f.slice(base.length)); if (f.endsWith('/')) f += 'index.html';
    if (!existsSync(f)) errors.push(`${p}: broken ${u}`);
  }
  for (const [tag] of html.matchAll(/<span class="pic">\s*<img[^>]+>/g)) {
    for (const [, src] of tag.matchAll(/(?:src|srcset)="([^"]+)"/g)) {
      for (const variant of src.split(',')) thumbnails.add(variant.trim().split(/\s+/)[0]);
    }
  }
  const twin = p.startsWith('zh/') ? p.slice(3) : 'zh/' + p;
  if (!pages.includes(twin)) errors.push(`${p}: no counterpart ${twin}`);
  if (!p.startsWith('zh/')) {
    const text = html.replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi, '').replace(/<a class="lang"[\s\S]*?<\/a>/, '').replace(/<[^>]+>/g, ' ');
    const zh = text.match(/[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]+/g);
    if (zh) errors.push(`${p}: Chinese in English page: ${zh.slice(0, 3)}`);
  }
}
for (const url of remaining) errors.push('Unexpected sitemap URL: ' + url);
for (const url of thumbnails) {
  const file = join(dist, decodeURIComponent(url.slice(base.length)));
  if (!existsSync(file)) { errors.push(`Missing thumbnail ${url}`); continue; }
  const { width, height } = await sharp(file).metadata();
  if (width * 3 !== height * 4) errors.push(`Expected 4:3 thumbnail at ${url}, got ${width}x${height}`);
}
console.log(`${pages.length} pages, ${links} links, ${thumbnails.size} thumbnails, ${errors.length} problems`);
if (errors.length) { console.log(errors.join('\n')); process.exit(1); }
