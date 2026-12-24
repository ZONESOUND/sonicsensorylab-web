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
