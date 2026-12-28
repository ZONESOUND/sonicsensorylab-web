// Checks the built site: links resolve, both languages pair up, English pages contain no stray Chinese.
import { readFileSync, existsSync, globSync } from 'node:fs';
import { join } from 'node:path';
import { decodeHTML } from 'entities';
import sharp from 'sharp';
const thumbnails = new Set();
const cardPeriod = /^\d{4}(?:–\d{4}|\.(?:0[1-9]|1[0-2])(?:–(?:0[1-9]|1[0-2]))?)?$/;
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
const root = origin + base + '/';
const indexes = new Map(['', 'zh/'].map(home => [home, readFileSync(join(dist, home, 'index.html'), 'utf8')]));
const production = root === 'https://sonicsensorylab.art/';
let measurementId;
const clean = s => decodeHTML(s.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
for (const p of pages) {
  const html = readFileSync(join(dist, p), 'utf8');
  // Search Console serves a single verification file at the site root.
  if (/^google[a-f0-9]+\.html$/.test(p)) {
    if (html.trim() !== 'google-site-verification: ' + p) errors.push(p + ': invalid verification file');
    continue;
  }
  const path = root + p.replace(/index\.html$/, '');
  const head = html.split('</head>', 1)[0];
  const description = decodeHTML(head.match(/<meta name="description" content="([^"]+)"/)?.[1] ?? '').trim();
  const image = head.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  const headings = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map(m => clean(m[1]));
  if (html.includes('<header ')) {
    if (!remaining.delete(path)) errors.push(p + ': missing in sitemap');
    // Only the lab's consent-aware script may load Analytics, and only in production.
    let analyticsTags = 0;
    for (const [, attrs, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      const lab = /\sid=["']lab-analytics["']/.test(attrs);
      if (lab) {
        analyticsTags++;
        const id = attrs.match(/\sdata-measurement-id=["'](G-[A-Z0-9]{10})["']/)?.[1];
        measurementId ??= id;
        if (!id || id !== measurementId) errors.push(p + ': invalid or inconsistent GA4 measurement ID');
      }
      const configs = code.match(/\bgtag\s*\(\s*["']config["']/g) ?? [];
      if (/(?:googletagmanager|google-analytics)\.com\//i.test(lab ? attrs : attrs + code) || configs.length > Number(lab)) {
        errors.push(p + ': unexpected Google Analytics loader or duplicate configuration');
      }
    }
    if (analyticsTags !== Number(production)) errors.push(p + (production ? ': expected one GA4 tag' : ': GA4 on preview'));
    const rel = p.replace(/^zh\//, '').replace(/index\.html$/, '');
    const zh = p.startsWith('zh/');
    if (!head.includes(zh ? '<html lang="zh-Hant"' : '<html lang="en"')) errors.push(p + ': incorrect language');
    const canonical = [...head.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
    if (canonical.length !== 1 || canonical[0][1] !== path) errors.push(p + ': wrong canonical');
    if (!base && /<meta name="(?:robots|googlebot)" content="[^"]*\b(?:noindex|none)\b/i.test(head)) {
      errors.push(p + ': unexpected noindex');
    }
    const alternates = [...head.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
    const expected = { en: root + rel, 'zh-Hant': root + 'zh/' + rel, 'x-default': root + rel };
    for (const [language, href] of Object.entries(expected)) {
      const matches = alternates.filter(m => m[1] === language);
      if (matches.length !== 1 || matches[0][2] !== href) errors.push(p + ': wrong hreflang ' + language);
    }
    const title = clean(head.match(/<title>([^<]+)<\/title>/)?.[1] ?? '');
    if (!title || titles.has(title) || head.split('<title>').length !== 2) errors.push(p + ': missing or repeated title');
    if (!description || descriptions.has(description) || head.split('<meta name="description"').length !== 2) {
      errors.push(p + ': missing or repeated description');
    }
    if (headings.length !== 1 || !headings[0]) errors.push(p + ': expected one descriptive h1');
    const og = Object.fromEntries([...head.matchAll(/<meta property="og:([^"]+)" content="([^"]*)"/g)]
      .map(m => [m[1], decodeHTML(m[2])]));
    if (!og.site_name || og.url !== path || og.title !== title || og.description !== description || og.locale !== (zh ? 'zh_TW' : 'en_US')) {
      errors.push(p + ': inconsistent sharing metadata');
    }
    if (rel && title !== headings[0] + ' | ' + og.site_name) errors.push(p + ': title differs from page heading');
    if (!image?.startsWith(root) || image === root || !existsSync(join(dist, decodeURIComponent(image.slice(root.length))))) {
      errors.push(p + ': missing share image');
    }
    if ((!rel || rel === 'about/') && image !== root + 'sonic-sensory-lab.png') {
      errors.push(p + ': expected the lab mark for the site preview');
    }
    if (!rel) {
      const data = head.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
      const graph = data ? JSON.parse(data)['@graph'] : [];
      const lab = graph?.find(item => item['@type'] === 'Organization');
      if (lab?.description !== description || lab?.url !== root || og.site_name !== headings[0]) {
        errors.push(p + ': inconsistent lab identity');
      }
    }
    titles.add(title);
    descriptions.add(description);
  }
  const visibleText = html.replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi, '').replace(/<[^>]+>/g, '');
  const metadata = [...html.matchAll(/<(?:img|meta|video)\b[^>]*>|<script type="application\/ld\+json">[\s\S]*?<\/script>/g)].map(m => m[0]).join('');
  if (visibleText.includes('*') || metadata.includes('*')) errors.push(`${p}: unresolved editorial markup`);
  if (/\(in (?:Traditional )?Chinese\)/i.test(visibleText)) {
    errors.push(p + ': use (in Mandarin) for language notes');
  }
  if (html.includes('id="members"')) {
    const disclosure = html.match(/<details\b([^>]*\bid="members"[^>]*)>([\s\S]*?)<\/details>/);
    if (!disclosure || /\sopen\b/.test(disclosure[1]) || !/<summary[ >]/.test(disclosure[2]) ||
        !disclosure[2].includes('<li>') || html.includes('href="#members"')) {
      errors.push(p + ': member list must be in one disclosure, closed on entry');
    }
  }
  if (/<article\b/.test(html)) {
    // Google Events only accepts a physical venue. Archive pages must remain indexable
    // even when they aren't listings for an event that readers can attend.
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    const page = blocks.length === 1 ? JSON.parse(blocks[0][1]) : null;
    const trail = page?.breadcrumb?.itemListElement;
    if (page?.['@type'] !== 'WebPage' || page.url !== path || !page.temporalCoverage ||
        page.name !== headings[0] || page.description !== description || page.image !== image ||
        page.inLanguage !== (p.startsWith('zh/') ? 'zh-Hant' : 'en') ||
        trail?.length !== 2 || trail[1].item !== path || trail[1].name !== page.name) {
      errors.push(p + ': incorrect work metadata or breadcrumb');
    }
    const hero = html.match(/<img\b[^>]*class="hero"[^>]*>/)?.[0];
    const hasAlt = img => !!img?.match(/\balt="([^"]*)"/)?.[1].trim();
    if (html.includes('class="archive-guide"')) {
      const records = [...html.matchAll(/<details class="archive-record" id="([^"]+)"[^>]*>([\s\S]*?)<\/details>/g)];
      const ids = new Set(records.map(m => m[1]));
      const posters = [...html.matchAll(/<a href="#([^"]+)" data-poster="([^"]+)"[^>]*>\s*(<img\b[^>]*>)/g)];
      if (!posters.length || ids.size !== records.length ||
          posters.some(([, id, key, img]) => !ids.has(id) || id !== 'item-' + key || !hasAlt(img))) {
        errors.push(p + ': invalid poster wall or missing image description');
      }
      for (const [, id, content] of records) {
        const photos = content.match(/<img\b[^>]*>/g) ?? [];
        if (!photos.length || !photos.every(hasAlt) || !content.includes('class="record-note"') ||
            !/class="record-credit"[^>]*>[^<]*<a [^>]*href="https:/.test(content) ||
            photos.length !== (content.match(/ data-alt="/g) ?? []).length) {
          errors.push(p + ': incomplete archive entry ' + id);
        }
      }
      for (const id of ['screens', 'documents', 'events']) {
        if (!html.includes('href="#' + id + '"') || !html.includes('<section id="' + id + '"')) {
          errors.push(p + ': missing archive section ' + id);
        }
      }
    } else if (!hasAlt(hero)) errors.push(p + ': missing lead image alt text');
    const event = page?.mainEntity;
    if (event) {
      const location = event.location;
      const address = location?.address;
      if (location?.['@type'] !== 'Place' || !location.name || /^(Online|線上)$/i.test(location.name) ||
          address?.['@type'] !== 'PostalAddress' || !address.streetAddress || !address.addressLocality ||
          !address.addressCountry || !html.includes(address.streetAddress)) {
        errors.push(p + ': public event needs a real venue and visible postal address');
      }
      if (event['@type'] !== 'Event' || !event.name || !event.startDate || !event.endDate ||
          event.startDate > event.endDate || !event.eventStatus ||
          !event.organizer?.name || !event.organizer?.url || event.url !== path ||
          (event.isAccessibleForFree && event.offers?.price !== 0)) {
        errors.push(p + ': inconsistent public event details');
      }
    }
    if (!html.includes('<dl class="details">') || !html.includes('<dd class="venue">')) {
      errors.push(`${p}: missing labelled project details`);
    }
    const seen = new Set();
    const body = html.split('<div class="body">')[1]?.split('</div>')[0] ?? '';
    for (const [, name] of body.matchAll(/<b>([^<]+)<\/b>/g)) {
      if (seen.has(name)) errors.push(`${p}: name emphasised twice: ${name}`);
      seen.add(name);
    }
    const tags = html.split('<div class="work-tags">')[1]?.split('</div>')[0] ?? '';
    if (tags.includes('class="sq event"')) {
      const profiles = html.match(/<section class="profiles" id="speakers">([\s\S]*?)<\/section>/)?.[1] ?? '';
      const jump = html.includes('href="#speakers"');
      const inText = html.includes('data-facilitators-in-text="true"');
      const names = inText
        ? [...html.matchAll(/<dd class="byline">([\s\S]*?)<\/dd>/g)].flatMap(m => clean(m[1].split('<small>')[0]).split(/, |、/))
        : [...profiles.matchAll(/<dt><b>([^<]+)<\/b><\/dt><dd>(?!<\/dd>)/g)].map(m => m[1]);
      if (inText) {
        if (html.includes('id="speakers"') || jump || !names.length || names.some(name => !seen.has(name)))
          errors.push(p + ': check facilitator credits in the body');
      } else if (!names.length || !jump) errors.push(p + ': missing event profiles or link');
      for (const [figure] of html.matchAll(/<figure\b[^>]*data-subject="speakers"[^>]*>[\s\S]*?<\/figure>/g)) {
        const caption = figure.match(/<figcaption>([\s\S]*?)<\/figcaption>/)?.[1] ?? '';
        if (!names.some(name => caption.includes(name))) errors.push(p + ': missing speaker in rendered caption');
      }
    }
    // Credits and event metadata alone do not introduce the artists.
    if (tags.includes('class="sq exhibition"')) {
      const prose = body.split('<div class="credits">')[0].split('<dl')[0];
      const profiles = html.match(/<section class="profiles" id="artists">([\s\S]*?)<\/section>/)?.[1];
      if (!prose.includes('<b>') && !profiles) errors.push(p + ': introduce the exhibiting artist or team');
      // Match the displayed name or an alias, without counting a name in a photo caption.
      const names = [...prose.matchAll(/<b>([^<]+)<\/b>/g)].map(m => m[1]);
      const byline = html.match(/<dt>(?:Artists?|藝術家)(?:<span class="name-order"[^>]*>A–Z<\/span>)?<\/dt><dd class="byline">([\s\S]*?)<\/dd>/)?.[1];
      if (byline && !profiles) {
        const artists = byline.replace(/<\/?span>/g, '').split(/, |、| × /);
        for (const artist of artists) {
          if (!names.some(name => artist.includes(name))) {
            errors.push(p + ': check artist introduction for ' + artist);
          }
        }
      }
      if (profiles && (!html.includes('href="#artists"') || !profiles.includes('<dd>'))) {
        errors.push(p + ': check artist profiles and their link');
      }
    }
  }
  if (html.includes('<header ') && !/<style id="site-layout">[\s\S]+?\.site-header[^{]*\{/.test(html)) {
    errors.push(`${p}: missing inline layout`);
  }
  for (const [, u] of html.matchAll(/\s(?:href|src|poster)="([^"#]+)(?:#[^"]*)?"/g)) {
    if (/^(https?:|mailto:|tel:|data:)/.test(u)) continue;
    links++;
    let f = decodeURIComponent(u);
    if (!f.startsWith(base + '/')) { errors.push(`${p}: outside base ${u}`); continue; }
    f = join(dist, f.slice(base.length)); if (f.endsWith('/')) f += 'index.html';
    if (!existsSync(f)) errors.push(`${p}: broken ${u}`);
  }
  for (const [card] of html.matchAll(/<a class="card"[\s\S]*?<\/a>/g)) {
    // A residency is a narrower view of Projects. Every visible category
    // must take readers back to a list that includes this work.
    const href = card.match(/href="([^"]+)"/)?.[1];
    const filters = card.match(/data-tags="([^"]+)"/)?.[1].split(' ') ?? [];
    const residency = /\sdata-residency(?:=|\s)/.test(card);
    const home = p.startsWith('zh/') ? 'zh/' : '';
    const index = indexes.get(home);
    const page = href && join(dist, href.slice(base.length), 'index.html');
    if (page && existsSync(page)) {
      const labels = readFileSync(page, 'utf8').split('<div class="work-tags">')[1]?.split('</div>')[0] ?? '';
      const targets = [...labels.matchAll(/href="([^"#]+)#([^"]+)"/g)];
      const detail = new Set(targets.map(([, , tag]) => tag === 'residency' ? 'project' : tag));
      if (targets.some(([, parent]) => origin + parent !== root + home) ||
          !filters.length || filters.length !== detail.size || filters.some(tag => !detail.has(tag) || !index.includes('data-tag="' + tag + '"')) ||
          residency !== targets.some(([, , tag]) => tag === 'residency')) {
        errors.push(p + ': mismatched category links for ' + href);
      }
    }
    const period = card.match(/<span class="date">([^<]+)<\/span>/)?.[1];
    if (!period || !cardPeriod.test(period)) {
      errors.push(p + ': expected months or years on ' + href);
    }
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
console.log(`${pages.length} pages, ${titles.size} SEO checks, ${links} links, ${thumbnails.size} thumbnails, ${errors.length} problems`);
if (errors.length) { console.log(errors.join('\n')); process.exit(1); }
