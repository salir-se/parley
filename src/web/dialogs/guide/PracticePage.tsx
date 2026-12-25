// One practice turn as Alex, scored by the real rules.
import { useState } from 'react';
import type { ReactElement } from 'react';

import { at, intentEffect, mission, which } from '../../../engine';
import type { IntentEffect, LogEntry, MatchView, Reaction } from '../../../engine';
import { BUYER, Kind, Reply, SELLER } from '../../../engine/codes';
import { d, useT } from '../../../i18n';
import type { Text } from '../../../i18n';
import { PersonArt, StackArt } from '../../parts/Art';
import { Icon } from '../../parts/Icon';
import { common, plus, replyNames, stackName, trustNames } from '../../texts/common';

export const mayaAsks = d({
  en: 'Another shop wants $7 a shirt. Can you match that?',
  sv: 'En annan butik tar 7 dollar per tröja. Kan du ge samma pris?',
  ru: 'В другом магазине просят 7 долларов за футболку. Сможете так же?',
});
const text = {
  practice: d({
    en: 'Practice as Alex · Maya says',
    sv: 'Öva som Alex · Maya säger',
    ru: 'Вы играете за Алекса · Майя говорит',
  }),
  howAnswer: d({
    en: 'How do you answer Maya?',
    sv: 'Vad svarar du Maya?',
    ru: 'Что ответите Майе?',
  }),
  whichCard: d({
    en: 'Which card do you play next?',
    sv: 'Vilket kort spelar du nu?',
    ru: 'Какую карту сыграете дальше?',
  }),
  start: d({
    en: 'Pick a reply and a card. You can try again as often as you like.',
    sv: 'Välj ett svar och ett kort. Det är en övning, så du får prova igen.',
    ru: 'Выберите ответ и карту. Это тренировка, можно пробовать снова.',
  }),
  yourRisk: d({ en: 'Your risk', sv: 'Din risk', ru: 'Ваш риск' }),
  tryAgain: d({ en: 'Try again', sv: 'Försök igen', ru: 'Ещё раз' }),
};
const replies: readonly { reply: Reaction; line: Text }[] = [
  {
    reply: Reply.pushBack,
    line: d({
      en: 'Why should I lower the price?',
      sv: 'Varför ska jag sänka priset?',
      ru: 'Почему я должен снизить цену?',
    }),
  },
  {
    reply: Reply.listen,
    line: d({
      en: 'I hear you. Every dollar counts.',
      sv: 'Jag förstår. Varje dollar räknas.',
      ru: 'Понимаю, каждый доллар на счету.',
    }),
  },
  {
    reply: Reply.playSafe,
    line: d({
      en: 'Let’s check the costs first.',
      sv: 'Vi kollar kostnaden först.',
      ru: 'Давайте сперва проверим расходы.',
    }),
  },
];
interface PracticeCard {
  id: number;
  line: Text;
  result: Text;
}
const cards: readonly PracticeCard[] = [
  {
    id: 0,
    line: d({
      en: 'What matters most besides price?',
      sv: 'Vad är viktigast förutom priset?',
      ru: 'Что важнее всего, кроме цены?',
    }),
    result: d({
      en: 'Maya needs the shirts by Friday. You found a clue! Now you can offer a date along with a price.',
      sv: 'Maya behöver tröjorna till fredag. Du hittade en ledtråd! Nu kan du erbjuda både datum och pris.',
      ru: 'Майе нужны футболки к пятнице. Вы нашли подсказку! Теперь можно предложить и цену, и дату.',
    }),
  },
  {
    id: 20,
    line: d({
      en: 'Here’s a shirt we printed last week.',
      sv: 'Här är en tröja vi tryckte förra veckan.',
      ru: 'Вот футболка, которую мы напечатали на прошлой неделе.',
    }),
    result: d({
      en: 'Maya can check the quality. Now ask when the team needs the shirts.',
      sv: 'Maya kan kolla kvaliteten. Nu har ni bevis, men du behöver fråga när laget spelar.',
      ru: 'Майя может проверить качество. Доказательство есть. Осталось узнать, когда у команды матч.',
    }),
  },
  {
    id: 40,
    line: d({
      en: 'Can we sign right now?',
      sv: 'Kan vi skriva på direkt?',
      ru: 'Подпишем прямо сейчас?',
    }),
    result: d({
      en: 'Maya hesitates. She still needs proof and a price. Try a question before asking her to sign.',
      sv: 'Maya tvekar. Hon behöver bevis och ett pris. Prova att ställa en fråga först.',
      ru: 'Майя сомневается. Ей нужны доказательства и цена. Попробуйте сначала задать вопрос.',
    }),
  },
];
const notes = {
  listened: d({
    en: 'You listened before asking. That earns extra trust.',
    sv: 'Du lyssnade innan du frågade. Det ger extra förtroende.',
    ru: 'Вы выслушали Майю, прежде чем спросить. Это повышает доверие.',
  }),
  sample: d({
    en: 'Showing a real sample makes your reply stronger.',
    sv: 'Ett riktigt prov gör ditt svar starkare.',
    ru: 'Образец делает ваш ответ убедительнее.',
  }),
  pressure: d({
    en: 'That puts pressure on Maya.',
    sv: 'Det sätter press på Maya.',
    ru: 'Майя чувствует давление.',
  }),
  compare: d({
    en: 'Try another reply and compare.',
    sv: 'Prova ett annat svar och jämför.',
    ru: 'Смените ответ и сравните.',
  }),
};

/** The buyer just named a price, and nothing else has happened. */
function practiceMatch(): MatchView {
  const match = mission(0, 10, () => 0, true);
  const outcome = { ...match, over: '' as const };
  const buyersPrice: LogEntry = {
    ...{ i: BUYER, id: 10 * Kind.price, kind: Kind.price, rx: Reply.none, event: 0 },
    ...{ before: outcome, after: outcome },
  };
  return { ...match, term: 0, seen: [false, false, false, true, false], log: [buyersPrice] };
}

/** Why the chosen reply and card work well together, or not. */
function noteOn(effect: IntentEffect, card: number): Text {
  if (effect.combo) {
    return which(card) === Kind.ask ? notes.listened : notes.sample;
  }
  return effect.pressure ? notes.pressure : notes.compare;
}
interface ResultProps {
  reply: Reaction;
  card: PracticeCard | null;
  isPlayed: boolean;
}
function PracticeResult({ reply, card, isPlayed }: ResultProps): ReactElement {
  const { t } = useT();
  if (reply === Reply.none || !card) {
    return <>{t(text.start)}</>;
  }
  const effect = intentEffect(practiceMatch(), SELLER, card.id, reply);
  return (
    <>
      <b>
        {t(trustNames[BUYER])} {plus(effect.trust)} &nbsp; · &nbsp; {t(text.yourRisk)}{' '}
        {plus(effect.mine)}
      </b>
      <br />
      {t(isPlayed ? card.result : noteOn(effect, card.id))}
    </>
  );
}

export function PracticePage(): ReactElement {
  const { t } = useT();
  const [reply, setReply] = useState<Reaction>(Reply.none);
  const [pick, setPick] = useState<number | null>(null);
  const [isPlayed, setIsPlayed] = useState(false);
  const isReady = reply !== Reply.none && pick !== null;
  const startAgain = (): void => {
    setReply(Reply.none);
    setPick(null);
    setIsPlayed(false);
  };
  return (
    <div className="gTrial">
      <div className="gPrompt">
        <PersonArt side={BUYER} />
        <div>
          <small>{t(text.practice)}</small>
          <h4>“{t(mayaAsks)}”</h4>
        </div>
      </div>
      <h5>1 · {t(text.howAnswer)}</h5>
      <div className="gThree">
        {replies.map(({ reply: option, line }, k) => (
          <button
            key={option}
            data-act="lessonReply"
            data-n={option}
            className="gReply"
            aria-pressed={option === reply}
            onClick={() => {
              setReply(option);
              setIsPlayed(false);
            }}
          >
            <b>{t(at(replyNames, k))}</b>
            {t(line)}
          </button>
        ))}
      </div>
      <h5>2 · {t(text.whichCard)}</h5>
      <div className="gThree">
        {cards.map(({ id, line }, k) => (
          <button
            key={id}
            data-act="lessonCard"
            data-n={k}
            className="gSmallCard"
            aria-pressed={k === pick}
            onClick={() => {
              setPick(k);
              setIsPlayed(false);
            }}
          >
            <StackArt side={SELLER} stack={which(id)} />
            <span>
              <b>{stackName(t, SELLER, which(id))}</b>“{t(line)}”
            </span>
          </button>
        ))}
      </div>
      <div className="gResult" role="status">
        <div>
          <PracticeResult
            reply={reply}
            card={pick === null ? null : at(cards, pick)}
            isPlayed={isPlayed}
          />
        </div>
        {isPlayed ? (
          <button data-act="lessonAgain" className="secondary" onClick={startAgain}>
            <Icon name="restart" size={16} />
            {t(text.tryAgain)}
          </button>
        ) : (
          <button
            data-act="lessonPlay"
            className="primary"
            disabled={!isReady}
            onClick={() => setIsPlayed(true)}
          >
            <Icon name="play" size={16} />
            {t(common.playTurn)}
          </button>
        )}
      </div>
    </div>
  );
}
