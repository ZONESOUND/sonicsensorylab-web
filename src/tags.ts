// An exchange is a relationship, not a medium. Only actual residency programmes
// carry the residency tag. Their exhibitions and talks keep their own formats.
export const tags = ['project', 'residency', 'exhibition', 'workshop', 'talk', 'exchange'] as const;
export type Tag = (typeof tags)[number];
export const filters = ['project', 'exhibition', 'event', 'exchange'] as const;
export const filterOf = (tag: Tag): (typeof filters)[number] =>
  tag === 'workshop' || tag === 'talk' ? 'event' : tag === 'residency' ? 'project' : tag;
// Keep both filters available while displaying the more specific label once.
export const displayTags = (items: Tag[]) =>
  items.filter(tag => tag !== 'project' || !items.includes('residency'));
