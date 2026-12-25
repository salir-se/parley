// The rules and a few texts, for the functions in in-page.ts. The finished game keeps its own
// modules to itself, so the smoke test brings these along and puts them in the page.
import * as engine from '#engine';
import { LANGUAGES, r, setLanguage } from '#i18n';
import * as texts from '@/texts/common';
import type { Translate } from '#i18n';

/** Speaks the language the page shows right now. */
const inPageLanguage =
  <Rest extends unknown[]>(words: (t: Translate, ...rest: Rest) => string) =>
  (...rest: Rest): string => {
    const shown = document.documentElement.lang;
    setLanguage(LANGUAGES.find((language) => language === shown) ?? 'en');
    return words(r, ...rest);
  };

export const pageTools = {
  ...engine,
  money: inPageLanguage(texts.money),
  atMost: inPageLanguage(texts.atMost),
  atLeast: inPageLanguage(texts.atLeast),
  plus: texts.plus,
};
export type PageTools = typeof pageTools;

Object.assign(globalThis, { parley: pageTools });
