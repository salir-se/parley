// Each language has a page of its own, so its script needs only the texts of that language.
import type { Language } from '#i18n';

/** A string in the minified script: "…", '…' or `…` without anything filled in. */
const STRING = String.raw`(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|${'`'}(?:[^${'`'}\\$]|\\.|\$(?!\{))*${'`'})`;
/** What d({ en, sv, ru }) looks like after minifying. */
const TEXT = new RegExp(String.raw`\(\{en:(${STRING}),sv:(${STRING}),ru:(${STRING})\}\)`, 'g');
/** Any text at all, also one that TEXT doesn't recognise. unpack() has variables here, not texts. */
const TEXT_START = /\(\{(?:en|sv|ru):["'`]/g;

/** Leaves out the texts of the other languages, and fails if it doesn't recognise one. */
export function keepLanguage(script: string, language: Language): string {
  let kept = 0;
  const result = script.replace(TEXT, (_, en: string, sv: string, ru: string) => {
    kept += 1;
    return `({${language}:${{ en, sv, ru }[language]}})`;
  });
  const all = script.match(TEXT_START)?.length ?? 0;
  if (kept === 0 || kept !== all) {
    throw new Error(`Found ${all} texts in the script but could split only ${kept}`);
  }
  return result;
}
