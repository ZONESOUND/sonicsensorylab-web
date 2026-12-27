import type { APIRoute } from 'astro';
import sharp from 'sharp';

// Render the existing site mark for link previews, centred for square crops too.
export const GET: APIRoute = async () => {
  const background = '#e5e5e5';
  const png = await sharp('public/favicon.svg', { density: 216 })
    .resize(510, 510).flatten({ background })
    .extend({ top: 60, bottom: 60, left: 345, right: 345, background })
    .png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
