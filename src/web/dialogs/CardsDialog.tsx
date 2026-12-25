import type { ReactElement } from 'react';

import { DECK, mission, SIDES, suits } from '../../engine';
import type { MatchView, Side } from '../../engine';
import { BUYER, FIRST_LUCK_CARD, Kind, Reply } from '../../engine/codes';
import { d, useT } from '../../i18n';
import type { Text } from '../../i18n';
import { openDialog } from '../game/app';
import { DEFAULT_ROUNDS } from '../game/modes';
import { CardFace, colourOf } from '../parts/CardFace';
import { common, firstNames, sideNames, stackName } from '../texts/common';
import type { BySide } from '../texts/common';
import { Frame } from './Frame';

const stackHints: BySide<readonly Text[]> = [
  [
    d({
      en: 'Ask what’s really going on. You find a clue.',
      sv: 'Fråga vad det egentligen handlar om. Du får en ledtråd.',
      ru: 'Спросите, в чём дело на самом деле. Вы получите подсказку.',
    }),
    d({
      en: 'Show what they’d win. You find a clue.',
      sv: 'Visa vad de tjänar på det. Du får en ledtråd.',
      ru: 'Покажите, что они выиграют. Вы получите подсказку.',
    }),
    d({
      en: 'Show that it works. That lowers their worries.',
      sv: 'Visa att det funkar. Det minskar deras oro.',
      ru: 'Покажите, что это работает. Так им спокойнее.',
    }),
    d({
      en: 'Name a price and how they’d pay.',
      sv: 'Föreslå ett pris och hur de betalar.',
      ru: 'Назовите цену и способ оплаты.',
    }),
    d({
      en: 'Ask them to sign. They answer on their turn.',
      sv: 'Be dem skriva på. De svarar i sitt drag.',
      ru: 'Попросите подписать. Ответят следующим ходом.',
    }),
  ],
  [
    d({
      en: 'Say what you need. You find a clue and they learn what matters.',
      sv: 'Säg vad du behöver. Du får en ledtråd och de förstår vad som är viktigt.',
      ru: 'Скажите, что вам нужно. Вы получите подсказку, а вас лучше поймут.',
    }),
    d({
      en: 'Look for costs nobody mentioned. You find a clue.',
      sv: 'Leta efter kostnader som ingen nämnt. Du får en ledtråd.',
      ru: 'Поищите расходы, о которых умолчали. Вы получите подсказку.',
    }),
    d({
      en: 'Ask to see it for yourself. That lowers your worries.',
      sv: 'Be att få se själv. Det minskar din oro.',
      ru: 'Попросите показать на деле. Так спокойнее.',
    }),
    d({
      en: 'Name a price and how you’d like to pay.',
      sv: 'Föreslå ett pris och hur du vill betala.',
      ru: 'Назовите цену и способ оплаты.',
    }),
    d({
      en: 'Ask them to sign. They answer on their turn.',
      sv: 'Be dem skriva på. De svarar i sitt drag.',
      ru: 'Попросите подписать. Ответят следующим ходом.',
    }),
  ],
];
const text = {
  luckHint: d({
    en: 'You win these with clues and proof, and never know which one you’ll get. Each works once and can bring good or bad luck. Every clue you hold improves your odds by 8%.',
    sv: 'Du vinner dem med ledtrådar och bevis, och vet aldrig vilket du får. Varje kort funkar en gång och kan ge tur eller otur. Varje ledtråd du har höjer chansen med 8 %.',
    ru: 'Их дают за подсказки и факты, и заранее не узнать, какая достанется. Каждая работает один раз и приносит удачу или неудачу. Каждая ваша подсказка повышает шанс на 8%.',
  }),
  numbersChange: d({
    en: 'Your reply can change these numbers.',
    sv: 'Ditt svar kan ändra siffrorna.',
    ru: 'Ваш ответ может изменить эти числа.',
  }),
};

const LUCK_CARDS = 6;
const cardsIn = (stack: number): number[] =>
  Array.from({ length: stack === Kind.luck ? LUCK_CARDS : DECK }, (_, k) =>
    stack === Kind.luck ? FIRST_LUCK_CARD + k : 10 * stack + k,
  );

const START_RATE = 90;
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
      <div className="studyTabs flex">
        {SIDES.map((k) => (
          <button
            key={k}
            data-act="variants"
            data-n={numberOf(k, stack)}
            aria-pressed={k === side}
            onClick={() => show(k, stack)}
          >
            {firstNames[k]} · {t(sideNames[k])}
          </button>
        ))}
      </div>
      <div className="studyTabs flex">
        {[...suits, Kind.luck].map((k) => (
          <button
            key={k}
            data-act="variants"
            data-n={numberOf(side, k)}
            aria-pressed={k === stack}
            onClick={() => show(side, k)}
          >
            {nameOf(k)}
          </button>
        ))}
      </div>
      <div className="studyIntro flex">
        <div>
          <b>{nameOf(stack)}</b> · {t(stackHints[side][stack] ?? text.luckHint)}
          <br />
          <small>{t(text.numbersChange)}</small>
        </div>
      </div>
      <div className="lessons">
        {cardsIn(stack).map((card) => (
          <article
            key={card}
            className={`card actionFace suit${stack === Kind.luck ? colourOf(card) : stack}`}
          >
            <CardFace match={match} side={side} card={card} reply={Reply.none} offer={match} />
          </article>
        ))}
      </div>
    </Frame>
  );
}
