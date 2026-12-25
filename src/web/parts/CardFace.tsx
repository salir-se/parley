// The front of a card. The list of all cards and a live hand show exactly the same.
import type { ReactElement } from 'react';

import {
  intentEffect,
  isTrick,
  luckChance,
  otherSide,
  ruleOf,
  TRICK_COST,
  which,
} from '../../engine';
import type { MatchView, Reaction, Side } from '../../engine';
import { FIRST_LUCK_CARD } from '../../engine/codes';
import { d, useT } from '../../i18n';
import { clueName, effectSignal, effectWords, moments } from '../texts/card-notes';
import { common, plus, riskNames, stackName, trustNames } from '../texts/common';
import { cardLine, cardName } from '../texts/dialogue';
import { CardArt } from './Art';

export const isLuckCard = (card: number): boolean => card >= FIRST_LUCK_CARD;
/** Luck cards have no stack of their own colour, so they borrow one of two. */
export const colourOf = (card: number): number => (isLuckCard(card) ? 2 + (card % 2) : which(card));

/** More trust is good and more risk is bad. */
function toneOf(change: number, moreIsBetter: boolean): string {
  if (change === 0) {
    return '';
  }
  return change > 0 === moreIsBetter ? 'improve' : 'worsen';
}

const text = {
  best: d({ en: 'Best', sv: 'Bäst', ru: 'Лучше всего' }),
  nextTurn: d({ en: 'Next turn', sv: 'Nästa drag', ru: 'Следующий ход' }),
  trick: d({
    en: 'A trick: −{{TRICK_COST}} points if you sign.',
    sv: 'Ett trick: −{{TRICK_COST}} poäng om ni skriver på.',
    ru: 'Уловка: −{{TRICK_COST}} очков при подписании.',
  }),
  weak: d({
    en: 'Doesn’t count as proof.',
    sv: 'Räknas inte som bevis.',
    ru: 'Не считается фактом.',
  }),
  give: d({
    en: 'They learn something about you.',
    sv: 'Motparten får veta något om dig.',
    ru: 'О вас тоже кое-что узнают.',
  }),
  peek: d({
    en: 'Shows you one of their cards.',
    sv: 'Visar ett av motpartens kort.',
    ru: 'Покажет одну из чужих карт.',
  }),
  looksFor: d({ en: 'Looks for', sv: 'Letar efter', ru: 'Ищет' }),
  anyTime: d({
    en: 'Works at any time.',
    sv: 'Funkar när som helst.',
    ru: 'Работает в любой момент.',
  }),
};

interface CardProps {
  match: MatchView;
  side: Side;
  card: number;
}
function LuckOdds({ match, side, card }: CardProps): ReactElement | null {
  const { t } = useT();
  const luck = ruleOf(side, card)?.luck;
  if (!luck) {
    return null;
  }
  const [, good, bad] = luck;
  const chance = luckChance(match, side, card) ?? 0;
  return (
    <>
      <span className="odds">
        <b className="improve">☀ {chance}%</b> {effectWords(t, side, good)}
      </span>
      <span className="odds">
        <b className="worsen">☁ {100 - chance}%</b> {effectWords(t, side, bad)}
      </span>
    </>
  );
}

/** The rule line is made from the numbers in the engine, so it can never say something else. */
function CardRuleNote({ match, side, card }: CardProps): ReactElement | null {
  const { t } = useT();
  const rule = ruleOf(side, card);
  if (!match.cards || !rule) {
    return null;
  }
  const { luck, when, later, weak, give, peek, clue } = rule;
  const isHidden = isTrick(side, card);
  const isPlain =
    clue === undefined && ![luck, when, later, isHidden, weak, give, peek].some(Boolean);
  return (
    <div className="cardRule">
      <LuckOdds match={match} side={side} card={card} />
      {when && `${t(text.best)} ${t(moments[when])}. `}
      {later && (
        <b className="worsen">
          {t(text.nextTurn)}: {effectWords(t, side, later)}.
        </b>
      )}
      {later && ' '}
      {isHidden && `${t(text.trick, { TRICK_COST })} `}
      {weak && `${t(text.weak)} `}
      {give && `${t(text.give)} `}
      {peek && `${t(text.peek)} `}
      {clue !== undefined && `${t(text.looksFor)}: ${clueName(t, side, clue)}.`}
      {isPlain && t(text.anyTime)}
    </div>
  );
}

export interface CardFaceProps extends CardProps {
  reply: Reaction;
  offer: { rate: number; term: number };
}
export function CardFace({ match, side, card, reply, offer }: CardFaceProps): ReactElement {
  const { t } = useT();
  const { rate, term } = offer;
  const effect = intentEffect(match, side, card, reply, term, rate);
  const signal = effectSignal(t, effect, match.c);
  const other = otherSide(side);
  const impacts = [
    { name: trustNames[other], change: effect.trust, moreIsBetter: true },
    { name: riskNames[side], change: effect.mine, moreIsBetter: false },
    { name: riskNames[other], change: effect.other, moreIsBetter: false },
  ];
  return (
    <>
      <CardArt side={side} card={card} fallback={colourOf(card)} />
      <div className="paper">
        <div className="suit">
          {isLuckCard(card) ? t(common.luckCard) : stackName(t, side, which(card))}
        </div>
        <strong>{cardName(t, side, card)}</strong>
        <div className="script">“{cardLine(t, match, side, { id: card, rate, term })}”</div>
        {signal && <div className={`signal ${effect.twist ? 'twist' : ''}`}>{signal}</div>}
        <CardRuleNote match={match} side={side} card={card} />
        <div className="impacts">
          {impacts.map(({ name, change, moreIsBetter }, k) => (
            <div key={k}>
              <span>{t(name)}</span>
              <b className={toneOf(change, moreIsBetter)}>{plus(change)}</b>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
