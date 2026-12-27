import { getCollection } from 'astro:content';

export type Lang = 'en' | 'zh';

export const ui = {
  en: {
    htmlLang: 'en', name: 'Sonic Sensory Lab', work: 'Work', about: 'About', other: '中文', otherLang: 'zh-Hant',
    roles: { artist: 'Artist', artists: 'Artists', collective: 'Collective', instructor: 'Instructor', instructors: 'Instructors', teachingAssistant: 'Teaching assistant', speaker: 'Speaker', speakers: 'Speakers', scientists: 'Scientists', facilitators: 'Facilitators', moderator: 'Moderator', panelist: 'Panellist', panelists: 'Panellists', director: 'Director', filmIntroduction: 'Introduction', partner: 'Local partner', advisor: 'Advisor', curator: 'Curator', team: 'Teaching team' },
    details: { festival: 'Festival', exhibition: 'Exhibition', project: 'Project', period: 'Period', venue: 'Venue', location: 'Location', dates: 'Dates', date: 'Date', time: 'Time' },
    nextEffect: 'Next effect', topEffect: 'Back to top and switch effect', home: 'Back to home',
    all: 'All', filter: 'Categories', publication: 'Publications',
    tags: { project: 'Project', residency: 'Residency', exchange: 'International exchange', exhibition: 'Exhibition', workshop: 'Workshop', talk: 'Talk' },
    filters: { project: 'Projects', exchange: 'International exchange', exhibition: 'Exhibitions', event: 'Events' },
    partOf: 'Part of', parts: 'In this project', openPdf: 'Open the PDF', watch: 'Watch on YouTube', post: 'View on Instagram', runBy: 'Run by', company: 'Zone Sound Creative',
    founded: "Founded in 2023",
    homeTitle: "Sonic Sensory Lab | A Platform for Artistic Experimentation",
    homeDescription: "Based in Taiwan, Sonic Sensory Lab supports artistic experimentation with sound and technology. Our work focuses on sonification and sonic intervention.",
    aboutDescription: "Founded in 2023, Sonic Sensory Lab is a non-profit platform run by Zone Sound Creative. Explore our research, international collaborations and publications.",
    lead: "Sonic Sensory Lab is a Taiwan-based platform for artistic experimentation with sound and technology. Through sonification and sonic intervention, we explore how sound shapes our understanding of the world and our place in it.",
    intro: "Founded in Taiwan in 2023, Sonic Sensory Lab is a non-profit platform for artistic experimentation run by Zone Sound Creative. Our work focuses on the relationships between sound, technology and sensory experience. We run a small project space at the Taipei Music Center, presenting works by local and international artists alongside experiments and works in progress.",
    aboutBody: [
      "Drawing inspiration from early cybernetic art and pioneers of sound art, we combine digital and analog techniques in our practice of sonification and sonic intervention. We investigate the rules and mechanisms that generate sound and how these systems interact with their environments. By translating everyday phenomena into sensory experiences, we reconsider the relationships between people, objects and their surroundings, as well as our own place in the world.",
      "The lab brings together artists, musicians, researchers and local communities through fieldwork, technical experimentation and collaborative production. Our activities span performance, experimental soundscapes, interactive installations and participatory workshops. A growing interest in aural diversity informs our research into how different sensory experiences and technologies shape the ways people engage with music.",
    ],
    exchange: [
      "Beyond our project space, we develop international collaborations, research exchanges and artist residencies. These include ",
      { slug: "scale-signal-spectrum", title: "Scale, Signal, Spectrum" },
      ", which grew out of an earlier collaboration with Mexico’s dériveLAB, ",
      { slug: "place-making-music", title: "Place Making Music" },
      ", a sonic bike project with the UK’s Bicrophonic Research Institute, and ",
      { slug: "subterranea", title: "Subterranea" },
      ", a residency exchange with the RIXC Center for New Media Culture in Latvia.",
    ],
  },
  zh: {
    htmlLang: 'zh-Hant', name: '聲化感官實驗室', work: '作品與活動', about: '關於', other: 'English', otherLang: 'en',
    roles: { artist: '藝術家', artists: '藝術家', collective: '創作團體', instructor: '講師', instructors: '講師', teachingAssistant: '助教', speaker: '講者', speakers: '講者', scientists: '科學家', facilitators: '帶領者', moderator: '主持人', panelist: '與談人', panelists: '與談人', director: '導演', filmIntroduction: '映前導讀', partner: '在地夥伴', advisor: '指導老師', curator: '策展人', team: '教學團隊' },
    details: { festival: '音樂節', exhibition: '展覽', project: '計畫', period: '計畫期間', venue: '場地', location: '地點', dates: '日期', date: '日期', time: '時間' },
    nextEffect: '切換特效', topEffect: '回到頂端並切換特效', home: '回首頁',
    all: '全部', filter: '分類', publication: '刊物',
    tags: { project: '計畫', residency: '駐村計畫', exchange: '國際交流', exhibition: '展覽', workshop: '工作坊', talk: '對談' },
    filters: { project: '計畫', exchange: '國際交流', exhibition: '展覽', event: '活動' },
    partOf: '所屬計畫', parts: '計畫中的展覽與活動', openPdf: '開啟 PDF', watch: '在 YouTube 觀看', post: '在 Instagram 觀看', runBy: '運營單位', company: '融聲創意',
    founded: "成立於 2023 年",
    homeTitle: "聲化感官實驗室｜跨域聲響創作平台",
    homeDescription: "聲化感官實驗室以臺灣為基地，支持藝術家運用聲音與科技進行創作實驗。我們透過聲響化與聲音介入，探討人們如何感知周遭的世界。",
    aboutDescription: "聲化感官實驗室成立於 2023 年，是由融聲創意營運的非營利藝術實踐平台。認識我們的創作研究、國際合作與出版品。",
    lead: "聲化感官實驗室是以臺灣為基地的藝術實踐平台，聚焦聲音、科技與感知之間的關係。我們從聲響化與聲音介入的實踐出發，探究人們如何透過聲音理解世界，並重新思考自己在其中的位置。",
    intro: "聲化感官實驗室成立於 2023 年，是由融聲創意營運的非營利藝術實踐平台，以臺灣為基地，聚焦聲音、科技與感知之間的關係。我們在臺北流行音樂中心經營一處小型計畫空間，呈現國內外藝術家的作品、創作實驗與階段性成果。",
    aboutBody: [
      "受到早期控制論藝術與聲音藝術先驅的啟發，我們結合數位與類比技術，以聲響化和聲音介入為主要創作方法，探索聲音生成的規則、機制及其與環境的交互作用。透過將日常現象轉化為感官經驗，我們嘗試重新審視人、物與環境之間的關係，以及自身在世界中的位置。",
      "實驗室邀集藝術家、音樂工作者、科研人員與地方社群共同創作，從田野調查、技術實驗到作品發展，透過表演、實驗聲景、互動裝置與參與式工作坊，拓展音樂創作與表達的可能性。近年也持續關注聽覺多樣性，探討不同的感官經驗與技術條件如何影響人們參與音樂的方式。",
    ],
    exchange: [
      "除了實體空間的營運，我們也與海外藝術機構及創作者合作，發展跨國創作、研究交流與藝術家駐村計畫。過往合作包括與墨西哥 dériveLAB 延續「無形介面」發展的",
      { slug: "scale-signal-spectrum", title: "「尺度・訊號・光譜」" },
      "、與英國 Bicrophonic Research Institute 合作的聲響單車計畫",
      { slug: "place-making-music", title: "「地方創造音樂」" },
      "，以及與拉脫維亞 RIXC 新媒體文化中心共同推動的",
      { slug: "subterranea", title: "「潛域」" },
      "駐村交流計畫。",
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
