// A small version of the planning tree, with made-up scores for the shirt deal.
import { Fragment, useState } from 'react';
import type { ReactElement } from 'react';

import { at } from '../../../engine';
import { Kind, SELLER } from '../../../engine/codes';
import { d, useT } from '../../../i18n';
import type { Text } from '../../../i18n';
import { StackArt } from '../../parts/Art';
import { Lamps, LightRules } from '../../parts/Lights';
import { gradeOf } from '../../screens/tree-layout';
import { common, stackName } from '../../texts/common';
import { PageTitle } from './DealPages';
import { mayaAsks } from './PracticePage';

const text = {
  heading: d({
    en: 'Think like a chess player',
    sv: 'Tänk som en schackspelare',
    ru: 'Думайте как шахматист',
  }),
  lead: d({
    en: 'Tap <b>What if?</b> at the top of the game, or next to your cards. You’ll see your options, Maya’s likely answers and what you could say after that. It’s free, and it doesn’t use your turn.',
    sv: 'Tryck på <b>Tänk om?</b> högst upp i spelet eller bredvid dina kort. Du ser dina val, Mayas troliga svar och vad du kan säga sen. Det är gratis och kostar inget drag.',
    ru: 'Нажмите <b>«А что, если?»</b> вверху экрана или рядом с картами. Вы увидите свои варианты, вероятные ответы Майи и что можно сказать потом. Это бесплатно и не тратит ход.',
  }),
  whatWouldYouSay: d({ en: 'What would you say?', sv: 'Vad säger du?', ru: 'Что скажете?' }),
  pickFirst: d({
    en: 'Pick a card first. Then you’ll see the scores.',
    sv: 'Välj ett kort först. Sedan ser du poängen.',
    ru: 'Сначала выберите карту. Потом появятся очки.',
  }),
  exampleNumbers: d({
    en: 'Example numbers.',
    sv: 'Exempelsiffror.',
    ru: 'Числа взяты для примера.',
  }),
};
/** In the order of the stacks. */
const choices = [
  {
    score: 86,
    verdict: d({
      en: 'Good start. Maya tells you she needs the shirts by Friday, so proof comes next.',
      sv: 'Bra start. Maya berättar att hon behöver tröjorna till fredag, så nästa steg är bevis.',
      ru: 'Хорошее начало. Майя говорит, что футболки нужны к пятнице. Дальше — факты.',
    }),
  },
  {
    score: 90,
    verdict: d({
      en: 'The best line! She sees what she’d win before you talk money.',
      sv: 'Bästa vägen! Hon ser vad hon vinner innan ni pratar pengar.',
      ru: 'Лучший путь! Она видит свою выгоду ещё до разговора о деньгах.',
    }),
  },
  {
    score: 82,
    verdict: d({
      en: 'Solid. She can check the quality, but you know less about what she needs.',
      sv: 'Stabilt. Hon kan kolla kvaliteten, men du vet mindre om vad hon behöver.',
      ru: 'Надёжно. Она проверит качество, но вы меньше знаете о том, что ей нужно.',
    }),
  },
  {
    score: 58,
    verdict: d({
      en: 'A trap! Now it’s only about money, and most talks go worse from here.',
      sv: 'En fälla! Nu handlar allt om pengar, och de flesta samtal går sämre härifrån.',
      ru: 'Ловушка! Теперь всё только о деньгах, и дальше разговор чаще идёт хуже.',
    }),
  },
  {
    score: 75,
    verdict: d({
      en: 'Too early. She’ll ask for proof and a price first.',
      sv: 'För tidigt. Hon vill ha bevis och ett pris först.',
      ru: 'Рано. Сначала ей нужны факты и цена.',
    }),
  },
];
const parts = [
  {
    name: d({ en: 'The score', sv: 'Poängen', ru: 'Очки' }),
    words: d({
      en: 'Points out of 100 you can expect that way. Green is great, red is a trap.',
      sv: 'Så många poäng av 100 du kan vänta dig den vägen. Grönt är toppen, rött är en fälla.',
      ru: 'Сколько очков из 100 можно ждать на этом пути. Зелёный — отлично, красный — ловушка.',
    }),
  },
  {
    name: d({ en: 'Maya’s cards', sv: 'Mayas kort', ru: 'Карты Майи' }),
    words: d({
      en: 'Her likely answers, with the chance of each. Tap one and get ready for it.',
      sv: 'Hennes troliga svar och hur sannolikt vart och ett är. Tryck på ett och förbered dig.',
      ru: 'Её вероятные ответы и шанс каждого. Нажмите и подготовьтесь.',
    }),
  },
  {
    name: d({ en: 'Show the best line', sv: 'Visa bästa vägen', ru: 'Показать лучший путь' }),
    words: d({
      en: 'Opens the strongest branch, five turns deep.',
      sv: 'Öppnar den starkaste grenen, fem drag framåt.',
      ru: 'Откроет самую сильную ветку на пять ходов вперёд.',
    }),
  },
  {
    name: d({ en: 'Use this card', sv: 'Ta det här kortet', ru: 'Взять эту карту' }),
    words: d({
      en: 'Takes your card back to the board. Nothing is played until you press Play turn.',
      sv: 'Tar med kortet till bordet. Inget spelas förrän du trycker på Spela drag.',
      ru: 'Вернёт карту на стол. Она не сыграна, пока вы не нажмёте «Сыграть ход».',
    }),
  },
];

interface ExampleTalk {
  style: 'good' | 'poor';
  title: Text;
  /** The four lights after each turn: proof, price, trust and calm. */
  turns: readonly { stack: number; lights: readonly number[] }[];
  end: { style: 'deal' | 'lost'; name: Text; lights: readonly number[] };
}
const talks: readonly ExampleTalk[] = [
  {
    style: 'good',
    title: d({
      en: 'Careful: answer calmly, then talk price',
      sv: 'Lugnt: svara vänligt, prata pris sen',
      ru: 'Спокойно: сначала ответить, потом о цене',
    }),
    turns: [
      { stack: Kind.benefit, lights: [0, 0, 1, 1] },
      { stack: Kind.proof, lights: [1, 0, 1, 1] },
      { stack: Kind.price, lights: [1, 1, 1, 1] },
    ],
    end: {
      style: 'deal',
      name: d({ en: 'Deal!', sv: 'Affär!', ru: 'Сделка!' }),
      lights: [1, 1, 1, 1],
    },
  },
  {
    style: 'poor',
    title: d({
      en: 'Pushy: price first, then push back',
      sv: 'Påträngande: pris först, säg emot sen',
      ru: 'Напористо: сразу цена, потом споры',
    }),
    turns: [
      { stack: Kind.price, lights: [0, 1, 1, 3] },
      { stack: Kind.price, lights: [0, 1, 1, 2] },
      { stack: Kind.sign, lights: [0, 1, 3, 2] },
    ],
    end: {
      style: 'lost',
      name: d({ en: 'No deal', sv: 'Ingen affär', ru: 'Нет сделки' }),
      lights: [0, 1, 3, 2],
    },
  },
];
function TalkLine({ talk }: { talk: ExampleTalk }): ReactElement {
  const { t } = useT();
  const { style, title, turns, end } = talk;
  return (
    <div className={`gLine ${style}`}>
      <h5>{t(title)}</h5>
      <div>
        {turns.map(({ stack, lights }, k) => (
          <Fragment key={k}>
            <div className="gBoardStep">
              <Lamps values={lights} />
              <b>{stackName(t, SELLER, stack)}</b>
              <small>{t(common.you)}</small>
            </div>
            <span className="gArrow" aria-hidden="true">
              →
            </span>
          </Fragment>
        ))}
        <div className={`gBoardStep ${end.style}`}>
          <Lamps values={end.lights} />
          <b>{t(end.name)}</b>
          <small>Maya</small>
        </div>
      </div>
    </div>
  );
}

function Verdict({ plan }: { plan: number | null }): ReactElement {
  const { t } = useT();
  if (plan === null) {
    return <>{t(text.pickFirst)}</>;
  }
  const { score, verdict } = at(choices, plan);
  return (
    <>
      <b>
        {stackName(t, SELLER, plan)} · {score}.
      </b>{' '}
      {t(verdict)} <small>{t(text.exampleNumbers)}</small>
    </>
  );
}

export function PlanPage(): ReactElement {
  const { t } = useT();
  // The first pick is the player's own guess, so the scores stay hidden until then.
  const [plan, setPlan] = useState<number | null>(null);
  const isScored = plan !== null;
  return (
    <>
      <PageTitle heading={text.heading} lead={text.lead} />
      <div className="gPlan">
        <p>
          Maya: <q>{t(mayaAsks)}</q> {t(text.whatWouldYouSay)}
        </p>
        <div className="gOptions">
          {choices.map(({ score }, stack) => (
            <button
              key={stack}
              data-act="lessonPlan"
              data-n={stack}
              className="gOption"
              aria-pressed={stack === plan}
              onClick={() => setPlan(stack)}
            >
              <StackArt side={SELLER} stack={stack} />
              <b>{stackName(t, SELLER, stack)}</b>
              <em className={`score ${isScored ? gradeOf({ v: score }) : ''}`}>
                {isScored ? score : '?'}
              </em>
            </button>
          ))}
        </div>
        <div className="gVerdict" role="status">
          <div>
            <Verdict plan={plan} />
          </div>
        </div>
      </div>
      <ol className="gParts">
        {parts.map(({ name, words }, k) => (
          <li key={k}>
            <i>{k + 1}</i>
            <div>
              <b>{t(name)}</b> {t(words)}
            </div>
          </li>
        ))}
      </ol>
      <h4 className="gLights">{t(common.fourLights)}</h4>
      <p>
        <LightRules />
      </p>
      <div className="gLines">
        {talks.map((talk) => (
          <TalkLine key={talk.style} talk={talk} />
        ))}
      </div>
    </>
  );
}
