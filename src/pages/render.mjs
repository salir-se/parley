// Turns content.mjs into plain HTML pages. Crawlers, link previews and people without JavaScript can read them.
import fs from 'node:fs';
import { langs, ui, talks } from './content.mjs';
// The server puts the real site address in here, so each host links to itself.
const ORIGIN = '__ORIGIN__';
const PUBLISHED = '2026-12-25';
const locales = ['en_US', 'sv_SE', 'ru_RU'];
const names = ['English', 'Svenska', 'Русский'];
// The card picture shown with each talk, by situation.
const art = {
  0: 's4-8',
  1: 's0-4',
  2: 's2-8',
  3: 'b2-5',
  4: 'b0-2',
  5: 'b0-5',
  6: 'b3-9',
  7: 's0-7',
  8: 'b4-3',
  9: 'b3-8',
  10: 'b1-9',
  11: 'b1-8',
  12: 'b3-2',
  13: 's3-0',
};
const esc = (x) =>
  x
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const json = (x) =>
  '<script type="application/ld+json">' +
  JSON.stringify(x).replaceAll('<', '\\u003c') +
  '</script>';
const learn = (l) => '/' + langs[l] + '/learn';
const talkPath = (l, x) => learn(l) + '/' + x.slug;
// Search results cut long descriptions, so stop at a full sentence.
const summary = (x) => {
  let out = '';
  for (const s of x.match(/[^.!?]+[.!?]+/g)) {
    if (out && (out + s).length > 165) {
      break;
    }
    out += s;
  }
  return out.trim();
};
function head(l, { title, description, path, type = 'website', data }) {
  const url = ORIGIN + path(l);
  const image = ORIGIN + '/share-' + langs[l] + '.jpg';
  return `<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
${langs.map((k, i) => `<link rel="alternate" hreflang="${k}" href="${ORIGIN + path(i)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${ORIGIN + path(0)}">
<meta name="robots" content="max-image-preview:large">
<meta name="theme-color" content="#0b1c21">
<meta property="og:type" content="${type}"><meta property="og:site_name" content="Parley"><meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:locale" content="${locales[l]}">${locales
    .filter((_, i) => i !== l)
    .map((x) => `<meta property="og:locale:alternate" content="${x}">`)
    .join('')}
<meta property="og:image" content="${image}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(ui.imageAlt[l])}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(description)}"><meta name="twitter:image" content="${image}">
<link rel="icon" type="image/png" sizes="192x192" href="/icon.png"><link rel="apple-touch-icon" href="/icon.png">
${json({ '@context': 'https://schema.org', '@graph': data })}`;
}
const talkList = (l, skip) =>
  '<ul class="talks">' +
  talks
    .filter((x) => x !== skip)
    .map((x) => `<li><a href="${talkPath(l, x)}">${esc(x.q[l])}</a></li>`)
    .join('') +
  '</ul>';
// Sits under the start screen of the game, for everybody to read.
const about = (
  l,
) => `<section id="about" class="wrap about" lang="${langs[l]}"><h2>${ui.about[l]}</h2><p>${esc(ui.aboutText[l])}</p>
<h2>${esc(ui.learnTitle[l])}</h2><p>${esc(ui.learnIntro[l])}</p>${talkList(l)}
<h2>${ui.faqTitle[l]}</h2>${ui.faq.map(([q, a]) => `<h3>${esc(q[l])}</h3><p>${esc(a[l])}</p>`).join('')}
<nav class="langs">${langs.map((k, i) => `<a href="/${k}" hreflang="${k}" lang="${k}">${names[i]}</a>`).join('')}</nav></section>`;
const org = {
  '@type': 'Organization',
  '@id': ORIGIN + '/#org',
  name: 'Parley',
  url: ORIGIN + '/en',
  logo: ORIGIN + '/icon.png',
};
function home(template, l) {
  const path = (i) => '/' + langs[i];
  const url = ORIGIN + path(l);
  const data = [
    org,
    {
      '@type': 'WebSite',
      '@id': ORIGIN + '/#site',
      name: 'Parley',
      url: ORIGIN + '/en',
      inLanguage: langs,
      publisher: { '@id': org['@id'] },
    },
    {
      '@type': ['VideoGame', 'WebApplication'],
      '@id': ORIGIN + '/#game',
      name: 'Parley',
      url,
      description: ui.aboutText[l],
      image: ORIGIN + '/share-' + langs[l] + '.jpg',
      inLanguage: langs,
      applicationCategory: 'GameApplication',
      operatingSystem: 'Any',
      browserRequirements: 'JavaScript',
      gamePlatform: 'Web browser',
      genre: ['Card game', 'Educational game'],
      playMode: ['SinglePlayer', 'MultiPlayer'],
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
      publisher: { '@id': org['@id'] },
    },
    {
      '@type': 'FAQPage',
      '@id': url + '#faq',
      inLanguage: langs[l],
      mainEntity: ui.faq.map(([q, a]) => ({
        '@type': 'Question',
        name: q[l],
        acceptedAnswer: { '@type': 'Answer', text: a[l] },
      })),
    },
  ];
  return (
    template
      .replace('<html lang="en"', '<html lang="' + langs[l] + '"')
      .replace(/<title>.*?<\/title>/, () =>
        head(l, { title: ui.title[l], description: ui.description[l], path, data }),
      )
      // The game draws over this at once. Crawlers that don't run scripts keep it.
      .replace(
        'id="app"></main>',
        () =>
          'id="app"><div class="plain"><h1>' +
          esc(ui.title[l]) +
          '</h1><p>' +
          esc(ui.description[l]) +
          '</p></div></main>',
      )
      .replace(/<section id="about".*?<\/section>/s, () => about(l))
  );
}
const mark =
  '<svg viewBox="0 0 32 32" width="30" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#123b40"/><path d="M16 4Q17 15 27 16Q17 17 16 28Q15 17 5 16Q15 15 16 4" fill="#edc681"/></svg>';
const css = fs.readFileSync(new URL('page.css', import.meta.url), 'utf8');
function shell(l, meta, body) {
  return `<!doctype html>
<html lang="${langs[l]}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
${head(l, meta)}
<style>${css}</style></head>
<body>
<header><a class="brand" href="/${langs[l]}">${mark}Parley</a><nav class="langs">${langs.map((k, i) => `<a href="${meta.path(i)}" hreflang="${k}" lang="${k}" aria-label="${names[i]}"${i === l ? ' aria-current="page"' : ''}>${k.toUpperCase()}</a>`).join('')}</nav><a class="play" href="/${langs[l]}">${ui.play[l]}</a></header>
<main>${body}</main>
</body></html>`;
}
const crumbs = (l, ...rest) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [[ui.home[l], '/' + langs[l]], ...rest].map(([name, path], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: ORIGIN + path,
  })),
});
function index(l) {
  const data = [
    org,
    crumbs(l, [ui.learnTitle[l], learn(l)]),
    {
      '@type': 'ItemList',
      itemListElement: talks.map((x, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: x.q[l],
        url: ORIGIN + talkPath(l, x),
      })),
    },
  ];
  return shell(
    l,
    { title: ui.learnTitle[l] + ' · Parley', description: ui.learnIntro[l], path: learn, data },
    `<h1>${esc(ui.learnTitle[l])}</h1><p class="answer">${esc(ui.learnIntro[l])}</p>${talkList(l)}`,
  );
}
function talk(x, l) {
  const path = (i) => talkPath(i, x);
  const url = ORIGIN + path(l);
  const data = [
    org,
    crumbs(l, [ui.learnTitle[l], learn(l)], [x.q[l], path(l)]),
    {
      '@type': 'Article',
      '@id': url + '#article',
      headline: x.q[l],
      description: x.a[l],
      inLanguage: langs[l],
      mainEntityOfPage: url,
      image: ORIGIN + '/share-' + langs[l] + '.jpg',
      datePublished: PUBLISHED,
      dateModified: PUBLISHED,
      isAccessibleForFree: true,
      author: { '@id': org['@id'] },
      publisher: { '@id': org['@id'] },
    },
  ];
  return shell(
    l,
    { title: x.q[l] + ' · Parley', description: summary(x.a[l]), path, type: 'article', data },
    `<nav class="crumbs"><a href="${learn(l)}">${ui.all[l]}</a></nav>
<article><h1>${esc(x.q[l])}</h1>
<picture><source srcset="/card-${art[x.kind]}.avif?v=__CARDS__" type="image/avif"><img src="/card-${art[x.kind]}.webp?v=__CARDS__" width="540" height="360" alt=""></picture>
<h2>${ui.short[l]}</h2><p class="answer">${esc(x.a[l])}</p>
<h2>${ui.say[l]}</h2>${x.say[l].map((s) => `<blockquote>${esc(s)}</blockquote>`).join('')}
<h2>${ui.avoid[l]}</h2><blockquote class="no">${esc(x.no[l])}</blockquote>
<h2>${ui.why[l]}</h2><p>${esc(x.why[l])}</p>
<a class="play big" href="/${langs[l]}#practice=${x.kind}" rel="nofollow">${ui.practise[l]}</a></article>
<h2>${ui.more[l]}</h2>${talkList(l, x)}`,
  );
}
export function renderPages(template) {
  const pages = {};
  const html = (path, text) => (pages[path] = ['text/html; charset=utf-8', text]);
  langs.forEach((k, l) => {
    html('/' + k, home(template, l));
    html('/about/' + k, about(l));
    html(learn(l), index(l));
    for (const x of talks) {
      html(talkPath(l, x), talk(x, l));
    }
  });
  const routes = [(l) => '/' + langs[l], learn, ...talks.map((x) => (l) => talkPath(l, x))];
  pages['/sitemap.xml'] = [
    'application/xml; charset=utf-8',
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
      routes
        .flatMap((path) =>
          langs.map(
            (_, l) =>
              `<url><loc>${ORIGIN + path(l)}</loc><lastmod>${PUBLISHED}</lastmod>${langs.map((k, i) => `<xhtml:link rel="alternate" hreflang="${k}" href="${ORIGIN + path(i)}"/>`).join('')}</url>`,
          ),
        )
        .join('\n') +
      '\n</urlset>\n',
  ];
  // Staging stays open here on purpose: link previews obey robots.txt, and search engines
  // can only see its noindex header if they are allowed to read the page.
  pages['/robots.txt'] = [
    'text/plain; charset=utf-8',
    'User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ' + ORIGIN + '/sitemap.xml\n',
  ];
  pages['/llms.txt'] = [
    'text/plain; charset=utf-8',
    '# Parley\n\n> ' +
      ui.aboutText[0] +
      '\n\nAvailable in English, Swedish and Russian. Swap /en for /sv or /ru in any address below.\n\n## Play\n\n- [Play Parley](' +
      ORIGIN +
      '/en): ' +
      ui.description[0] +
      '\n\n## ' +
      ui.learnTitle[0] +
      '\n\n' +
      talks.map((x) => `- [${x.q[0]}](${ORIGIN + talkPath(0, x)}): ${summary(x.a[0])}`).join('\n') +
      '\n\n## ' +
      ui.faqTitle[0] +
      '\n\n' +
      ui.faq.map(([q, a]) => '- ' + q[0] + ' ' + a[0]).join('\n') +
      '\n',
  ];
  return pages;
}
