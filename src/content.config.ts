import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { tags } from './tags';

// Both languages are required: a work missing either one fails the build.
const text = z.object({
  title: z.string().min(1),
  by: z.string().optional(),
  body: z.array(z.string().min(1)).min(1),
  credits: z.array(z.string().min(1)).default([]),
}).strict();

const caption = { en: z.string().min(1), zh: z.string().min(1) };
const file = z.string().regex(/^[\w.-]+$/); // a file in public/

const works = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/works' }),
  schema: ({ image }) => z.object({
    tags: z.array(z.enum(tags)).min(1),
    start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), // sorting only
    date: z.string(), // shown on the page
    place: z.object({ en: z.string().min(1), zh: z.string().min(1) }).strict().optional(), // set only when a source names it
    time: z.string().regex(/^\d{2}:\d{2}–\d{2}:\d{2}$/).optional(), // Taiwan time, single-day events
    image: image(),
    cardImage: image().optional(), // keep the original hero on the work page
    cardFocusY: z.number().min(0).max(100).optional(), // vertical object position (%)
    poster: z.boolean(), // on the home page, posters are shown whole and photos are cropped to 4:3
    mat: z.string().regex(/^#[0-9a-f]{6}$/).optional(), // a poster's own edge colour, shown either side of it
    partOf: reference('works').optional(), // the larger project; that page lists this work in return
    instagram: z.string().regex(/^[\w-]+$/).optional(), // post code; a plain link, no embed
    en: text,
    zh: text,
    video: z.object({ file, poster: image(), ...caption }).strict().optional(),
    film: z.object({ youtube: z.string(), image: image(), ...caption }).strict().optional(), // links out, no embed
    pdf: z.object({ file, ...caption }).strict().optional(),
    gallery: z.array(z.object({ image: image(), ...caption }).strict()).default([]),
  }).strict(),
});

export const collections = { works };
