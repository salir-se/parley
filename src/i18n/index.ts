// The only file that knows the translation library. Every text has English, Swedish and Russian
// side by side, and a missing language or a wrong {{variable}} is a type error.
import { kotori } from 'kotori';

export const LANGUAGES = ['en', 'sv', 'ru'] as const;
export type Language = (typeof LANGUAGES)[number];

/** `d` defines a text. Components read it with `t` from `useT()`, other code with `r`. */
export const { d, r, useT, setLanguage } = kotori({ primary: 'en', secondaries: ['sv', 'ru'] });

/** Functions that put texts together take this as their first argument, so they stay pure. */
export type Translate = typeof r;

export const noText = d({ en: '', sv: '', ru: '' });
/** Any text without variables. */
export type Text = () => Omit<ReturnType<typeof noText>, 'd'> &
  Readonly<{ d: Readonly<Record<Language, string>> }>;

/** For lists in which only some texts have a variable, so the compiler can't check each one. */
export const fill = (t: Translate, text: Text, values: Record<string, string>): string =>
  (t as (text: Text, values: Record<string, string>) => string)(text, values);

const codes = d({ en: 'en', sv: 'sv', ru: 'ru' });
export const languageOf = (t: Translate): Language =>
  LANGUAGES.find((language) => language === t(codes)) ?? 'en';

/** Story data in the engine keeps its three languages in one string: English|Swedish|Russian. */
export function unpack(packed: string): Text {
  const [en = '', sv = en, ru = en] = packed.split('|');
  return d({ en, sv, ru });
}
