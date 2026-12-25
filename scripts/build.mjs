import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { renderPages } from '../src/pages/render.mjs';
// Pictures and fonts are plain files next to the game code, which keeps the code small and quick to start.
// Addresses inside the game carry a version, so browsers can keep a file for a year and still get a new one.
const files = {};
const hash = (x) => createHash('sha256').update(x).digest('hex').slice(0, 8);
// Test suites build at the same time, so leave files alone that are already right and never show half of one.
function put(to, data) {
  if (fs.existsSync(to) && fs.readFileSync(to).equals(data)) {
    return;
  }
  fs.writeFileSync(to + '.' + process.pid, data);
  fs.renameSync(to + '.' + process.pid, to);
}
const static_ = /\.(avif|webp|woff|jpg|png)$/;
const year = 'public, max-age=31536000, immutable';
const day = 'public, max-age=86400';
fs.mkdirSync('dist/assets', { recursive: true });
fs.writeFileSync(
  'dist/assets/_headers',
  '/*\n  X-Content-Type-Options: nosniff\n' +
    [
      ['avif', year],
      ['webp', year],
      ['woff', year],
      ['jpg', day],
      ['png', day],
    ]
      .map(([ext, keep]) => '/*.' + ext + '\n  Cache-Control: ' + keep + '\n')
      .join(''),
);
const sources = {};
for (const dir of ['src/web/', 'src/web/assets/']) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    if (item.isFile()) {
      sources[item.name] = dir + item.name;
    }
  }
}
const names = Object.keys(sources).sort();
const version = {};
for (const name of names.filter((n) => static_.test(n))) {
  const from = sources[name];
  const to = 'dist/assets/' + name;
  const data = fs.readFileSync(from);
  version[name] = hash(data);
  put(to, data);
}
for (const name of fs.readdirSync('dist/assets')) {
  if (static_.test(name) && !version[name]) {
    fs.rmSync('dist/assets/' + name, { force: true });
  }
}
const cards = hash(
  names
    .filter((n) => /^card-/.test(n))
    .map((n) => version[n])
    .join(),
);
const versioned = (text) =>
  text
    .replace(/url\((\/?)([\w-]+\.(?:avif|webp|woff))\)/g, (_, root, name) => {
      if (!version[name]) {
        throw Error('No such file: ' + name);
      }
      return 'url(' + root + name + '?v=' + version[name] + ')';
    })
    .replaceAll('__CARDS__', cards);
for (const name of names.filter((n) => !static_.test(n))) {
  const mime = { css: 'text/css', html: 'text/html', js: 'text/javascript', txt: 'text/plain' }[
    name.split('.').pop()
  ];
  files['/' + name] = [mime + '; charset=utf-8', versioned(fs.readFileSync(sources[name], 'utf8'))];
}
// The rules are TypeScript modules. The browser and the server run the same compiled copy.
const compiled = await Bun.build({
  entrypoints: ['src/engine/browser-globals.ts'],
  format: 'iife',
  target: 'browser',
});
if (!compiled.success) {
  throw new AggregateError(compiled.logs, 'The rules did not compile');
}
// The plain scripts around it leave out semicolons, so start with one.
export const engineScript = ';' + (await compiled.outputs[0].text());
files['/engine.js'] = ['text/javascript; charset=utf-8', engineScript];
// Keep all entrypoints on the same release, even in caches that drop query parameters.
const revision =
  'v' + createHash('sha256').update(JSON.stringify(files)).digest('hex').slice(0, 12);
for (const name of ['/index.html', '/ui.js']) {
  files[name][1] = files[name][1].replaceAll('__PARLEY_BUILD__', revision);
}
for (const name of ['style', 'mandate', 'guide']) {
  files['/' + name + '.css'][1] += '\n:root{--' + name + '-build:' + revision + '}';
}
// Put styles and scripts inside the page. Fetched separately, they can come from two different
// releases for a few minutes after a deploy. The single files stay available for older pages.
const inline = (name) => files['/' + name][1].replaceAll('</script', '<\\/script');
files['/index.html'][1] = files['/index.html'][1]
  .replace(
    /<link rel="stylesheet" href="([a-z]+\.css)" \/>/g,
    (_, name) => '<style data-from="' + name + '">' + inline(name) + '</style>',
  )
  .replace(
    /<script src="([a-z]+\.js)"><\/script>/g,
    (_, name) => '<script data-from="' + name + '">' + inline(name) + '</script>',
  );
// Search pages, one start page per language, robots.txt, sitemap.xml and llms.txt.
const pages = renderPages(files['/index.html'][1]);
for (const [path, [mime, text]] of Object.entries(pages)) {
  const body = versioned(text);
  files[path] = [mime, body, 'W/"' + hash(body) + '"'];
}
files['/index.html'] = files['/en'];
fs.mkdirSync('dist/server', { recursive: true });
// Write then rename, so suites running in parallel never load a partial bundle.
const partial = 'dist/server/index.js.' + process.pid;
fs.writeFileSync(
  partial,
  engineScript +
    '\n' +
    fs.readFileSync('src/server/archive.js', 'utf8') +
    '\n' +
    fs.readFileSync('src/server/results.js', 'utf8') +
    '\n' +
    fs.readFileSync('src/server/ai.js', 'utf8') +
    '\n' +
    fs.readFileSync('src/server/server.js', 'utf8') +
    '\nconst files=' +
    JSON.stringify(files) +
    ';\nexport default {fetch:handle};',
);
fs.renameSync(partial, 'dist/server/index.js');
