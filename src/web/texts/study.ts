// What a replay explains about each turn.
import { ACCEPT, cash, intentEffect, LISTEN } from '../../engine';
import type { IntentEffect, LogEntry, MatchView, Reaction } from '../../engine';
import { FIRST_LUCK_CARD, Kind, Surprises } from '../../engine/codes';
import { d } from '../../i18n';
import type { Text, Translate } from '../../i18n';
import { money } from './common';

const RISING_RISK: readonly number[] = [
  Surprises.safetyQuestions,
  Surprises.busyCrew,
  Surprises.closerDeadline,
];
const notes = {
  signed: d({
    en: 'Both sides cleared the price and risk checks. Signing now locks in the split without spending another card.',
    sv: 'Pris och risk är godkända. Underskriften låser fördelningen utan att kosta ett kort.',
    ru: 'Цена и риски устроили обе стороны. Подпись закрепляет раздел выгоды без расхода карты.',
  }),
  lastChance: d({
    en: 'A last-chance move. Compare the other replies below and check how much risk each would have left.',
    sv: 'Sista chansen. Jämför svaren nedan och se hur mycket risk som hade blivit kvar.',
    ru: 'Последний шанс. Сравните, какой риск остался бы после других ответов.',
  }),
  surprise: d({
    en: 'A surprise changed the risk after the cards resolved. Pause and plan how to handle the next turn.',
    sv: 'En händelse ändrade risken efter korten. Pausa och planera nästa drag.',
    ru: 'После карт событие изменило риск. Сделайте паузу и продумайте следующий ход.',
  }),
  pressure: d({
    en: 'The wording added pressure. Look at the other side’s trust before asking for a decision again.',
    sv: 'Formuleringen ökade pressen. Kontrollera motpartens förtroende före nästa beslut.',
    ru: 'Формулировка усилила давление. Перед новой просьбой о решении оцените доверие другой стороны.',
  }),
  price: d({
    en: 'The latest offer replaces the previous terms. Compare the price change with the change in delivery risk.',
    sv: 'Det nya budet ersätter tidigare villkor. Jämför prisändringen med leveransrisken.',
    ru: 'Новое предложение заменяет прошлые условия. Сравните изменение цены и риска внедрения.',
  }),
  closing: d({
    en: 'A closing request leaves the decision with the other party. They can accept or reopen the conversation.',
    sv: 'Motparten kan nu skriva på eller fortsätta förhandla.',
    ru: 'Ход передан другой стороне. Она может подписать договор или продолжить переговоры.',
  }),
  proof: d({
    en: 'This move puts evidence on the table. Watch how it changes the risk for each side.',
    sv: 'Underlaget är på bordet. Se hur parternas risk ändras.',
    ru: 'Появились доказательства. Сравните, как изменились риски обеих сторон.',
  }),
  listen: d({
    en: 'Listening keeps a card in hand but uses a turn.',
    sv: 'Lyssna sparar kort men kostar ett drag.',
    ru: 'Слушание экономит карту, но расходует ход.',
  }),
  luck: d({
    en: 'This single-use card lowers risk on both sides without replacing a regular card.',
    sv: 'Engångskortet sänker bådas risk utan att ersätta ett vanligt kort.',
    ru: 'Одноразовый бонус снижает оба риска, не меняя обычную руку.',
  }),
  question: d({
    en: 'This move can reveal a hidden constraint. What would you ask before changing the price?',
    sv: 'Draget kan visa en dold gräns. Vad skulle du fråga innan du ändrade priset?',
    ru: 'Этот ход может раскрыть ограничение. Что стоит узнать, прежде чем менять цену?',
  }),
};
function noteFor({ i: side, id, kind, event, pressure, before, after }: LogEntry): Text {
  if (id === ACCEPT) {
    return notes.signed;
  }
  if (before.crisis[side] && !after.crisis[side]) {
    return notes.lastChance;
  }
  if (RISING_RISK.includes(event)) {
    return notes.surprise;
  }
  if (pressure) {
    return notes.pressure;
  }
  if (id === LISTEN) {
    return notes.listen;
  }
  switch (kind) {
    case Kind.price:
      return notes.price;
    case Kind.sign:
      return notes.closing;
    case Kind.proof:
      return notes.proof;
    default:
      return id >= FIRST_LUCK_CARD ? notes.luck : notes.question;
  }
}
export const priceChange = (t: Translate, match: MatchView, { before, after }: LogEntry): string =>
  `${money(t, cash(match, before.rate))} → ${money(t, cash(match, after.rate))}`;

export function studyNote(t: Translate, match: MatchView, entry: LogEntry): string {
  const note = noteFor(entry);
  return note === notes.price ? `${t(note)} ${priceChange(t, match, entry)}` : t(note);
}

export const isTurningPoint = ({ event, pressure, kind, before, i, id }: LogEntry): boolean =>
  event > 0 || Boolean(pressure) || kind === Kind.sign || before.crisis[i] || id >= FIRST_LUCK_CARD;

/** What the card of a turn did, or would have done with another reply. */
export function effectAt(match: MatchView, turn: number, reply: Reaction): IntentEffect | null {
  const entry = match.log[turn];
  if (!entry) {
    return null;
  }
  // The match before that turn, as far as the effect of a card depends on it.
  const before = { ...match, ...entry.before, log: match.log.slice(0, turn) };
  return intentEffect(before, entry.i, entry.id, reply, entry.after.term, entry.after.rate);
}
