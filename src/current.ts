import type { CollectionEntry } from 'astro:content';
import type { Lang } from './i18n';
import { plain } from './editorial';
import { interval } from './work-schema';

export function currentProgramme(works: CollectionEntry<'works'>[], lang: Lang, now = new Date()) {
  const zh = lang === 'zh';
  const english = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  });
  return works.flatMap(({ id, data }) => {
    const item = data.current;
    if (!item) return [];
    const { startDate: start, endDate } = interval(data.date);
    const project = item.ongoing;
    const end = project ? undefined : endDate;
    if (endDate < start || [start, endDate].some(d => new Date(d).toISOString().slice(0, 10) !== d))
      throw new Error('Check current programme dates for ' + id);
    const today = new Intl.DateTimeFormat('sv-SE', { timeZone: item.timeZone }).format(now);
    if (end && end < today) return [];
    const category = project ? 'project' : data.tags.includes('exhibition') ? 'exhibition' : 'event';
    const day = zh ? endDate.replaceAll('-', '.') : english.format(new Date(endDate));
    const until = zh ? (category === 'exhibition' ? '展至 ' : '至 ') : 'Until ';
    const when = project ? (zh ? '進行中' : 'Ongoing') : start === end ? day : until + day;
    const title = plain(item.title?.[lang] ?? data[lang].title);
    const englishTitle = plain(item.title?.en ?? data.en.title);
    return [{
      id, start, end, category, project, when, title,
      titleLang: zh && title === englishTitle && /[a-z]/i.test(title) ? 'en' : undefined,
      englishTitle: zh && !item.title && data.showEnglishTitle && title !== englishTitle ? englishTitle : undefined,
      images: item.images ?? [data.cardImage ?? data.image],
      poster: !item.images && data.poster,
      context: item[lang], timeZone: item.timeZone, active: today >= start,
    }];
  }).sort((a, b) => Number(a.project) - Number(b.project));
}
