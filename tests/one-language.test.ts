// Each page carries the texts of one language, so a player downloads only what they can read.
import assert from 'node:assert/strict';
import { describe, test } from 'bun:test';

import { LANGUAGES } from '#i18n';
import { keepLanguage } from '~/scripts/one-language';
import { fetchBuilt } from './support/built-site';

const ORIGIN = 'https://localhost';
/** "Buyer", which every version of the game shows on the start screen or the board. */
const BUYER = { en: '"Buyer"', sv: '"Köpare"', ru: '"Покупатель"' };

describe.each(LANGUAGES)('the page in %s', (language) => {
  test('has its own texts and no others', async () => {
    const html = await (await fetchBuilt(`${ORIGIN}/${language}`)).text();
    for (const other of LANGUAGES) {
      const text = `({${other}:${BUYER[other]}})`;
      assert.equal(html.includes(text), other === language, text);
    }
    assert.ok(!/\(\{en:["'`]/.test(html) || language === 'en');
  });
});

describe('splitting a script', () => {
  test('keeps every kind of string whole', () => {
    const script = 'a=d({en:"Say \\"hi\\"",sv:\'Säg {{x}}\',ru:`$5, да`});';
    assert.equal(keepLanguage(script, 'en'), 'a=d({en:"Say \\"hi\\""});');
    assert.equal(keepLanguage(script, 'sv'), "a=d({sv:'Säg {{x}}'});");
    assert.equal(keepLanguage(script, 'ru'), 'a=d({ru:`$5, да`});');
  });

  test('leaves other objects alone', () => {
    const names = 'n={en:"English",sv:"Svenska",ru:"Русский"};u=d({en:J,sv:X,ru:Y});';
    const text = 'd({en:"a",sv:"b",ru:"c"});';
    assert.equal(keepLanguage(names + text, 'sv'), names + 'd({sv:"b"});');
  });

  test('stops the build when it does not understand a text', () => {
    assert.throws(() =>
      keepLanguage('d({en:"a",sv:"b",ru:"c"});d({en:`${x}`,sv:"b",ru:"c"})', 'en'),
    );
    assert.throws(() => keepLanguage('d({ru:"c",en:"a",sv:"b"})', 'en'));
    assert.throws(() => keepLanguage('nothing here', 'en'));
  });
});
