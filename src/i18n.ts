import { getCollection } from 'astro:content';

export type Lang = 'en' | 'zh';

export const ui = {
  en: {
    htmlLang: 'en', name: 'Sonic Sensory Lab', work: 'Work', about: 'About', other: '中文', otherLang: 'zh-Hant',
    nextEffect: 'Next effect', topEffect: 'Back to top and switch effect', home: 'Back to home',
    all: 'All', filter: 'Categories', publication: 'Publication',
    tags: { project: 'Project', residency: 'Residency', exhibition: 'Exhibition', workshop: 'Workshop', talk: 'Talk' },
    filters: { project: 'Projects', residency: 'Residencies', exhibition: 'Exhibitions', event: 'Events' },
    partOf: 'Part of', parts: 'In this project', openPdf: 'Open the PDF', watch: 'Watch on YouTube', post: 'View on Instagram', runBy: 'Run by', company: 'Zone Sound Creative',
    founded: "Founded in 2023",
    lead: "A non-profit platform for sound, technology and participation, based in Taiwan. Through projects, residencies, exhibitions and workshops, we explore sonification and sonic intervention, and open up more ways for people to take part in music.",
    intro: "Sonic Sensory Lab is a non-profit platform based in Taiwan and run by Zone Sound Creative. We focus on sonification and sonic intervention with emerging technology and participatory approaches, making music engagement and expression more inclusive and diverse.",
    aboutBody: [
      "Through this platform, we aim to reassess our connection with the world, using art as a bridge to foster dialogue between different groups of people and to explore the complex relationships between humans, artifacts, and surroundings.",
      "Inspired by pioneers in sound art, our team integrates both digital and analog methods to create immersive and organic sensory experiences. We are actively involved in performance, experimental soundscapes, interactive installations, collaborative projects, international partnerships, and educational activities, aiming to encourage more people to step into the sonic world.",
      "The lab has a space at the Taipei Music Center.",
    ],
  },
  zh: {
    htmlLang: 'zh-Hant', name: '聲化感官實驗室', work: '作品與活動', about: '關於', other: 'English', otherLang: 'en',
    nextEffect: '切換特效', topEffect: '回到頂端並切換特效', home: '回首頁',
    all: '全部', filter: '分類', publication: '出版',
    tags: { project: '計畫', residency: '駐村交流', exhibition: '展覽', workshop: '工作坊', talk: '對談' },
    filters: { project: '計畫', residency: '駐村交流', exhibition: '展覽', event: '活動' },
    partOf: '所屬計畫', parts: '計畫中的展覽與活動', openPdf: '開啟 PDF', watch: '在 YouTube 觀看', post: '在 Instagram 觀看', runBy: '運營單位', company: '融聲創意',
    founded: "成立於 2023 年",
    lead: "關於聲音、科技與群眾參與的非營利平台。我們透過計畫、駐村、展覽與工作坊，探索聲響化和聲音介入，讓更多人以不同的方式參與音樂。",
    intro: "「聲化感官實驗室」是由融聲創意運營的非營利平台。我們專注於聲響化和聲音介入，透過圍繞著聲音、科技與群眾的實踐，讓參與及表達音樂的過程更加共融與多元。",
    aboutBody: [
      "透過這個平台，我們嘗試重新審視自身與世界的關係，讓藝術成為不同群體間對話的橋樑，探索人、物與環境之間錯綜複雜的聯繫。",
      "受許多聲音藝術先驅啟發，團隊整合了數位與類比創作手法，創造有機且身歷其境的感官體驗。我們也在表演、實驗聲景、互動裝置、共創活動、國際交流與教育推廣等不同方面深耕，期望能鼓勵更多人踏入聲響創作領域。",
      "實驗室在臺北流行音樂中心駐有實體空間。",
    ],
  },
} as const;

export const contact = { email: 'info@sonicsensorylab.art', phone: '+886 2 2692 4180', site: 'https://zonesoundcreative.com', instagram: 'https://www.instagram.com/sonic_sensory_lab/' };

/** path is written without language, e.g. "works/am-r/" */
export const url = (lang: Lang, path = '') =>
  import.meta.env.BASE_URL.replace(/\/$/, '') + (lang === 'zh' ? '/zh/' : '/') + path;

export const works = async () =>
  // The lab was founded in 2023. Earlier collaborations appear as project background only.
  (await getCollection('works', ({ data }) => data.start >= '2023-01-01'))
    .sort((a, b) => b.data.start.localeCompare(a.data.start));

export async function workPaths() {
  const all = await works();
  return all.map((work, i) => ({ params: { slug: work.id }, props: { work, next: all[(i + 1) % all.length] } }));
}
