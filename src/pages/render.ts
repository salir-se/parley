// Turns content.ts into plain HTML pages, for crawlers, link previews and people without JavaScript.
import { NO_STATISTICS } from '@/analytics/privacy';
import { LANGUAGES, pageText, quickQuestions } from './content';
import type { Language, Talk, TalkGroup } from './content';
import { films, filmTexts } from './films';
import type { Film } from './films';
import { LANGUAGE_IDS, ORIGIN, renderHead, shareImage } from './head';
import type { PageInfo, PathIn } from './head';
import { escapeHtml, summarize } from './html';
import {
  PRIVACY_CONTACT,
  PRIVACY_UPDATED,
  privacyController,
  privacySections,
  privacyText,
} from './privacy';
import type { PrivacySection } from './privacy';
import { talkGroups, talks } from './talks';

export interface Page {
  type: string;
  body: string;
}

const PUBLISHED = '2026-12-25';
const LANGUAGE_NAMES = ['English', 'Svenska', 'Русский'] as const;

/** The card picture shown with each classic talk, by situation. The others use their group's. */
const TALK_PICTURES = [
  's4-8', // Friendly buyer: a teapot
  's0-4', // Bargain hunter: scissors at a price tag
  's2-8', // Burned before: a mended cup
  'b2-5', // Worried buyer: a lifeboat
  'b0-2', // In a rush: a winged sandal
  'b0-5', // Busy crew: oars
  'b3-9', // A rival offer: a peacock with a price
  's0-7', // Gone quiet: a mask
  'b4-3', // Maybe no deal: open doors
  'b3-8', // Big order later: a cart full of crates
  'b1-9', // Overcharged customer: an empty wallet
  'b1-8', // The middleman: a split pie
  'b3-2', // Cash back: a coin in a hand
  's3-0', // Same discount again: a present
];

const HTML = 'text/html; charset=utf-8';
const TEXT = 'text/plain; charset=utf-8';
const XML = 'application/xml; charset=utf-8';

const homePath: PathIn = (language) => '/' + LANGUAGES[language];
const learnPath: PathIn = (language) => homePath(language) + '/learn';
const privacyPath: PathIn = (language) => homePath(language) + '/privacy';
const filmPath: PathIn = (language) => homePath(language) + '/film';
const talkPath =
  (talk: Talk): PathIn =>
  (language) =>
    `${learnPath(language)}/${talk.slug}`;

const PUBLISHER = {
  '@type': 'Organization',
  '@id': ORIGIN + '/#org',
  name: 'Parley',
  url: ORIGIN + '/en',
  logo: ORIGIN + '/icon.png',
};
const publisherLink = { '@id': PUBLISHER['@id'] };

function talkList(language: Language, group: TalkGroup, except?: Talk): string {
  const items = talks
    .filter((talk) => talk.group === group && talk !== except)
    .map(
      (talk) =>
        `<li><a href="${talkPath(talk)(language)}">${escapeHtml(talk.question[language])}</a></li>`,
    );
  return items.length > 0 ? `<ul class="talks">${items.join('')}</ul>` : '';
}
/** 98 seconds is 1:38. */
const lengthOf = ({ seconds }: Film): string =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

function filmLinks(language: Language): string {
  const items = films.map(
    (film) =>
      `<li><a href="${filmPath(language)}#${film.key}">▶ ${escapeHtml(film.title[language])} (${lengthOf(film)})</a></li>`,
  );
  return `<h2>${escapeHtml(filmTexts.all[language])}</h2><ul class="talks">${items.join('')}</ul>`;
}
const allTalksLink = (language: Language): string =>
  `<p><a href="${learnPath(language)}">${pageText.all[language]}</a></p>`;

/** The readable text under the start screen of the game. */
function renderAbout(language: Language): string {
  const questions = quickQuestions.map(
    ({ question, answer }) =>
      `<h3>${escapeHtml(question[language])}</h3><p>${escapeHtml(answer[language])}</p>`,
  );
  const links = LANGUAGE_IDS.map(
    (id) =>
      `<a href="${homePath(id)}" hreflang="${LANGUAGES[id]}" lang="${LANGUAGES[id]}">${LANGUAGE_NAMES[id]}</a>`,
  );

  return `<section id="about" class="wrap about" lang="${LANGUAGES[language]}">
<h2>${escapeHtml(pageText.about[language])}</h2>
<p>${escapeHtml(pageText.aboutText[language])}</p>
${filmLinks(language)}
<h2>${escapeHtml(pageText.learnTitle[language])}</h2>
<p>${escapeHtml(pageText.learnIntro[language])}</p>
${talkList(language, 'classic')}
${allTalksLink(language)}
<h2>${escapeHtml(pageText.faqTitle[language])}</h2>
${questions.join('\n')}
<nav class="langs">${links.join('')}</nav>
</section>`;
}

function homeData(language: Language): object[] {
  const url = ORIGIN + homePath(language);
  return [
    PUBLISHER,
    {
      '@type': 'WebSite',
      '@id': ORIGIN + '/#site',
      name: 'Parley',
      url: ORIGIN + '/en',
      inLanguage: LANGUAGES,
      publisher: publisherLink,
    },
    {
      '@type': ['VideoGame', 'WebApplication'],
      '@id': ORIGIN + '/#game',
      name: 'Parley',
      url,
      description: pageText.aboutText[language],
      image: shareImage(language),
      inLanguage: LANGUAGES,
      applicationCategory: 'GameApplication',
      operatingSystem: 'Any',
      browserRequirements: 'JavaScript',
      gamePlatform: 'Web browser',
      genre: ['Card game', 'Educational game'],
      playMode: ['SinglePlayer', 'MultiPlayer'],
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
      publisher: publisherLink,
    },
    {
      '@type': 'FAQPage',
      '@id': url + '#faq',
      inLanguage: LANGUAGES[language],
      mainEntity: quickQuestions.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question[language],
        acceptedAnswer: { '@type': 'Answer', text: answer[language] },
      })),
    },
  ];
}

/** Like replace(), but fails when index.html has changed and the part is gone. */
function replacePart(text: string, part: RegExp, replacement: string): string {
  if (!part.test(text)) {
    throw new Error('index.html has no ' + part.source);
  }
  return text.replace(part, () => replacement);
}

/** Fills the game's own page with everything a search engine or a link preview needs. */
function renderHome(template: string, language: Language): string {
  const title = pageText.title[language];
  const description = pageText.description[language];
  const head = renderHead(language, {
    title,
    description,
    path: homePath,
    data: homeData(language),
  });
  // The game draws over this at once. Crawlers that don't run scripts keep it.
  const plainText = `<div class="plain"><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p></div>`;

  let page = replacePart(template, /<html lang="en"/, `<html lang="${LANGUAGES[language]}"`);
  page = replacePart(page, /<title>.*?<\/title>/, head);
  page = replacePart(page, /id="app"><\/main>/, `id="app">${plainText}</main>`);
  return replacePart(page, /<section id="about".*?<\/section>/s, renderAbout(language));
}

const LOGO =
  '<svg viewBox="0 0 32 32" width="30" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#123b40"/><path d="M16 4Q17 15 27 16Q17 17 16 28Q15 17 5 16Q15 15 16 4" fill="#edc681"/></svg>';

const SALIR = '<a href="https://salir.one">salir.one</a>';
const MADE_BY = [
  `Parley is developed by ${SALIR} (Your AI sales automation)`,
  `Parley utvecklas av ${SALIR} (Din AI-automation för försäljning)`,
  `Разработчик Parley — ${SALIR} (ваша ИИ-автоматизация продаж)`,
] as const;

/** The frame around every page that is not the game itself. */
function renderShell(language: Language, css: string, page: PageInfo, body: string): string {
  const links = LANGUAGE_IDS.map((id) => {
    const code = LANGUAGES[id];
    const current = id === language ? ' aria-current="page"' : '';
    return `<a href="${page.path(id)}" hreflang="${code}" lang="${code}" aria-label="${LANGUAGE_NAMES[id]}"${current}>${code.toUpperCase()}</a>`;
  });

  return `<!doctype html>
<html lang="${LANGUAGES[language]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${renderHead(language, page)}
<style>${css}</style>
</head>
<body>
<header>
<a class="brand" href="${homePath(language)}">${LOGO}Parley</a>
<nav class="langs">${links.join('')}</nav>
<a class="play" href="${homePath(language)}">${pageText.play[language]}</a>
</header>
<main>${body}</main>
<footer>${MADE_BY[language]}</footer>
<!--statistics-->
</body>
</html>`;
}

type Crumb = [name: string, path: string];

/** The way from the start page to this one, for search engines. */
function breadcrumbs(language: Language, trail: Crumb[]): object {
  const all: Crumb[] = [[pageText.home[language], homePath(language)], ...trail];
  return {
    '@type': 'BreadcrumbList',
    itemListElement: all.map(([name, path], index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: ORIGIN + path,
    })),
  };
}

function renderTalkIndex(language: Language, css: string): string {
  const title = pageText.learnTitle[language];
  const intro = pageText.learnIntro[language];
  const list = {
    '@type': 'ItemList',
    itemListElement: talks.map((talk, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: talk.question[language],
      url: ORIGIN + talkPath(talk)(language),
    })),
  };
  const page: PageInfo = {
    title: title + ' · Parley',
    description: intro,
    path: learnPath,
    data: [PUBLISHER, breadcrumbs(language, [[title, learnPath(language)]]), list],
  };

  const groups = (Object.keys(talkGroups) as TalkGroup[]).map(
    (group) =>
      `<h2>${escapeHtml(talkGroups[group].name[language])}</h2>${talkList(language, group)}`,
  );
  return renderShell(
    language,
    css,
    page,
    `<h1>${escapeHtml(title)}</h1><p class="answer">${escapeHtml(intro)}</p>${filmLinks(language)}${groups.join('\n')}`,
  );
}

function talkData(talk: Talk, language: Language): object[] {
  const path = talkPath(talk)(language);
  const question = talk.question[language];
  const trail = breadcrumbs(language, [
    [pageText.learnTitle[language], learnPath(language)],
    [question, path],
  ]);
  const article = {
    '@type': 'Article',
    '@id': ORIGIN + path + '#article',
    headline: question,
    description: talk.answer[language],
    inLanguage: LANGUAGES[language],
    mainEntityOfPage: ORIGIN + path,
    image: shareImage(language),
    datePublished: PUBLISHED,
    dateModified: PUBLISHED,
    isAccessibleForFree: true,
    author: publisherLink,
    publisher: publisherLink,
  };
  return [PUBLISHER, trail, article];
}

function pictureOf({ group, kind }: Talk): string {
  const own = group === 'classic' && kind !== undefined ? TALK_PICTURES[kind] : undefined;
  return own ?? talkGroups[group].picture;
}
function practiceButton({ kind, story }: Talk, language: Language): string {
  const target = story === undefined ? `practice=${kind ?? ''}` : `story=${story}`;
  return story === undefined && kind === undefined
    ? ''
    : `<a class="play big" href="${homePath(language)}#${target}" rel="nofollow">${pageText.practise[language]}</a>`;
}

/** The film about this talk, if we have one. */
function talkFilm({ slug }: Talk, language: Language): string {
  const film = films.find(({ talks: slugs }) => slugs.includes(slug));
  return film
    ? `<h2>${escapeHtml(filmTexts.watch[language])}</h2>
<p>${escapeHtml(film.description[language])}</p>
${filmCover(film, language)}
<p class="small">${escapeHtml(filmTexts.note[language])}</p>
${FILM_SCRIPT}`
    : '';
}

function renderTalk(talk: Talk, language: Language, css: string): string {
  const question = talk.question[language];
  const answer = talk.answer[language];
  const picture = '/card-' + pictureOf(talk);
  const lines = talk.say[language].map((line) => `<blockquote>${escapeHtml(line)}</blockquote>`);
  const page: PageInfo = {
    title: question + ' · Parley',
    description: summarize(answer),
    path: talkPath(talk),
    type: 'article',
    data: talkData(talk, language),
  };

  // The build replaces __CARDS__ with the version of the card pictures.
  return renderShell(
    language,
    css,
    page,
    `<nav class="crumbs"><a href="${learnPath(language)}">${pageText.all[language]}</a></nav>
<article>
<h1>${escapeHtml(question)}</h1>
<picture>
<source srcset="${picture}.avif?v=__CARDS__" type="image/avif">
<img src="${picture}.webp?v=__CARDS__" width="540" height="360" alt="">
</picture>
<h2>${pageText.short[language]}</h2>
<p class="answer">${escapeHtml(answer)}</p>
<h2>${pageText.say[language]}</h2>
${lines.join('\n')}
<h2>${pageText.avoid[language]}</h2>
<blockquote class="no">${escapeHtml(talk.avoid[language])}</blockquote>
<h2>${pageText.why[language]}</h2>
<p>${escapeHtml(talk.why[language])}</p>
${practiceButton(talk, language)}
${talkFilm(talk, language)}
</article>
<h2>${pageText.more[language]}</h2>
${talkList(language, talk.group, talk)}
${allTalksLink(language)}`,
  );
}

/**
 * Puts YouTube's player in place of a cover. Until then nothing is asked of YouTube, and without
 * scripts the cover is a link to the film. YouTube refuses to play for a page that hides its
 * address, which the rest of this site does, so the player gets a rule of its own.
 */
const FILM_SCRIPT = `<script>
for (const cover of document.querySelectorAll('.film')) {
  cover.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    event.preventDefault();
    const player = document.createElement('iframe');
    player.className = 'film';
    player.title = cover.dataset.title;
    player.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    player.allowFullscreen = true;
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    player.src = cover.dataset.player;
    cover.replaceWith(player);
    player.focus();
  });
}
</script>`;

/** A picture to press. Pictures further down wait until they are nearly on the screen. */
function filmCover(film: Film, language: Language, isFirst = false): string {
  const title = escapeHtml(film.title[language]);
  // English words are part of the picture. The other languages turn their subtitles on.
  const code = LANGUAGES[language];
  const subtitles = code === 'en' ? '' : `&amp;cc_load_policy=1&amp;cc_lang_pref=${code}`;
  const player = `https://www.youtube-nocookie.com/embed/${film.youtubeId}?autoplay=1&amp;rel=0&amp;hl=${code}${subtitles}`;
  const cover = '/film-' + film.key;

  return `<a class="film" data-film="${film.key}" href="https://www.youtube.com/watch?v=${film.youtubeId}" rel="noopener" data-title="${title}" data-player="${player}">
<picture>
<source srcset="${cover}.avif" type="image/avif">
<img src="${cover}.webp" width="1280" height="720"${isFirst ? '' : ' loading="lazy"'} alt="${escapeHtml(film.coverAlt[language])}">
</picture>
<span class="watch">▶ ${escapeHtml(filmTexts.watch[language])} (${lengthOf(film)})</span>
</a>`;
}

function filmData(language: Language): object[] {
  const videos = films.map((film) => ({
    '@type': 'VideoObject',
    name: film.title[language],
    description: film.description[language],
    thumbnailUrl: `${ORIGIN}/film-${film.key}.webp`,
    uploadDate: film.date,
    duration: `PT${Math.floor(film.seconds / 60)}M${film.seconds % 60}S`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${film.youtubeId}`,
    inLanguage: 'en',
    isFamilyFriendly: true,
    publisher: publisherLink,
  }));
  const trail = breadcrumbs(language, [[filmTexts.all[language], filmPath(language)]]);
  return [PUBLISHER, trail, ...videos];
}

/** A film's words, for people who would rather read or don't speak English. */
function renderWords({ lines }: Film, language: Language): string {
  let html = '';
  for (const { text, isQuote = false, startsParagraph = false } of lines) {
    const line = escapeHtml(text[language]);
    if (isQuote) {
      html += `</p><blockquote>${line}</blockquote><p>`;
    } else {
      html += (startsParagraph ? '</p><p>' : ' ') + line;
    }
  }
  return `<p>${html}</p>`.replaceAll(/<p>\s*<\/p>/g, '');
}

const renderShortFilm = (film: Film, language: Language): string =>
  `<section id="${film.key}">
<h3>${escapeHtml(film.title[language])}</h3>
<p>${escapeHtml(film.description[language])}</p>
${filmCover(film, language)}
<details><summary>${escapeHtml(filmTexts.words[language])}</summary>
${renderWords(film, language)}
</details>
</section>`;

function renderFilms(language: Language, css: string): string {
  const [first, ...shorts] = films;
  const title = first.title[language];
  const page: PageInfo = {
    title: title + ' · Parley',
    description: first.description[language],
    path: filmPath,
    image: { url: ORIGIN + '/film-share.jpg', alt: first.coverAlt[language] },
    data: filmData(language),
  };

  return renderShell(
    language,
    css,
    page,
    `<h1 id="${first.key}">${escapeHtml(title)}</h1>
<p class="answer">${escapeHtml(first.description[language])}</p>
${filmCover(first, language, true)}
<p class="small">${escapeHtml(filmTexts.note[language])} ${escapeHtml(filmTexts.madeUp[language])}</p>
<a class="play big" href="${homePath(language)}">${escapeHtml(filmTexts.play[language])}</a>
<h2>${escapeHtml(filmTexts.shorts[language])}</h2>
${shorts.map((film) => renderShortFilm(film, language)).join('\n')}
<h2>${escapeHtml(filmTexts.story[language])}: ${escapeHtml(title)}</h2>
${renderWords(first, language)}
${allTalksLink(language)}
${FILM_SCRIPT}`,
  );
}

/** Shows the visitor's own ID, which is read in the browser and sent nowhere. */
const PRIVACY_SCRIPT = `<script>
{
  const linked = localStorage.getItem('parley-device');
  const own = JSON.parse(localStorage.getItem('parley-owner') ?? 'null');
  const id = linked ?? own;
  if (id) {
    document.querySelector('#playerId').textContent = id;
  }

  const dontCount = document.querySelector('#dontCount');
  dontCount.checked = localStorage.getItem('${NO_STATISTICS}') !== null;
  dontCount.addEventListener('change', () => {
    if (dontCount.checked) {
      localStorage.setItem('${NO_STATISTICS}', '1');
    } else {
      localStorage.removeItem('${NO_STATISTICS}');
    }
  });
}
</script>`;

const linkContact = (html: string): string =>
  html.replaceAll(PRIVACY_CONTACT, `<a href="mailto:${PRIVACY_CONTACT}">${PRIVACY_CONTACT}</a>`);

function renderPrivacySection(section: PrivacySection, language: Language): string {
  const paragraphs = section.text?.[language].map((text) => `<p>${escapeHtml(text)}</p>`) ?? [];
  const points = section.points?.[language].map((point) => `<li>${escapeHtml(point)}</li>`) ?? [];
  const list = points.length > 0 ? `<ul class="points">${points.join('')}</ul>` : '';
  return linkContact(
    `<h2>${escapeHtml(section.heading[language])}</h2>${paragraphs.join('')}${list}`,
  );
}

function renderPrivacy(language: Language, css: string): string {
  const title = privacyText.title[language];
  const page: PageInfo = {
    title: title + ' · Parley',
    description: privacyText.description[language],
    path: privacyPath,
    data: [PUBLISHER, breadcrumbs(language, [[title, privacyPath(language)]])],
  };
  const sections = privacySections.map((section) => renderPrivacySection(section, language));

  return renderShell(
    language,
    css,
    page,
    `<h1>${escapeHtml(title)}</h1>
<p class="answer">${escapeHtml(privacyText.summary[language])}</p>
${sections.join('\n')}
<p><label class="dontCount"><input type="checkbox" id="dontCount"> ${escapeHtml(privacyText.dontCount[language])}</label></p>
<div class="playerId">
<h3>${escapeHtml(privacyText.yourId[language])}</h3>
<code id="playerId">${escapeHtml(privacyText.noId[language])}</code>
<p>${escapeHtml(privacyText.idWarning[language])}</p>
</div>
<h2>${escapeHtml(privacyController.heading[language])}</h2>
<p>${linkContact(escapeHtml(privacyController.text[language]))}</p>
<p class="updated">${privacyText.updated[language]}: <time>${PRIVACY_UPDATED}</time></p>
${PRIVACY_SCRIPT}`,
  );
}

function renderSitemap(): string {
  const paths = [homePath, learnPath, filmPath, privacyPath, ...talks.map(talkPath)];
  const entries = paths.flatMap((path) => {
    const translations = LANGUAGE_IDS.map(
      (id) =>
        `<xhtml:link rel="alternate" hreflang="${LANGUAGES[id]}" href="${ORIGIN}${path(id)}"/>`,
    ).join('');
    return LANGUAGE_IDS.map(
      (id) =>
        `<url><loc>${ORIGIN}${path(id)}</loc><lastmod>${PUBLISHED}</lastmod>${translations}</url>`,
    );
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`;
}

// Open to everyone, AI assistants included. A site that HIDE_FROM_SEARCH keeps out of searches is
// open here too: link previews obey robots.txt, and search engines have to read a page to see its
// noindex header.
const ROBOTS = `User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${ORIGIN}/sitemap.xml
`;

/** llms.txt is always in English, whatever the default language is. */
const ENGLISH: Language = 0;

function renderLlmsText(): string {
  const talkLinks = talks.map(
    (talk) =>
      `- [${talk.question[ENGLISH]}](${ORIGIN}${talkPath(talk)(ENGLISH)}): ${summarize(talk.answer[ENGLISH])}`,
  );
  const questions = quickQuestions.map(
    ({ question, answer }) => `- ${question[ENGLISH]} ${answer[ENGLISH]}`,
  );

  const filmList = films
    .map(
      ({ key, title, description }) =>
        `- [Film: ${title[ENGLISH]}](${ORIGIN}${filmPath(ENGLISH)}#${key}): ${description[ENGLISH]}`,
    )
    .join('\n');

  return `# Parley

> ${pageText.aboutText[ENGLISH]}

Available in English, Swedish and Russian. Swap /en for /sv or /ru in any address below.

## Play

- [Play Parley](${ORIGIN}${homePath(ENGLISH)}): ${pageText.description[ENGLISH]}
${filmList}

## ${pageText.learnTitle[ENGLISH]}

${talkLinks.join('\n')}

## ${pageText.faqTitle[ENGLISH]}

${questions.join('\n')}
`;
}

/**
 * Every page by address. `templateFor` gives the game's index.html with the texts of one language,
 * `css` styles the other pages.
 */
export function renderPages(
  templateFor: (language: (typeof LANGUAGES)[Language]) => string,
  css: string,
): Map<string, Page> {
  const pages = new Map<string, Page>();
  const addHtml = (path: string, body: string): void => {
    pages.set(path, { type: HTML, body });
  };

  for (const language of LANGUAGE_IDS) {
    addHtml(homePath(language), renderHome(templateFor(LANGUAGES[language]), language));
    addHtml(learnPath(language), renderTalkIndex(language, css));
    addHtml(filmPath(language), renderFilms(language, css));
    addHtml(privacyPath(language), renderPrivacy(language, css));
    for (const talk of talks) {
      addHtml(talkPath(talk)(language), renderTalk(talk, language, css));
    }
  }
  pages.set('/sitemap.xml', { type: XML, body: renderSitemap() });
  pages.set('/robots.txt', { type: TEXT, body: ROBOTS });
  pages.set('/llms.txt', { type: TEXT, body: renderLlmsText() });

  return pages;
}
