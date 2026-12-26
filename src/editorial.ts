// Only two inline treatments are supported. Keep front matter and HTML separate.
export function inline(text: string) {
  return text.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g).map((part, i) => {
    if (i % 2 === 0) {
      if (part.includes('*')) throw new Error(`Unpaired emphasis in ${text}`);
      return { type: 'text', value: part };
    }
    return part.startsWith('**')
      ? { type: 'name', value: part.slice(2, -2) }
      : { type: 'title', value: part.slice(1, -1) };
  });
}

export const plain = (text: string) => inline(text).map(p => p.value).join('');

// Cards show months within one year, or just the years for longer projects.
// The work page and event metadata keep their original dates.
export function cardPeriod(value: string) {
  const range = value.match(/^(\d{4})\.(\d{1,2})(?:\.\d{1,2})?(?:–(?:(\d{4})\.)?(\d{1,2})(?:\.\d{1,2})?)?$/);
  if (!range) return value; // already a year or year span
  const [, year, first, endYear, last] = range;
  if (endYear && endYear !== year) return `${year}–${endYear}`;
  const start = `${year}.${first.padStart(2, '0')}`;
  return last && Number(last) !== Number(first) ? `${start}–${last.padStart(2, '0')}` : start;
}
