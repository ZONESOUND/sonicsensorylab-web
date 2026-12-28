import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { filterOf, tags } from './tags';

// Both languages are required: a work missing either one fails the build.
const role = z.enum([
  'artist', 'artists', 'collective', 'instructor', 'instructors', 'speaker', 'speakers', 'scientists',
  'facilitators', 'moderator', 'panelist', 'panelists', 'curator', 'director', 'filmIntroduction', 'partner', 'advisor', 'team', 'teachingAssistant',
]);
const text = z.object({
  title: z.string().min(1),
  by: z.string().optional(),
  summary: z.string().trim().min(1),
  body: z.array(z.string().min(1)).min(1),
  credits: z.array(z.string().min(1)).default([]),
}).strict();

const caption = { en: z.string().trim().min(1), zh: z.string().trim().min(1) };
// The card and the actual lead image can have different subjects.
const subject = z.enum(['speakers', 'participants', 'material', 'poster', 'work', 'place']);
// Only for photographs. Do not apply the display treatment to artwork or facsimiles.
const print = z.object({
  light: z.enum(['gallery', 'daylight', 'projection']),
  roll: z.number().min(-3).max(3).default(0),
  lean: z.number().min(-3).max(3).default(0),
}).strict();
const profile = z.object({
  name: z.object(caption).strict(), bio: z.object(caption).strict(),
}).strict();
const file = z.string().regex(/^[\w.-]+$/); // a file in public/

const works = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/works' }),
  schema: ({ image }) => {
    const photo = z.object({
      image: image(), ...caption, subject: subject.optional(),
      alt: z.object(caption).strict().optional(),
      wide: z.boolean().optional(),
      print: print.optional(),
      sequence: z.array(image()).min(1).optional(), // extra stills sharing one caption
      // Visible rect in percentages of the source, measured from top left.
      frame: z.object({
        x: z.number().nonnegative(), y: z.number().nonnegative(),
        width: z.number().positive(), height: z.number().positive(),
      }).strict().refine(r => r.x + r.width <= 100 && r.y + r.height <= 100).optional(),
    }).strict().refine(p => !(p.print && (p.frame || p.sequence)),
      'Apply a print treatment only to an unframed photograph.');
    const archiveSource = z.object({ ...caption, href: z.url({ protocol: /^https$/ }) }).strict();
    const record = z.object({
      id: z.string().regex(/^[a-z0-9-]+$/),
      title: z.object(caption).strict(),
      showEnglishTitle: z.boolean().optional(),
      label: z.object(caption).strict(),
      image: image(),
      alt: z.object(caption).strict(),
      second: z.object({ image: image(), alt: z.object(caption).strict() }).strict().optional(),
      source: archiveSource.optional(),
      ...caption,
    }).strict();
    const selection = z.object({
      heading: z.object(caption).strict(),
      entries: z.array(record).min(1),
    }).strict();
    return z.object({
      tags: z.array(z.enum(tags)).min(1)
        .refine(items => new Set(items).size === items.length, 'Use each category once.')
        .refine(items => items.some(tag => tag !== 'exchange'), 'Include the format of an international exchange.')
        .refine(items => !items.includes('residency') || items.includes('project'), 'Include the project category for a residency programme.'),
      start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), // sorting only
      byRole: role.optional(),
      // Keep translations paired. The credit supplies its own key for compound surnames and aliases.
      byPeople: z.array(z.object({ ...caption, sort: z.string().trim().min(1) }).strict()).min(2).optional(),
      contributors: z.array(z.object({
        role, ...caption, note: z.object(caption).strict().optional(),
      }).strict()).default([]),
      festival: z.object(caption).strict().optional(),
      programme: z.object(caption).strict().optional(),
      period: z.string().optional(), // overall period when date refers to an exhibition or first session
      exhibition: z.object(caption).strict().optional(),
      date: z.string(), // shown on the page
      dateLabel: z.object(caption).strict().optional(),
      // A short venue or format for the home index. An ongoing project
      // is listed until the editor closes it, without guessing an end date.
      current: z.object({
        ...caption,
        // Full listing titles for an external show, independent of the work title.
        title: z.object(caption).strict().optional(),
        // A still or a pair of illustrations. Small screens show the first image.
        images: z.array(image()).min(1).max(2).optional(),
        timeZone: z.string().refine(tz => {
          try { new Intl.DateTimeFormat('en', { timeZone: tz }); return true; }
          catch { return false; }
        }, 'Unknown local time zone.').default('Asia/Taipei'),
        ongoing: z.boolean().default(false),
      }).strict().optional(),
      // For exhibitions with a closure between runs, date is the span on the index.
      runs: z.array(z.string().regex(/^\d{4}\.\d{1,2}\.\d{1,2}–(?:\d{4}\.)?\d{1,2}\.\d{1,2}$/)).min(2).optional(),
      place: z.object({ en: z.string().min(1), zh: z.string().min(1) }).strict().optional(), // set only when a source names it
      // An explicit public listing, not inferred from a date and a venue in an archive record.
      publicEvent: z.object({
        street: z.object(caption).strict(),
        city: z.object(caption).strict(),
        country: z.string().regex(/^[A-Z]{2}$/),
        organizer: z.object({ ...caption, url: z.url({ protocol: /^https$/ }) }).strict(),
        hours: z.array(z.object(caption).strict()).min(1).optional(),
        freeAdmission: z.boolean().optional(),
      }).strict().optional(),
      time: z.string().regex(/^\d{2}:\d{2}–\d{2}:\d{2}$/).optional(), // Taiwan time, single-day events
      image: image(),
      imageAlt: z.object(caption).strict().optional(),
      imageCaption: z.object(caption).strict().optional(),
      imageSubject: subject.optional(),
      imagePrint: print.optional(),
      cardTitle: z.object(caption).strict().optional(),
      showEnglishTitle: z.boolean().optional(),
      cardImage: image().optional(), // keep the original hero on the work page
      cardCrop: z.object({
        zoom: z.number().min(1).max(2), x: z.number(), y: z.number(),
      }).strict().refine(({ zoom, x, y }) => Math.max(Math.abs(x), Math.abs(y)) <= 50 * (zoom - 1)).optional(),
      cardPosition: z.enum(['center', 'top', 'bottom', 'left', 'right']).default('center'),
      poster: z.boolean(), // preserve small type and linework at higher export quality
      related: z.array(reference('works')).default([]),
      partOf: reference('works').optional(), // the larger project; that page lists this work in return
      instagram: z.string().regex(/^[\w-]+$/).optional(), // post code; a plain link, no embed
      en: text,
      zh: text,
      statements: z.array(z.object({
        title: z.string().min(1), artist: z.object(caption).strict(),
        translationNote: z.string().min(1).optional(),
        zh: z.array(z.string().min(1)).min(1), en: z.array(z.string().min(1)).min(1),
      }).strict()).default([]),
      mediaTitle: z.object(caption).strict().optional(),
      audio: z.object({ file, ...caption }).strict().optional(),
      journal: z.object({
        notice: z.object(caption).strict(),
        entries: z.array(z.object({
          date: z.iso.date(), title: z.object(caption).strict(), ...caption,
        }).strict()).min(1),
        members: z.array(profile.extend({ image: image() })).min(1),
      }).strict().optional(),
      artists: z.array(profile).default([]),
      speakers: z.array(profile).default([]),
      facilitatorsInText: z.boolean().default(false),
      archive: z.object({
        source: archiveSource,
        history: z.array(record).default([]),
        screens: z.array(selection).min(1),
        groups: z.array(selection).min(1),
        venues: z.array(z.object({
          heading: z.object(caption).strict(), image: image(), alt: z.object(caption).strict(),
          programme: z.object(caption).strict(),
          ...caption,
          events: z.array(reference('works')).min(1),
          more: z.array(reference('works')).default([]),
        }).strict()).min(1),
      }).strict().refine(({ history, screens, groups }) => {
        const ids = [...history, ...[...screens, ...groups].flatMap(s => s.entries)].map(e => e.id);
        return ids.length === new Set(ids).size;
      }, 'Each archive entry needs a unique anchor.').optional(),
      reading: z.array(z.object({ href: z.url({ protocol: /^https$/ }), ...caption }).strict()).default([]),
      sessions: z.array(z.object({ when: z.string().min(1), ...caption }).strict()).default([]),
      clips: z.array(z.object({
        file, poster: image(), ...caption,
        beside: z.object({ image: image(), ...caption }).strict().optional(),
      }).strict()).default([]),
      film: z.object({ youtube: z.string(), image: image(), ...caption }).strict().optional(), // links out, no embed
      pdf: z.object({ file, page: z.number().int().positive().optional(), ...caption }).strict().optional(),
      gallery: z.array(photo).default([]),
      photoSeries: z.object({
        ...caption,
        photos: z.array(z.object({ image: image(), ...caption }).strict()).min(2),
      }).strict().optional(),
      supplements: z.array(z.object({
        ...caption,
        gallery: z.array(photo).min(1),
        source: z.object({ href: z.url({ protocol: /^https$/ }), ...caption }).strict().optional(),
        credit: z.object(caption).strict().optional(),
      }).strict()).default([]),
    }).strict().refine(w => !w.publicEvent || (w.place && w.place.en !== 'Online' && w.place.zh !== '線上'
      && /^\d{4}\.\d+\.\d+/.test(w.date)),
      'A public event needs a physical venue and an exact date.')
      .refine(w => !w.current || (!w.runs && /^\d{4}\.\d{1,2}\.\d{1,2}(?:–(?:\d{4}\.)?\d{1,2}\.\d{1,2})?$/.test(w.date)),
        'The current programme requires one precise date or date range.')
      .refine(w => !w.current?.ongoing || (w.tags.includes('project') && !w.publicEvent && !w.date.includes('–')),
        'Only a project with a single starting milestone can be ongoing.')
      .refine(w => !w.imagePrint || w.imageCaption, 'A treated lead photograph needs a caption.')
      .refine(w => !w.runs || !w.publicEvent, 'Publish separate listings for separate public events.')
      .refine(w => !w.facilitatorsInText ||
        (w.byRole === 'facilitators' && w.tags.includes('workshop') && !w.speakers.length),
        'Introduce workshop facilitators either in the text or in separate profiles.')
      .refine(w => w.byPeople
      ? !!w.byRole && !w.en.by && !w.zh.by
      : !!w.byRole === !!w.en.by && !!w.byRole === !!w.zh.by,
      'Use a role with either byPeople or both translated bylines, never both formats.')
      .refine(w => {
        const roles = w.contributors.map(c => c.role);
        if (w.byRole) roles.push(w.byRole);
        return new Set(roles).size === roles.length;
      }, 'Group names with the same role on one line.')
      .superRefine((w, ctx) => {
        if (!w.tags.some(tag => filterOf(tag) === 'event')) return;
        const issue = (path: (string | number)[], message: string) =>
          ctx.addIssue({ code: 'custom', path, message });
        if (!w.byRole || (!w.speakers.length && !w.facilitatorsInText))
          issue(['speakers'], 'Credit and introduce the people leading the event.');

        // A group in the programme can have a different order from the bios.
        // A thesis advisor in the credits does not imply attendance.
        const names = w.speakers.map(s => s.name);
        const credits = [...(w.byPeople ?? [{ zh: w.zh.by ?? '', en: w.en.by ?? '' }]),
          ...w.contributors.filter(c => c.role !== 'advisor')];
        for (const credit of credits) {
          const zh = credit.zh.split('、'), en = credit.en.split(', ');
          if (zh.length !== en.length) {
            issue(['speakers'], 'Check the number of names in ' + credit.en);
            continue;
          }
          for (const [i, name] of zh.entries()) {
            if (w.facilitatorsInText) {
              if (!w.zh.body.some(p => p.includes(`**${name}**`)) || !w.en.body.some(p => p.includes(`**${en[i]}**`)))
                issue(['facilitatorsInText'], 'Credit each facilitator in both introductions.');
              names.push({ zh: name, en: en[i] });
            } else if (!names.some(n => n.zh === name && n.en === en[i]))
              issue(['speakers'], 'Missing or mismatched profile for ' + name + ' / ' + en[i]);
          }
        }
        for (const lang of ['zh', 'en'] as const) {
          if (new Set(names.map(n => n[lang])).size !== names.length)
            issue(['speakers'], 'Duplicate profile name in ' + lang);
        }

        function checkPhoto(kind: z.infer<typeof subject> | undefined,
          text: { zh: string; en: string } | undefined, path: (string | number)[]) {
          if (!kind) issue(path, 'Classify this event image, including posters and fieldwork.');
          const zh = names.filter(n => text?.zh.includes(n.zh));
          const en = names.filter(n => text?.en.includes(n.en));
          if (kind === 'speakers' && (!zh.length || !en.length))
            issue(path, 'Name the verified speaker in both captions.');
          if (zh.length !== en.length || zh.some(n => !en.includes(n)))
            issue(path, 'The two captions credit different people.');
        }
        checkPhoto(w.imageSubject, w.imageCaption, ['imageSubject']);
        w.gallery.forEach((g, i) => checkPhoto(g.subject, g, ['gallery', i]));
        w.supplements.forEach((s, j) => s.gallery.forEach((g, i) =>
          checkPhoto(g.subject, g, ['supplements', j, 'gallery', i])));
      });
  },
});

export const collections = { works };
