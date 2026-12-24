# Sonic Sensory Lab website

Static site built with Astro. English at `/`, Traditional Chinese at `/zh/`, same paths in both.

- Content: one file per work in `src/content/works/`. Every file needs both `en` and `zh`, or the build stops.
- See [the bilingual editorial guide](EDITORIAL.md) for names, titles, captions and gallery layout.
- Images: `src/assets/works/`.
- `npm run dev` to preview, `npm run build && npm run check` before publishing.
- Pushing to `main` publishes https://sonicsensorylab.art/ via GitHub Pages. The custom domain is set in the repository’s Pages settings.
- Legacy links `/works` and `/contact` redirect to the work list and About.
- Cards are exported at 4:3. Choose a separate `cardImage` when the center crop would lose a title or subject. Use `cardPosition: top` for top-aligned artwork and `poster: true` for sharper type. Keep the full artwork and installation photos on the work page.
