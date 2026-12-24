// Copies dist/ to a folder that opens by double-clicking index.html (no server needed).
import { cpSync, globSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
const out = process.argv[2]; if (!out) throw new Error('usage: npm run offline -- <new folder>');
cpSync('dist', out, { recursive: true, errorOnExist: true, force: false });
for (const p of globSync('**/*.{html,css}', { cwd: out })) {
  const rel = (full) => { const [u, hash] = full.split('#'); let r = relative(dirname(p), '.' + u) || '.'; if (u.endsWith('/')) r += '/index.html'; return hash ? `${r}#${hash}` : r; };
  const f = join(out, p);
  writeFileSync(f, readFileSync(f, 'utf8')
    .replace(/content="0;url=(\/[^"]*)"/g, (_, u) => `content="0;url=${rel(u)}"`)
    .replace(/(href|src|poster)="(\/[^"]*)"/g, (_, a, u) => `${a}="${rel(u)}"`)
    .replace(/srcset="([^"]+)"/g, (_, s) => `srcset="${s.replace(/(^|, )(\/\S+)/g, (_, c, u) => c + rel(u))}"`)
    .replace(/url\((\/[^)]+)\)/g, (_, u) => `url(${rel(u)})`));
}
