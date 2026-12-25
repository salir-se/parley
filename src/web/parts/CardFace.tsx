// The front of a card. The list of all cards and a live hand show exactly the same.
import type { ReactElement } from 'react';

import { cx } from '#css';
import { cardPaper, cardStack } from '#recipes';
import { intentEffect, isTrick, luckChance, otherSide, ruleOf, TRICK_COST, which } from '#engine';
import type { MatchView, Reaction, Side } from '#engine';
import { FIRST_LUCK_CARD } from '#engine/codes';
import { useT } from '#i18n';
import { clueName, effectSignal, effectWords, moments } from '@/texts/card-notes';
import { common, plus, riskNames, stackName, trustNames } from '@/texts/common';
import { cardLine, cardName } from '@/texts/dialogue';
import { CardArt } from './Art';
import { text } from './CardFace.config';
import * as styles from './CardFace.styles';
import type { Tone } from './CardFace.styles';

export const isLuckCard = (card: number): boolean => card >= FIRST_LUCK_CARD;
/** Luck cards have no stack of their own colour, so they borrow one of two. */
export const colourOf = (card: number): number => (isLuckCard(card) ? 2 + (card % 2) : which(card));

/** More trust is good and more risk is bad. */
function toneOf(change: number, moreIsBetter: boolean): Tone {
  if (change === 0) {
    return 'same';
  }
  return change > 0 === moreIsBetter ? 'better' : 'worse';
}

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
      <span>
        <b className={styles.change({ tone: 'better' })}>☀ {chance}%</b>{' '}
        {effectWords(t, side, good)}
      </span>
      <span>
        <b className={styles.change({ tone: 'worse' })}>☁ {100 - chance}%</b>{' '}
        {effectWords(t, side, bad)}
      </span>
    </>
  );
}

/** The rule line is made from the numbers in the engine, so it can never say something else. */
function CardRuleNote({
  match,
  side,
  card,
  look,
}: CardProps & { look: Look }): ReactElement | null {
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
    <div className={styles.rule({ look })}>
      <LuckOdds match={match} side={side} card={card} />
      {when && `${t(text.best)} ${t(moments[when])}. `}
      {later && (
        <b className={styles.change({ tone: 'worse' })}>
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

/** In the player's hand, or in the list of all cards. */
type Look = 'hand' | 'list';
export interface CardFaceProps extends CardProps {
  look: Look;
  reply: Reaction;
  offer: { rate: number; term: number };
}
export function CardFace({ look, match, side, card, reply, offer }: CardFaceProps): ReactElement {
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
      <CardArt
        side={side}
        card={card}
        fallback={colourOf(card)}
        className={styles.picture({ look })}
      />
      <div className={cx(cardPaper(), styles.paper)}>
        <div className={cx(cardStack(), styles.stack)}>
          {isLuckCard(card) ? t(common.luckCard) : stackName(t, side, which(card))}
        </div>
        <strong className={styles.name({ look })}>{cardName(t, side, card)}</strong>
        <div data-part="script" className={styles.words({ look })}>
          “{cardLine(t, match, side, { id: card, rate, term })}”
        </div>
        {signal && (
          <div className={styles.signal({ isTwist: Boolean(effect.twist) })}>{signal}</div>
        )}
        <CardRuleNote look={look} match={match} side={side} card={card} />
        <div data-part="impacts" className={styles.impacts}>
          {impacts.map(({ name, change, moreIsBetter }, k) => (
            <div key={k} className={styles.impact}>
              <span className={styles.impactName}>{t(name)}</span>
              <b className={styles.change({ tone: toneOf(change, moreIsBetter) })}>
                {plus(change)}
              </b>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
