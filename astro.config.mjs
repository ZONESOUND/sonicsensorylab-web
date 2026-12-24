import { defineConfig } from 'astro/config';

// BASE_PATH is only needed for the github.io test address (/sonicsensorylab-web).
const base = process.env.BASE_PATH || '/';
const prefix = base.replace(/\/$/, '');

export default defineConfig({
  site: process.env.SITE_URL || 'https://sonicsensorylab.art',
  base,
  trailingSlash: 'always',
  redirects: {
    '/works': `${prefix}/#all`,
    '/zh/works': `${prefix}/zh/#all`,
    '/contact': `${prefix}/about/`,
    '/zh/contact': `${prefix}/zh/about/`,
    '/works/interfaces-of-the-invisible': `${prefix}/works/scale-signal-spectrum/`,
    '/zh/works/interfaces-of-the-invisible': `${prefix}/zh/works/scale-signal-spectrum/`,
  },
  i18n: { locales: ['en', 'zh'], defaultLocale: 'en' },
});
