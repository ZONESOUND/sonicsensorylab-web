# Sonic Sensory Lab website

Static site built with Astro. English at `/`, Traditional Chinese at `/zh/`, same paths in both.

- Content: one file per work in `src/content/works/`. Every file needs both `en` and `zh`, or the build stops.
- Images: `src/assets/works/`.
- `npm run dev` to preview, `npm run build && npm run check` before publishing.
- Pushing to `main` publishes the test address, https://zonesound.github.io/sonicsensorylab-web/ (hidden from search engines).
- Legacy links `/works` and `/contact` redirect to the work list and About.
- Set `cardImage` and `poster: true` for exhibition artwork on the homepage. Keep `image` as the exhibition view on the detail page.
