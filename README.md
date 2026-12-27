# Sonic Sensory Lab website

Static site built with Astro. English at `/`, Traditional Chinese at `/zh/`, same paths in both.

- Content: one file per work in `src/content/works/`. Every file needs both `en` and `zh`, or the build stops.
- See [the bilingual editorial guide](EDITORIAL.md) for names, titles, captions and gallery layout.
- Images: `src/assets/works/`.
- `npm run dev` to preview, `npm run build && npm run check` before publishing.
- On every edit, review the title, summary, names and image in both languages. The build requires both summaries. Before deployment, the site check compares headings, language links, canonical URLs, share previews and structured data across all published pages.
- Pushing to `main` publishes https://sonicsensorylab.art/ via GitHub Pages. The custom domain is set in the repository’s Pages settings.
- Legacy links `/works` and `/contact` redirect to the work list and About.
- GA4 uses the Sonic Sensory Lab web stream (`G-H7XK12G3PY`) on `https://sonicsensorylab.art` only. Visitors can change their choice in Cookie settings in the footer or the About contact section. The Google script loads only after opt-in. Keep history-based page views disabled in Enhanced Measurement so homepage filters and artwork changes do not count as new pages. Each real navigation uses the tag’s built-in page view.
- Work pages include their language, dates and navigation path in structured data. Add `publicEvent` only for a confirmed, public, in-person event at a single venue. See `what-the-forest-tells.yaml` for the address, organizer and verified free admission. Omit this block for online sessions, private classes, project documentation and retrospective entries. The next build after the closing date keeps the record and stops listing it as an event.
- Cards are exported at 4:3. Choose a separate `cardImage` when the center crop would lose a title or subject. Use `cardPosition: top` for top-aligned artwork and `poster: true` for sharper type. Keep the full artwork and installation photos on the work page.
