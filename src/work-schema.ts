import type { CollectionEntry } from 'astro:content';
import { plain } from './editorial';
import { ui, url, type Lang } from './i18n';

// Use the published dates, not the sorting key. Keep the precision of year and month ranges.
function interval(value: string, time?: string) {
  const [first, last] = value.split('–');
  const iso = (part: string) => part.split('.').map(n => n.padStart(2, '0')).join('-');
  const start = iso(first);
  const end = !last ? start : iso(/^\d{4}/.test(last) ? last : first.slice(0, 4) + '.' + last);
  const [from, to] = time ? time.split('–').map(h => 'T' + h + ':00+08:00') : ['', ''];
  return { startDate: start + from, endDate: end + to };
}

export function workSchema(work: CollectionEntry<'works'>, lang: Lang, site: URL,
  people: { en: string; zh: string }[] | undefined) {
  const data = work.data;
  const { place, date, time, period, publicEvent: listing } = data;
  const text = data[lang];
  const t = ui[lang];
  const home = new URL(url(lang), site).href;
  const root = new URL(url('en'), site).href;
  const page = new URL(url(lang, 'works/' + work.id + '/'), site).href;
  const common = {
    name: plain(text.title).replace(/\s+/g, ' '), url: page,
    description: plain(text.summary ?? text.body[0]), image: new URL(data.image.src, site).href,
  };
  const { startDate, endDate } = interval(date, time);
  const coverage = period ? interval(period) : { startDate, endDate };
  const physical = place && place.en !== 'Online' && place.zh !== '線上';
  // Google Events requires a single public, in-person event. Older records, online
  // talks, school visits and multi-site projects still have their own WebPage metadata.
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Taipei' }).format(new Date());
  const event = listing && physical && endDate.slice(0, 10) >= today ? {
    // Google's Rich Results Test recognizes Event as the primary type.
    '@type': 'Event',
    additionalType: data.tags.includes('exhibition') ? 'https://schema.org/ExhibitionEvent' : undefined,
    '@id': page + '#event', ...common, startDate, endDate,
    eventStatus: 'https://schema.org/EventScheduled',
    location: {
      '@type': 'Place', name: place[lang],
      address: { '@type': 'PostalAddress', streetAddress: listing.street[lang],
        addressLocality: listing.city[lang], addressCountry: listing.country },
    },
    organizer: { '@type': 'Organization', name: listing.organizer[lang], url: listing.organizer.url },
    performer: data.byRole === 'artists' ? people?.map(p => ({ '@type': 'Person', name: p[lang] })) : undefined,
    isAccessibleForFree: listing.freeAdmission,
    // No ticket URL or inventory is implied by free admission.
    offers: listing.freeAdmission ? { '@type': 'Offer', price: 0,
      priceCurrency: listing.country === 'TW' ? 'TWD' : undefined } : undefined,
  } : undefined;
  return {
    '@context': 'https://schema.org', '@type': 'WebPage', '@id': page + '#page',
    ...common, inLanguage: t.htmlLang,
    isPartOf: { '@id': root + '#website' },
    publisher: { '@type': 'Organization', '@id': root + '#lab', name: t.name, url: root },
    temporalCoverage: data.runs?.map(run => {
      const bounds = interval(run);
      return bounds.startDate + '/' + bounds.endDate;
    }) ?? (coverage.startDate === coverage.endDate ? coverage.startDate
      : coverage.startDate + '/' + coverage.endDate),
    contentLocation: physical ? { '@type': 'Place', name: place[lang] } : undefined,
    breadcrumb: {
      '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.name, item: home },
        { '@type': 'ListItem', position: 2, name: common.name, item: page },
      ],
    },
    mainEntity: event,
  };
}
