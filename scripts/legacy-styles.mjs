// Cached HTML from the two releases before inline layouts requests these URLs.
// Keep their layouts usable when Pages replaces the previous build.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const html = readFileSync('dist/about/index.html', 'utf8');
const layout = html.match(/<style id="site-layout">([\s\S]+?)<\/style>/)?.[1];
const fonts = html.match(/<link rel="stylesheet" href="[^"]*\/([^/"]+\.css)"/)?.[1];
if (!layout || !fonts || !existsSync(`dist/_astro/${fonts}`)) throw new Error('Missing layout or font CSS');

const css = `@import "./${fonts}";
${layout}
body { --rail: 24%; --gutter: 28px; }
main > .publication { display: inline-flex; align-items: flex-end; gap: 20px; max-width: 100%; }
main > .publication img { width: min(240px, 40vw); }
`;
for (const name of ['Base.CFvtSUnw.css', 'Base.Be_-vfF2.css']) {
  writeFileSync(`dist/_astro/${name}`, css, { flag: 'wx' });
}
