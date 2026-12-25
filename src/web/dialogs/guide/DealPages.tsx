// The first and the last page: a shirt deal with both limits in the open, and how it ends.
import { useState } from 'react';
import type { ReactElement } from 'react';

import { ACCEPT } from '../../../engine';
import type { Side } from '../../../engine';
import { BUYER, Kind, SELLER } from '../../../engine/codes';
import { d, useT } from '../../../i18n';
import type { Text } from '../../../i18n';
import { PersonArt, StackArt } from '../../parts/Art';
import { Icon } from '../../parts/Icon';
import { Rich } from '../../parts/Rich';
import { fullNames, money, sideNames, stackName } from '../../texts/common';
import type { BySide } from '../../texts/common';
import { cardName } from '../../texts/dialogue';

export function PageTitle({ heading, lead }: { heading: Text; lead: Text }): ReactElement {
  const { t } = useT();
  return (
    <>
      <h3>{t(heading)}</h3>
      <p className="gLead">
        <Rich>{t(lead)}</Rich>
      </p>
    </>
  );
}

const goal = {
  heading: d({
    en: 'What price works for both players?',
    sv: 'Hittar du ett pris som passar båda?',
    ru: 'Какая цена устроит обоих?',
  }),
  lead: d({
    en: 'Play as the seller or the buyer. Each card is something you can say. Take turns to find a deal you can both sign. No deal, no points for anyone.',
    sv: 'Spela som säljare eller köpare. Varje kort är något du kan säga. Turas om tills ni hittar en affär som båda vill skriva på. Utan avtal får båda noll poäng.',
    ru: 'Играйте за продавца или покупателя. Каждая карта — ваша реплика. Ходите по очереди и ищите условия, на которые согласятся оба. Без сделки у обоих ноль очков.',
  }),
  pickPrice: d({
    en: 'Pick a price for one shirt',
    sv: 'Välj priset för en tröja',
    ru: 'Выберите цену одной футболки',
  }),
  hint: d({
    en: 'Here you can see both limits. In a match you only know yours. Ask questions to uncover the other player’s clues.',
    sv: 'Här ser du bådas gränser. I spelet ser du bara dina egna. Ställ frågor för att hitta ledtrådar.',
    ru: 'Здесь видны оба предела. В игре вы знаете только свой. Задавайте вопросы, чтобы получить подсказки.',
  }),
};
const quotes: BySide = [
  d({
    en: 'I print shirts. I need at least <b>$8</b> for each one to pay for cloth and ink.',
    sv: 'Jag trycker tröjor. Jag behöver minst <b>8 dollar</b> per tröja för tyg och färg.',
    ru: 'Я печатаю рисунки на футболках. На ткань и краску нужно хотя бы <b>8 долларов</b> за штуку.',
  }),
  d({
    en: 'I need shirts for my team. We can spend up to <b>$12</b> per shirt.',
    sv: 'Mitt lag behöver tröjor. Vi har högst <b>12 dollar</b> per tröja.',
    ru: 'Я покупаю футболки для команды. У нас есть до <b>12 долларов</b> на каждую.',
  }),
];
const offers = [
  {
    price: 7,
    isFair: false,
    result: d({
      en: 'Alex would lose $1 on every shirt. Try a higher price.',
      sv: 'Alex skulle förlora en dollar per tröja. Prova ett högre pris.',
      ru: 'Алекс потеряет по доллару на каждой футболке. Попробуйте цену повыше.',
    }),
  },
  {
    price: 10,
    isFair: true,
    result: d({
      en: 'Both can say yes! Alex earns $2 per shirt and Maya keeps $2 for the team. Now check the delivery date.',
      sv: 'Båda kan säga ja! Alex tjänar 2 dollar per tröja och Maya har 2 dollar kvar per tröja. Kolla nu leveransdagen.',
      ru: 'Оба могут согласиться! Алекс заработает 2 доллара с футболки, а Майя сэкономит столько же. Теперь уточните срок доставки.',
    }),
  },
  {
    price: 13,
    isFair: false,
    result: d({
      en: 'Maya is $1 short for every shirt. Try a lower price.',
      sv: 'Maya saknar en dollar per tröja. Prova ett lägre pris.',
      ru: 'Майе не хватает доллара на каждую футболку. Попробуйте цену пониже.',
    }),
  },
];
function Shirt(): ReactElement {
  return (
    <svg
      className="gTee"
      aria-hidden="true"
      viewBox="0 0 100 96"
      fill="none"
      stroke="#f0c983"
      strokeWidth="2.5"
      strokeLinejoin="round"
    >
      <path
        fill="#165458"
        d="M37 9 23 14 4 35 21 49 29 40 29 86H71V40L79 49 96 35 77 14 63 9Q50 29 37 9Z"
      />
      <path d="M31 11Q50 39 69 11M29 79H71M10 29 26 43M90 29 74 43" />
      <path fill="#eec779" d="m50 33 4 10 11 4-11 5-4 10-4-10-11-5 11-4z" />
    </svg>
  );
}
function Player({ side }: { side: Side }): ReactElement {
  const { t } = useT();
  return (
    <div className="gPlayer">
      <PersonArt side={side} />
      <div>
        <small>{t(sideNames[side])}</small>
        <strong>{fullNames[side]}</strong>
        <p>
          <Rich>{t(quotes[side])}</Rich>
        </p>
      </div>
    </div>
  );
}
export function GoalPage(): ReactElement {
  const { t } = useT();
  const [bid, setBid] = useState<number | null>(null);
  const offer = offers.find(({ price }) => price === bid);
  const isFair = offer?.isFair ?? false;
  return (
    <>
      <PageTitle heading={goal.heading} lead={goal.lead} />
      <div className="gSides">
        <Player side={SELLER} />
        <Shirt />
        <Player side={BUYER} />
      </div>
      <div className="gPrice">
        <b>{t(goal.pickPrice)}</b>
        <div>
          {offers.map(({ price }, k) => (
            <button
              key={price}
              data-act="lessonPrice"
              data-n={k}
              aria-pressed={price === bid}
              onClick={() => setBid(price)}
            >
              {money(t, price)}
            </button>
          ))}
        </div>
      </div>
      <div role="status" className={`gTip ${isFair ? 'gGood' : ''}`}>
        <Icon name={isFair ? 'check' : 'coach'} size={20} />
        {t(offer?.result ?? goal.hint)}
      </div>
    </>
  );
}

const finish = {
  heading: d({
    en: 'Two signatures, one win',
    sv: 'Två namn, en seger',
    ru: 'Две подписи, одна победа',
  }),
  lead: d({
    en: 'Either side can give proof, offer a price or ask to sign. Here’s one way the shirt deal could end.',
    sv: 'Båda kan visa bevis, ge ett bud eller be om underskrift. Så här kan det gå med tröjorna.',
    ru: 'Обе стороны могут показать доказательства, назвать цену или попросить подпись. Вот как можно договориться о футболках.',
  }),
  limits: d({
    en: '<b>Watch the limits.</b> Too little trust ends the game at once. If your risk goes over the limit, fix it by the end of your next turn. Both sides must accept the price. Run out of rounds without signing and you both get zero.',
    sv: '<b>Håll koll på gränserna.</b> För lågt förtroende avslutar spelet direkt. Om din risk blir för hög måste du sänka den före slutet av ditt nästa drag. Båda ska godta priset. Tar rundorna slut utan avtal får båda noll.',
    ru: '<b>Следите за пределами.</b> Если доверие ниже минимума, игра сразу заканчивается. Если риск слишком высок, снизьте его до конца своего следующего хода. Цена должна подходить обоим. Не успели подписать — у обоих ноль.',
  }),
  score: d({
    en: '<b>Want a higher score?</b> Ask something before you talk price. Then find a deal that’s good for both of you and keep trust high.',
    sv: '<b>Vill du ha fler poäng?</b> Fråga något innan du pratar pris. Hitta sedan en affär som är bra för er båda och håll förtroendet högt.',
    ru: '<b>Как набрать больше очков?</b> Сначала спросите, потом говорите о цене. Найдите сделку, выгодную обоим, и берегите доверие.',
  }),
};
const steps: readonly { side: Side; stack: number; text: Text }[] = [
  {
    side: SELLER,
    stack: Kind.proof,
    text: d({
      en: 'Show a sample so Maya can check the quality.',
      sv: 'Visa ett prov så att Maya kan kolla kvaliteten.',
      ru: 'Покажите образец, чтобы Майя проверила качество.',
    }),
  },
  {
    side: SELLER,
    stack: Kind.price,
    text: d({
      en: 'Offer $10 per shirt and delivery by Friday.',
      sv: 'Erbjud 10 dollar per tröja och leverans till fredag.',
      ru: 'Предложите по 10 долларов за футболку с доставкой к пятнице.',
    }),
  },
  {
    side: SELLER,
    stack: Kind.sign,
    text: d({
      en: 'Ask if Maya is ready to sign. Leave her a turn to answer.',
      sv: 'Fråga om Maya vill skriva på. Ge henne ett drag att svara.',
      ru: 'Спросите, готова ли Майя подписать. Оставьте ей ход для ответа.',
    }),
  },
  {
    side: BUYER,
    stack: Kind.sign,
    text: d({
      en: 'Maya chooses Sign deal on her next turn. You both win!',
      sv: 'Maya väljer Skriv på i nästa drag. Båda vinner!',
      ru: 'Следующим ходом Майя подписывает договор. Вы оба победили!',
    }),
  },
];
export function FinishPage(): ReactElement {
  const { t } = useT();
  return (
    <>
      <PageTitle heading={finish.heading} lead={finish.lead} />
      <div className="gFinish">
        {steps.map(({ side, stack, text }, k) => (
          <div key={k}>
            <StackArt side={side} stack={stack} />
            <b>
              {k + 1} · {side === BUYER ? cardName(t, side, ACCEPT) : stackName(t, side, stack)}
            </b>
            <p>{t(text)}</p>
          </div>
        ))}
      </div>
      <div className="gTip">
        <Icon name="target" size={22} />
        <div>
          <Rich>{t(finish.limits)}</Rich>
        </div>
      </div>
      <p className="gHook">
        <Rich>{t(finish.score)}</Rich>
      </p>
    </>
  );
}
