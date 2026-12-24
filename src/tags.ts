// What a work is (exhibition, workshop, talk), plus the larger frame it belongs to (project, residency).
// A work can have several. Its page and card name them exactly.
export const tags = ['project', 'residency', 'exhibition', 'workshop', 'talk'] as const;
export type Tag = (typeof tags)[number];

// Filters on the home page, in this order. Workshops, talks and any later kind of gathering share "event".
export const filters = ['project', 'residency', 'exhibition', 'event'] as const;
export const filterOf = (tag: Tag): (typeof filters)[number] => (tag === 'workshop' || tag === 'talk' ? 'event' : tag);
