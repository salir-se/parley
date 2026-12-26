// Builds dist/: the server bundle with every page inside, and the pictures and fonts next to it.
//
// With PARLEY_ORIGIN, the address of the finished site, it builds dist/cloudflare/ instead. There
// the pages are compressed files next to the pictures, and the bundle only knows where they are.
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { basename, extname, join } from 'node:path';
import { promisify } from 'node:util';
import { brotliCompress, constants } from 'node:zlib';

import { pandacss } from '@pandacss/bun';

import type { Language } from '#i18n';
import type { SiteFile, TextFile } from '~/src/server/site-files';
import { renderPages } from '~/src/pages/render';
import { keepLanguage } from './one-language';

const ROOT = join(import.meta.dir, '..');
const WEB = join(ROOT, 'src/web');
/** Set for Cloudflare only. Elsewhere the address isn't known until the server starts. */
const ORIGIN = process.env['PARLEY_ORIGIN'] ?? '';
const OUTPUT = join(ROOT, ORIGIN ? 'dist/cloudflare' : 'dist');
const ASSETS = join(OUTPUT, 'assets');
const SERVER = join(OUTPUT, 'server');
const PACKED = join(ASSETS, 'packed');

const YEAR = 'public, max-age=31536000, immutable';
const DAY = 'public, max-age=86400';
/** How long browsers keep each kind of picture or font. */
const ASSET_CACHE = new Map([
  ['.avif', YEAR],
  ['.webp', YEAR],
  ['.woff', YEAR],
  ['.jpg', DAY],
  ['.png', DAY],
]);
const JAVASCRIPT = 'text/javascript; charset=utf-8';
const TEXT_TYPES = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.html', 'text/html; charset=utf-8'],
  ['.js', JAVASCRIPT],
  ['.txt', 'text/plain; charset=utf-8'],
]);
/** The style sheets that carry a release mark, without ".css". */
const STYLES = ['panda'];

const isAsset = (name: string): boolean => ASSET_CACHE.has(extname(name));
const hash = (data: string | Buffer, length = 8): string =>
  createHash('sha256').update(data).digest('hex').slice(0, length);

/**
 * Test suites build at the same time, so leave files alone that are already right,
 * and never show half of one.
 */
function writeSafely(path: string, data: string | Buffer): void {
  const wanted = Buffer.from(data);
  if (existsSync(path) && readFileSync(path).equals(wanted)) {
    return;
  }
  const partial = `${path}.${process.pid}`;
  writeFileSync(partial, wanted);
  renameSync(partial, path);
}

function listFiles(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true })
    .filter((item) => item.isFile())
    .map((item) => join(folder, item.name));
}

/** Copies the pictures and fonts, removes old ones, and returns a version for each. */
function copyAssets(paths: string[]): Map<string, string> {
  mkdirSync(ASSETS, { recursive: true });
  const versions = new Map<string, string>();
  for (const path of paths) {
    const data = readFileSync(path);
    versions.set(basename(path), hash(data));
    writeSafely(join(ASSETS, basename(path)), data);
  }
  for (const name of readdirSync(ASSETS)) {
    if (isAsset(name) && !versions.has(name)) {
      rmSync(join(ASSETS, name), { force: true });
    }
  }

  const rules = [...ASSET_CACHE].map(
    ([extension, cache]) => `/*${extension}\n  Cache-Control: ${cache}\n`,
  );
  // The compressed pages have addresses of their own, which nobody should find in a search.
  const packedRule = '/packed/*\n  X-Robots-Tag: noindex\n';
  const scriptRule = `/*.js\n  Cache-Control: ${YEAR}\n`;
  const everyFile = '/*\n  X-Content-Type-Options: nosniff\n';
  writeSafely(join(ASSETS, '_headers'), everyFile + packedRule + scriptRule + rules.join(''));
  return versions;
}

/**
 * Adds versions to picture addresses, so browsers can keep a file for a year
 * and still get a new one.
 */
function createVersioner(versions: Map<string, string>): (text: string) => string {
  const cardVersions = [...versions]
    .filter(([name]) => name.startsWith('card-'))
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([, version]) => version);
  const allCards = hash(cardVersions.join());

  return (text) =>
    text
      .replace(/url\((\/?)([\w-]+\.(?:avif|webp|woff))\)/g, (_, root: string, name: string) => {
        const version = versions.get(name);
        if (!version) {
          throw new Error('No such file: ' + name);
        }
        return `url(${root}${name}?v=${version})`;
      })
      .replaceAll('__CARDS__', allCards);
}

async function bundle(options: Bun.BuildConfig): Promise<Bun.BuildArtifact[]> {
  const result = await Bun.build(options);
  if (!result.success) {
    throw new AggregateError(result.logs, 'The bundle failed');
  }
  return result.outputs;
}

function readOutput(outputs: Bun.BuildArtifact[], extension: string): Promise<string> {
  const output = outputs.find(({ path }) => extname(path) === extension);
  if (!output) {
    throw new Error(`The bundle has no ${extension} file`);
  }
  return output.text();
}

/** The key says which PostHog project gets the events. It is public: every browser receives it. */
const POSTHOG = {
  token: process.env['VITE_POSTHOG_PROJECT_TOKEN'] ?? '',
  host: process.env['VITE_POSTHOG_HOST'] ?? '',
};
const ANALYTICS_FILE = 'analytics.js';
const PAGE_STATISTICS_FILE = 'page-statistics.js';

/**
 * The statistics are a file of their own, because the game must not wait for them. Returns its
 * address, or nothing for a site without a PostHog project.
 */
async function buildAnalytics(): Promise<string> {
  const path = join(ASSETS, ANALYTICS_FILE);
  if (!POSTHOG.token || !POSTHOG.host) {
    rmSync(path, { force: true });
    console.log('No PostHog project is set, so this build counts nothing. See docs/Analytics.md.');
    return '';
  }
  const outputs = await bundle({
    entrypoints: [join(WEB, 'analytics/provider.ts')],
    format: 'esm',
    target: 'browser',
    minify: true,
    define: {
      'process.env.NODE_ENV': '"production"',
      'import.meta.env.VITE_POSTHOG_PROJECT_TOKEN': JSON.stringify(POSTHOG.token),
      'import.meta.env.VITE_POSTHOG_HOST': JSON.stringify(POSTHOG.host),
    },
  });
  const script = await readOutput(outputs, '.js');
  writeSafely(path, script);
  return `/${ANALYTICS_FILE}?v=${hash(script)}`;
}

/** Counts visits to the pages around the game. Returns the tag that loads it, if there is one. */
async function buildPageStatistics(analytics: string): Promise<string> {
  const path = join(ASSETS, PAGE_STATISTICS_FILE);
  if (!analytics) {
    rmSync(path, { force: true });
    return '';
  }
  const outputs = await bundle({
    entrypoints: [join(WEB, 'analytics/page.ts')],
    format: 'iife',
    target: 'browser',
    minify: true,
    define: { 'import.meta.env.PARLEY_ANALYTICS': JSON.stringify(analytics) },
  });
  const script = await readOutput(outputs, '.js');
  writeSafely(path, script);
  return `<script src="/${PAGE_STATISTICS_FILE}?v=${hash(script)}" defer></script>`;
}

/** The whole game as one script, and the styles Panda found in it. */
async function buildGame(analytics: string): Promise<{ script: string; styles: string }> {
  const outputs = await bundle({
    entrypoints: [join(WEB, 'main.tsx')],
    format: 'iife',
    target: 'browser',
    minify: true,
    define: {
      'process.env.NODE_ENV': '"production"',
      'import.meta.env.PARLEY_ANALYTICS': JSON.stringify(analytics),
    },
    plugins: [pandacss({ cwd: ROOT })],
    // The styles name pictures and fonts by their address on the site.
    external: ['/*'],
  });
  return { script: await readOutput(outputs, '.js'), styles: await readOutput(outputs, '.css') };
}

type Texts = Map<string, TextFile>;

function readTexts(paths: string[], addVersions: (text: string) => string): Texts {
  const texts: Texts = new Map();
  for (const path of paths) {
    const type = TEXT_TYPES.get(extname(path));
    if (!type) {
      throw new Error('Unknown kind of file: ' + path);
    }
    texts.set('/' + basename(path), { type, body: addVersions(readFileSync(path, 'utf8')) });
  }
  return texts;
}

function getFile(texts: Texts, name: string): TextFile {
  const file = texts.get(name);
  if (!file) {
    throw new Error('Missing ' + name);
  }
  return file;
}

function changeText(texts: Texts, name: string, change: (body: string) => string): void {
  const file = getFile(texts, name);
  texts.set(name, { ...file, body: change(file.body) });
}

/** Marks the page, its styles and its script with one release, so the game can spot a mix. */
function stampRelease(texts: Texts): void {
  const release = 'v' + hash(JSON.stringify([...texts]), 12);
  for (const name of ['/index.html', '/app.js']) {
    changeText(texts, name, (body) => body.replaceAll('__PARLEY_BUILD__', release));
  }
  for (const name of STYLES) {
    changeText(texts, `/${name}.css`, (body) => `${body}\n:root{--${name}-build:${release}}`);
  }
}

/** Shown in the footer, so a report can name the exact build. A copy without Git has no commit. */
function buildLabel(): string {
  const { version } = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as {
    version: string;
  };
  const git = Bun.which('git');
  const commit = git
    ? Bun.spawnSync([git, 'rev-parse', '--short', 'HEAD'], { cwd: ROOT, stderr: 'ignore' })
        .stdout.toString()
        .trim()
    : '';
  return commit ? `v${version} · ${commit}` : `v${version}`;
}

/**
 * Puts styles and scripts inside the page. Fetched separately, they can come from two
 * different releases for a few minutes after a deploy.
 */
function inlineEverything(texts: Texts, language: Language): string {
  const inline = (name: string): string => {
    const { body } = getFile(texts, '/' + name);
    const own = name === 'app.js' ? keepLanguage(body, language) : body;
    return own.replaceAll('</script', '<\\/script');
  };
  const page = getFile(texts, '/index.html').body;
  return page
    .replace(
      /<link rel="stylesheet" href="([a-z]+\.css)" \/>/g,
      (_, name: string) => `<style data-from="${name}">${inline(name)}</style>`,
    )
    .replace(
      /<script src="([a-z]+\.js)"><\/script>/g,
      (_, name: string) => `<script data-from="${name}">${inline(name)}</script>`,
    );
}

const brotli = promisify(brotliCompress);
/** The slowest and best setting. Nobody waits for it here, unlike when a page is requested. */
async function pack(body: string): Promise<string> {
  const data = Buffer.from(body);
  const params = {
    [constants.BROTLI_PARAM_QUALITY]: constants.BROTLI_MAX_QUALITY,
    [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_TEXT,
    [constants.BROTLI_PARAM_SIZE_HINT]: data.length,
  };
  const name = `${hash(data, 16)}.br`;
  const path = join(PACKED, name);
  // The name says what is inside, so an existing file is always right.
  if (!existsSync(path)) {
    writeSafely(path, await brotli(data, { params }));
  }
  return name;
}
/** Stores every page and script as a compressed file, and returns where each one is. */
async function packAll(texts: Texts): Promise<Record<string, SiteFile>> {
  mkdirSync(PACKED, { recursive: true });
  const packed = await Promise.all(
    [...texts].map(async ([path, { body, ...info }]) => {
      const name = await pack(body.replaceAll('__ORIGIN__', ORIGIN));
      return [path, { ...info, packed: '/packed/' + name }] as const;
    }),
  );
  const current = new Set(packed.map(([, file]) => basename(file.packed)));
  for (const name of readdirSync(PACKED)) {
    if (!current.has(name)) {
      rmSync(join(PACKED, name), { force: true });
    }
  }
  return Object.fromEntries(packed);
}

/** Bundles the server, with the finished pages in place of the empty site-files.ts. */
async function buildServer(files: Record<string, SiteFile>): Promise<string> {
  const outputs = await bundle({
    entrypoints: [join(ROOT, 'src/server/worker.ts')],
    format: 'esm',
    target: 'browser',
    plugins: [
      {
        name: 'site-files',
        setup(build) {
          build.onLoad({ filter: /[/\\]site-files\.ts$/ }, () => ({
            contents: `export const siteFiles = ${JSON.stringify(files)};`,
            loader: 'js',
          }));
        },
      },
    ],
  });
  return readOutput(outputs, '.js');
}

const sources = [...listFiles(WEB), ...listFiles(join(WEB, 'assets'))].sort();
const addVersions = createVersioner(copyAssets(sources.filter(isAsset)));
const texts = readTexts(
  sources.filter((path) => TEXT_TYPES.has(extname(path))),
  addVersions,
);

const analytics = await buildAnalytics();
const pageStatistics = await buildPageStatistics(analytics);
const game = await buildGame(analytics);
texts.set('/app.js', { type: JAVASCRIPT, body: addVersions(game.script) });
changeText(texts, '/panda.css', () => addVersions(game.styles));
changeText(texts, '/index.html', (body) => body.replace('__BUILD_LABEL__', buildLabel()));
stampRelease(texts);

const pageCss = readFileSync(join(ROOT, 'src/pages/page.css'), 'utf8');
for (const [path, page] of renderPages((language) => inlineEverything(texts, language), pageCss)) {
  const body = addVersions(page.body.replace('<!--statistics-->', pageStatistics));
  texts.set(path, { ...page, body, tag: `W/"${hash(body)}"` });
}

mkdirSync(SERVER, { recursive: true });
const files = ORIGIN ? await packAll(texts) : Object.fromEntries(texts);
writeSafely(join(SERVER, 'index.js'), await buildServer(files));
