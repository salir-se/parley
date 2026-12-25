import { LANGUAGES, pageText } from './content';
import type { Language } from './content';
import { escapeHtml, jsonLd } from './html';

/** The server puts the real site address in here, so each host links to itself. */
export const ORIGIN = '__ORIGIN__';

/** The language for visitors and crawlers that did not ask for another one. */
export const DEFAULT_LANGUAGE: Language = 0;
export const LANGUAGE_IDS: readonly Language[] = [0, 1, 2];

const LOCALES = ['en_US', 'sv_SE', 'ru_RU'] as const;

/** Where a page lives in each language. */
export type PathIn = (language: Language) => string;

export interface PageInfo {
  title: string;
  description: string;
  path: PathIn;
  type?: 'website' | 'article';
  /** Shown in link previews, 1200 × 630. Without it, the picture of the game. */
  image?: { url: string; alt: string };
  data: object[];
}

export const shareImage = (language: Language): string =>
  `${ORIGIN}/share-${LANGUAGES[language]}.jpg`;

export function renderHead(language: Language, page: PageInfo): string {
  const url = ORIGIN + page.path(language);
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  const image = page.image?.url ?? shareImage(language);
  const imageAlt = escapeHtml(page.image?.alt ?? pageText.imageAlt[language]);

  const translations = LANGUAGE_IDS.map(
    (id) => `<link rel="alternate" hreflang="${LANGUAGES[id]}" href="${ORIGIN}${page.path(id)}">`,
  );
  const otherLocales = LOCALES.filter((_, id) => id !== language).map(
    (locale) => `<meta property="og:locale:alternate" content="${locale}">`,
  );

  return `<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
${translations.join('\n')}
<link rel="alternate" hreflang="x-default" href="${ORIGIN}${page.path(DEFAULT_LANGUAGE)}">
<meta name="robots" content="max-image-preview:large">
<meta name="theme-color" content="#0b1c21">
<meta property="og:type" content="${page.type ?? 'website'}">
<meta property="og:site_name" content="Parley">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:locale" content="${LOCALES[language]}">
${otherLocales.join('\n')}
<meta property="og:image" content="${image}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${imageAlt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${image}">
<link rel="icon" type="image/png" sizes="192x192" href="/icon.png">
<link rel="apple-touch-icon" href="/icon.png">
${jsonLd(page.data)}`;
}
