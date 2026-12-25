import type { ReactElement } from 'react';

import { cx } from '#css';
import { cardFrame, layoutRow } from '#recipes';
import { DECK, mission, SIDES, suits } from '#engine';
import type { MatchView, Side } from '#engine';
import { BUYER, FIRST_LUCK_CARD, Kind, Reply } from '#engine/codes';
import { useT } from '#i18n';
import { openDialog } from '@/game/app';
import { DEFAULT_ROUNDS } from '@/game/modes';
import { CardFace, colourOf } from '@/parts/CardFace';
import { stackColour } from '@/parts/suit.styles';
import { face } from '@/parts/CardFace.styles';
import { common, firstNames, sideNames, stackName } from '@/texts/common';
import { Frame } from './Frame';
import { stackHints, text, LUCK_CARDS, START_RATE } from './CardsDialog.config';
import * as styles from './CardsDialog.styles';

const cardsIn = (stack: number): number[] =>
  Array.from({ length: stack === Kind.luck ? LUCK_CARDS : DECK }, (_, k) =>
    stack === Kind.luck ? FIRST_LUCK_CARD + k : 10 * stack + k,
  );

/** A fresh match about the same story. It shows no hands and no agreed terms. */
function exampleMatch(story: number): MatchView {
  const match: MatchView = mission(story, DEFAULT_ROUNDS, () => 0);
  // Without this mark, the special rule of the story does not change the numbers.
  delete match.story;
  return { ...match, rate: START_RATE, risk: [33, 42], secret: [null, null] };
}

interface CardsDialogProps {
  story: number;
  side: Side;
  stack: number;
}
/** Every card in the game, for anyone who wants to study them. */
export function CardsDialog({ story, side, stack }: CardsDialogProps): ReactElement {
  const { t } = useT();
  const match = exampleMatch(story);
  const nameOf = (k: number): string =>
    k === Kind.luck ? t(common.luckCards) : stackName(t, side, k);
  const show = (nextSide: Side, nextStack: number): void =>
    openDialog({ kind: 'cards', side: nextSide, stack: nextStack });
  // The number holds both choices: the side in the tens and the stack in the ones.
  const numberOf = (nextSide: Side, nextStack: number): number =>
    10 * (nextSide === BUYER ? 1 : 0) + nextStack;
  return (
    <Frame title={t(common.allCards)}>
      <div className={cx(layoutRow(), styles.tabs)}>
        {SIDES.map((k) => (
          <button
            key={k}
            data-act="variants"
            className={styles.tab}
            data-n={numberOf(k, stack)}
            aria-pressed={k === side}
            onClick={() => show(k, stack)}
          >
            {firstNames[k]} · {t(sideNames[k])}
          </button>
        ))}
      </div>
      <div className={cx(layoutRow(), styles.tabs)}>
        {[...suits, Kind.luck].map((k) => (
          <button
            key={k}
            data-act="variants"
            className={styles.tab}
            data-n={numberOf(side, k)}
            aria-pressed={k === stack}
            onClick={() => show(side, k)}
          >
            {nameOf(k)}
          </button>
        ))}
      </div>
      <div className={cx(layoutRow(), styles.intro)}>
        <div>
          <b className={styles.stackTitle}>{nameOf(stack)}</b> ·{' '}
          {t(stackHints[side][stack] ?? text.luckHint)}
          <br />
          <small className={styles.introNote}>{t(text.numbersChange)}</small>
        </div>
      </div>
      <div className={styles.cards}>
        {cardsIn(stack).map((card) => (
          <article
            key={card}
            data-part="card"
            className={cx(cardFrame(), stackColour(colourOf(card)), face(), styles.card)}
          >
            <CardFace
              look="list"
              match={match}
              side={side}
              card={card}
              reply={Reply.none}
              offer={match}
            />
          </article>
        ))}
      </div>
    </Frame>
  );
}
