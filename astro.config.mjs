import { defineConfig } from 'astro/config';

// BASE_PATH is only needed for the github.io test address (/sonicsensorylab-web).
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site: process.env.SITE_URL || 'https://sonicsensorylab.art',
  base,
  trailingSlash: 'always',
  i18n: { locales: ['en', 'zh'], defaultLocale: 'en' },
});
