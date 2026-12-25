// A small copy of the board, with a number on every part.
import { useState } from 'react';
import type { ReactElement, ReactNode } from 'react';

import { at, otherSide, SIDES } from '../../../engine';
import type { Side } from '../../../engine';
import { BUYER, SELLER } from '../../../engine/codes';
import { d, useT } from '../../../i18n';
import type { Text } from '../../../i18n';
import { PersonArt, StackArt } from '../../parts/Art';
import { Icon } from '../../parts/Icon';
import { Lamps } from '../../parts/Lights';
import {
  atLeast,
  atMost,
  common,
  fullNames,
  money,
  replyNames,
  sideNames,
  stackName,
} from '../../texts/common';
import type { BySide } from '../../texts/common';
import { openLine, storyTitle } from '../../texts/stories';

interface Stop {
  name: Text;
  text: Text;
  hint: Text;
}
/** In the order of the numbers on the board. */
const stops: readonly Stop[] = [
  {
    name: d({ en: 'The top bar', sv: 'Översta raden', ru: 'Верхняя строка' }),
    text: d({
      en: 'Parley takes you home. The story shows how it all started. Next to it is the yearly price. Round 2 / 10 means you’re in the second of ten rounds. Each player gets one turn per round.',
      sv: 'Parley tar dig hem. Berättelsen visar hur allt började. Bredvid står årspriset. Runda 2 / 10 är andra rundan av tio. Båda får ett drag per runda.',
      ru: 'Parley открывает главное меню. «История» показывает, с чего всё началось. Рядом указана цена за год. Раунд 2 / 10 — второй из десяти. В каждом раунде у обоих по ходу.',
    }),
    hint: d({
      en: 'The trophy shows top scores. Past games are saved too. The round arrow starts game setup. The letters change the language.',
      sv: 'Pokalen visar topplistan. Tidigare spel finns också sparade. Den runda pilen öppnar ett nytt spel. Bokstäverna byter språk.',
      ru: 'Кубок открывает рейтинг. Рядом — прошлые игры. Круговая стрелка открывает настройки новой партии. Буквы меняют язык.',
    }),
  },
  {
    name: d({ en: 'Who said what?', sv: 'Vem sa vad?', ru: 'Кто что сказал?' }),
    text: d({
      en: 'Find “You” by a portrait. Each player’s goal is beside their name. The middle shows who just spoke and what they said. Look underneath for the result the buyer wants.',
      sv: 'Leta efter ”Du” vid ett porträtt. Målen står vid namnen. I mitten ser du den senaste repliken. Under den ser du vilket resultat köparen vill ha.',
      ru: 'Найдите «Вы» у портрета. Рядом с именами — цели игроков. В центре — последняя реплика. Под ней — какой результат нужен покупателю.',
    }),
    hint: d({
      en: 'Our chat starts with the first offer and shows every turn. Try spotting a clue about money or time.',
      sv: 'Samtalet visar det första budet och alla drag. Leta efter en ledtråd om pengar eller tid.',
      ru: 'В «Разговоре» видны первое предложение и все ходы. Поищите намёк на цену или срок.',
    }),
  },
  {
    name: d({ en: 'Your first words', sv: 'Dina första ord', ru: 'Начало ответа' }),
    text: d({
      en: 'The seller plays the first card. After that, pick a reply before your card. Push back questions an idea. I hear you shows you listened. Play it safe lowers your risk.',
      sv: 'Säljaren spelar först. Sedan väljer du ett svar före kortet. Säg emot ifrågasätter en idé. Jag hör dig visar att du lyssnar. Ta det lugnt sänker din risk.',
      ru: 'Продавец ходит первым. Затем перед картой выбирайте ответ. «Возразить» ставит идею под сомнение. «Понимаю» показывает, что вы услышали. «Осторожно» снижает ваш риск.',
    }),
    hint: d({
      en: 'Read the words under each choice. They change with the conversation.',
      sv: 'Läs texten under varje val. Den ändras med samtalet.',
      ru: 'Прочитайте слова под каждым вариантом. Они меняются по ходу разговора.',
    }),
  },
  {
    name: d({ en: 'Five stacks', sv: 'Fem högar', ru: 'Пять стопок' }),
    text: d({
      en: 'Pick a stack on the left. Its number counts the cards you can choose. Play one and draw another from that stack. A gold dot marks the stack with your new card. A luck card works once and can go well or badly.',
      sv: 'Välj en hög till vänster. Siffran visar hur många kort du kan välja mellan. Spela ett och dra ett nytt ur samma hög. En guldprick visar högen med ditt nya kort. Ett turkort funkar en gång och kan ge tur eller otur.',
      ru: 'Выберите стопку слева. Число показывает, сколько карт на выбор. Вместо сыгранной карты вы берёте новую из той же стопки. Золотая точка отмечает стопку с новой картой. Карта удачи играется один раз и может принести удачу или неудачу.',
    }),
    hint: d({
      en: 'In order, the stacks help you ask, weigh the benefits, check proof, set a price and ask for a decision. Open All cards to see every one.',
      sv: 'I turordning kan du fråga, väga nyttan, kolla bevis, föreslå ett pris och be om beslut. Öppna Alla kort för att se dem.',
      ru: 'По порядку можно задать вопрос, оценить пользу, проверить факты, назвать цену и попросить о решении. Все они собраны в разделе «Все карты».',
    }),
  },
  {
    name: d({ en: 'The cards in your hand', sv: 'Korten på handen', ru: 'Карты в руке' }),
    text: d({
      en: 'Choose a card in the fan to bring it forward. Read the line you’ll say. The numbers below show how it changes trust and risk.',
      sv: 'Välj ett kort så kommer det fram. Läs din replik. Siffrorna under visar hur kortet ändrar förtroende och risk.',
      ru: 'Выберите карту в веере, и она выйдет вперёд. Прочитайте свою реплику. Числа под ней показывают, как изменятся доверие и риск.',
    }),
    hint: d({
      en: 'More trust is good. Less risk is good too. A green −4 next to risk means four points safer. Try other cards before you play.',
      sv: 'Mer förtroende är bra. Mindre risk är också bra. Ett grönt −4 vid risk betyder fyra steg säkrare. Prova flera kort innan du spelar.',
      ru: 'Больше доверия — хорошо. Меньше риска — тоже хорошо. Зелёное −4 у риска означает, что он снизится на четыре пункта. Сравните карты до хода.',
    }),
  },
  {
    name: common.secretLimits,
    text: d({
      en: 'Only you see these. The bold number is where you are now. Min and max show how far you can go. Alex can’t sell too cheap. Maya can’t spend too much.',
      sv: 'Bara du ser dem. Fet stil visar läget nu. Minst och max visar hur långt du kan gå. Alex får inte sälja för billigt. Maya får inte lägga för mycket.',
      ru: 'Их видите только вы. Жирным показано, что сейчас. «От» и «до» показывают, как далеко можно зайти. Алексу нельзя продать слишком дёшево, а Майе — потратить слишком много.',
    }),
    hint: d({
      en: 'Risk is what could go wrong. Trust is how much you believe the other side. Stay on the safe side of both limits. The star shows a favorite term and a bonus round. Missing the bonus doesn’t end the game.',
      sv: 'Risk är vad som kan gå fel. Förtroende visar hur mycket du litar på den andra. Håll dig inom gränserna. Stjärnan visar favoritvillkor och bonusrunda. Missar du bonusen kan du ändå vinna.',
      ru: 'Риск — что может пойти не так. Доверие — насколько вы верите другой стороне. Следите за пределами. Звезда отмечает выгодное условие и срок для бонуса. Упустив бонус, всё ещё можно выиграть.',
    }),
  },
  {
    name: common.clues,
    text: d({
      en: 'Open this to read facts you found and see any cards you uncovered. A revealed card is one possible move. The other player can still choose a different one.',
      sv: 'Här ser du fakta och kort som du har avslöjat. Ett avslöjat kort är ett möjligt drag. Motspelaren kan välja ett annat.',
      ru: 'Здесь хранятся найденные факты и раскрытые карты. Если вы увидели карту соперника, он всё ещё может сыграть другую.',
    }),
    hint: d({
      en: 'The four lights below show what a deal still needs: proof, a price that fits, trust and calm.',
      sv: 'De fyra lamporna under visar vad affären behöver: bevis, ett pris som passar, förtroende och lugn.',
      ru: 'Четыре огонька ниже показывают, чего не хватает для сделки: факты, подходящая цена, доверие и спокойствие.',
    }),
  },
  {
    name: common.playTurn,
    text: d({
      en: 'Check your reply and card. For a price card, choose the amount and terms too. Play turn sends your words and gives the other player a turn.',
      sv: 'Kolla ditt svar och kort. Välj pris och villkor för ett anbud. Spela drag skickar din replik och lämnar över turen.',
      ru: 'Проверьте ответ и карту. Для предложения выберите цену и условия. «Сыграть ход» отправит реплику и передаст ход.',
    }),
    hint: d({
      en: 'Listen uses your turn but saves a card. If they just listened, you have to say something. Walk away ends the game with zero points for both.',
      sv: 'Lyssna kostar ett drag men sparar ett kort. Om motparten nyss lyssnade måste du säga något. Avbryt stoppar spelet och båda får noll.',
      ru: '«Слушать» тратит ход, но сохраняет карту. Если собеседник только что слушал, теперь говорить вам. Выход из сделки даёт обоим ноль.',
    }),
  },
  {
    name: common.whatIf,
    text: d({
      en: 'Plan here, like a chess player. Pick what you’d say, and the tree shows how each choice could end and what the other side will probably answer.',
      sv: 'Planera här, som en schackspelare. Välj vad du skulle säga, så visar trädet hur varje val kan sluta och vad motparten troligen svarar.',
      ru: 'Планируйте здесь, как шахматист. Выберите реплику, и дерево покажет, чем может кончиться каждый вариант и что вам, скорее всего, ответят.',
    }),
    hint: d({
      en: 'It’s free, and nothing is played until you say so. The other side can still surprise you.',
      sv: 'Det är gratis och inget spelas förrän du vill. Motparten kan ändå överraska dig.',
      ru: 'Это бесплатно, и ничего не разыгрывается, пока вы не решите. Соперник всё равно может удивить.',
    }),
  },
];

const text = {
  pickNumber: d({
    en: 'Pick a number to explore',
    sv: 'Välj en siffra på bordet',
    ru: 'Нажмите на номер на столе',
  }),
  previous: d({ en: 'Previous section', sv: 'Föregående del', ru: 'Предыдущий раздел' }),
  next: d({ en: 'Next section', sv: 'Nästa del', ru: 'Дальше' }),
  goal: d({ en: 'Goal', sv: 'Mål', ru: 'Цель' }),
  risk: d({ en: 'Risk', sv: 'Risk', ru: 'Риск' }),
};
const priceLabel = d({ en: 'Price', sv: 'Pris', ru: 'Цена' });
const stackLabels: BySide = [
  d({ en: 'Probe deeper', sv: 'Fråga vidare', ru: 'Уточнить цель' }),
  d({ en: 'Share priorities', sv: 'Dela behov', ru: 'Раскрыть цель' }),
];
const buyersQuestion = d({
  en: 'What does their price include?',
  sv: 'Vad ingår i deras pris?',
  ru: 'Что входит в их цену?',
});

const EXAMPLE_STORY = 0;
const exampleGoal = d({
  en: 'quick answers on weekends',
  sv: 'snabba svar på helgen',
  ru: 'быстрые ответы по выходным',
});
const LIST_PRICE = 48_000;
const PRICE_LIMITS: BySide<number> = [0.88 * LIST_PRICE, 0.95 * LIST_PRICE];
const CARDS_LEFT = [3, 5, 4, 3, 4];

function Person({ side, isYou }: { side: Side; isYou: boolean }): ReactElement {
  const { t } = useT();
  return (
    <span className="gPerson">
      <PersonArt side={side} />
      <b>{fullNames[side]}</b>
      {t(sideNames[side])}
      {isYou && (
        <>
          {' '}
          · <em>{t(common.you)}</em>
        </>
      )}
    </span>
  );
}
function Talk({ seat }: { seat: Side }): ReactElement {
  const { t } = useT();
  return (
    <>
      <Person side={SELLER} isYou={seat === SELLER} />
      <span className="gWords">
        {fullNames[otherSide(seat)]}
        <b>“{seat === BUYER ? t(buyersQuestion) : openLine(t, EXAMPLE_STORY)}”</b>
        {t(text.goal)} · {t(exampleGoal)}
      </span>
      <Person side={BUYER} isYou={seat === BUYER} />
    </>
  );
}
function Limits({ seat }: { seat: Side }): ReactElement {
  const { t } = useT();
  const priceLimit = money(t, PRICE_LIMITS[seat]);
  return (
    <>
      <b>{t(common.secretLimits)}</b>
      <span>
        {t(priceLabel)} {seat === BUYER ? atMost(t, priceLimit) : atLeast(t, priceLimit)}
      </span>
      <span>
        {t(text.risk)} <b>42</b> · {atMost(t, 55)}
      </span>
      <span>
        {t(common.trust)} <b>51</b> · {atLeast(t, 25)}
      </span>
    </>
  );
}

interface BoardProps {
  seat: Side;
  spot: number;
  onPick: (spot: number) => void;
}
function ExampleBoard({ seat, spot, onPick }: BoardProps): ReactElement {
  const { t } = useT();
  const pin = (n: number, style: string, body: ReactNode): ReactElement => (
    <button
      data-act="lessonSpot"
      data-n={n}
      className={`gZone ${style}`}
      aria-pressed={spot === n}
      aria-label={`${n + 1} · ${t(at(stops, n).name)}`}
      onClick={() => onPick(n)}
    >
      <i>{n + 1}</i>
      {body}
    </button>
  );
  const back = (
    <span>
      <StackArt side={seat} stack={0} />
    </span>
  );
  return (
    <div className="gBoard">
      {pin(
        0,
        'gTop',
        <>
          <b>{storyTitle(t, EXAMPLE_STORY)}</b>
          <span>
            {money(t, LIST_PRICE)} · {t(common.round)} 2 / 10
          </span>
        </>,
      )}
      {/* The planner is the last stop, but its button sits next to the top bar. */}
      {pin(
        8,
        'gWhat',
        <>
          <Icon name="map" size={16} />
          {t(common.whatIf)}
        </>,
      )}
      {pin(1, 'gScene', <Talk seat={seat} />)}
      {pin(
        2,
        'gRx',
        replyNames.map((name, k) => <span key={k}>{t(name)}</span>),
      )}
      {pin(
        3,
        'gStacks',
        CARDS_LEFT.map((count, stack) => (
          <span key={stack}>
            <StackArt side={seat} stack={stack} />
            <b>{stackName(t, seat, stack)}</b>
            <small>{count}</small>
          </span>
        )),
      )}
      {pin(
        4,
        'gCards',
        <span className="gFan">
          {back}
          <span>
            <StackArt side={seat} stack={0} />
            <b>{stackName(t, seat, 0)}</b>
            {t(stackLabels[seat])}
          </span>
          {back}
        </span>,
      )}
      {pin(5, 'gLimits', <Limits seat={seat} />)}
      {pin(
        6,
        'gClues',
        <>
          {t(common.clues)} · 1/4
          <br />
          <Lamps values={[1, 0, 1, 1]} />
        </>,
      )}
      {pin(7, 'gSend', t(common.playTurn))}
    </div>
  );
}

export function TourPage({ side }: { side: Side }): ReactElement {
  const { t } = useT();
  const [seat, setSeat] = useState(side);
  const [spot, setSpot] = useState(0);
  const stop = at(stops, spot);
  const count = stops.length;
  const previous = (spot + count - 1) % count;
  const next = (spot + 1) % count;
  return (
    <>
      <div className="gTourTitle">
        <h3>{t(text.pickNumber)}</h3>
        <div>
          {SIDES.map((k) => (
            <button
              key={k}
              data-act="lessonSeat"
              data-n={k}
              aria-pressed={k === seat}
              onClick={() => setSeat(k)}
            >
              {t(sideNames[k])}
            </button>
          ))}
        </div>
      </div>
      <div className="gTour">
        <ExampleBoard seat={seat} spot={spot} onPick={setSpot} />
        <div className="gInfo" aria-live="polite">
          <small>
            {spot + 1} / {count}
          </small>
          <h4>{t(stop.name)}</h4>
          <p>{t(stop.text)}</p>
          <p>{t(stop.hint)}</p>
          <div>
            <button
              data-act="lessonSpot"
              data-n={previous}
              className="secondary"
              aria-label={t(text.previous)}
              onClick={() => setSpot(previous)}
            >
              ←
            </button>
            <button
              data-act="lessonSpot"
              data-n={next}
              className="secondary"
              onClick={() => setSpot(next)}
            >
              {t(text.next)} →
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
