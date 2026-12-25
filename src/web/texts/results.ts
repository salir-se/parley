// How a match ended, and what to remember from it.
import { askedFirst, at, canAgree, goodWalk, scoreDeal } from '../../engine';
import type { MatchView, Outcome, Side } from '../../engine';
import { BUYER, Clue, SELLER } from '../../engine/codes';
import { d } from '../../i18n';
import type { Text } from '../../i18n';
import type { BySide } from './common';

const stillTalking = d({ en: 'Still talking', sv: 'Ni pratar än', ru: 'Разговор идёт' });
const endings: Readonly<Record<Exclude<Outcome['over'], ''>, Text>> = {
  signed: d({ en: 'It’s a deal!', sv: 'Affären är klar!', ru: 'Договорились!' }),
  risk: d({
    en: 'Too risky, no deal',
    sv: 'För riskabelt, ingen affär',
    ru: 'Слишком рискованно, сделки нет',
  }),
  trust: d({
    en: 'Trust is gone, no deal',
    sv: 'Förtroendet är borta, ingen affär',
    ru: 'Доверие потеряно, сделки нет',
  }),
  time: d({
    en: 'Time’s up, no deal',
    sv: 'Tiden är ute, ingen affär',
    ru: 'Время вышло, сделки нет',
  }),
  walk: d({
    en: 'Walked away, no deal',
    sv: 'Någon gick, ingen affär',
    ru: 'Кто-то ушёл, сделки нет',
  }),
};
export const endingOf = (over: Outcome['over']): Text => (over ? endings[over] : stillTalking);

/** By the number of the surprise. */
export const surpriseTexts: readonly Text[] = [
  d({ en: 'Nothing new', sv: 'Inget nytt', ru: 'Ничего нового' }),
  d({
    en: 'Surprise! Maya’s safety team has new questions. Maya’s risk +31',
    sv: 'Oj! Mayas säkerhetsteam har nya frågor. Mayas risk +31',
    ru: 'Сюрприз! У безопасников Майи новые вопросы. Риск Майи +31',
  }),
  d({
    en: 'Surprise! Alex’s crew got another job. Alex’s risk +30',
    sv: 'Oj! Alex folk fick ett annat jobb. Alex risk +30',
    ru: 'Сюрприз! Команду Алекса забрали на другую работу. Риск Алекса +30',
  }),
  d({
    en: 'Surprise! The big boss loves this idea. Trust +8 for both',
    sv: 'Oj! Högsta chefen gillar idén. Förtroende +8 för båda',
    ru: 'Сюрприз! Большому начальнику нравится идея. Доверие +8 у обоих',
  }),
  d({
    en: 'Surprise! The deadline just moved closer. Risk +19 for both',
    sv: 'Oj! Det blev bråttom. Risk +19 för båda',
    ru: 'Сюрприз! Сроки сдвинули. Риск +19 у обоих',
  }),
  d({
    en: 'Surprise! The rival just called with a new offer. Maya’s trust −10',
    sv: 'Oj! Konkurrenten ringde nyss med ett nytt bud. Mayas förtroende −10',
    ru: 'Сюрприз! Конкурент только что позвонил с новым предложением. Доверие Майи −10',
  }),
];

const lessons = {
  gotScared: [
    d({
      en: 'It got too scary for Alex. When risk climbs, play it safe or show proof before anything else.',
      sv: 'Det blev för läskigt för Alex. När risken stiger: ta det lugnt eller visa bevis först av allt.',
      ru: 'Алексу стало слишком страшно. Когда риск растёт, сначала осторожность и факты, остальное потом.',
    }),
    d({
      en: 'It got too scary for Maya. When risk climbs, play it safe or show proof before anything else.',
      sv: 'Det blev för läskigt för Maya. När risken stiger: ta det lugnt eller visa bevis först av allt.',
      ru: 'Майе стало слишком страшно. Когда риск растёт, сначала осторожность и факты, остальное потом.',
    }),
  ],
  leftWisely: d({
    en: 'No price could work for both, and you found out before wasting time. Leave as friends, and they may call you next year.',
    sv: 'Inget pris kunde passa båda, och det kom ni på utan att slösa tid. Skiljs som vänner, så kanske telefonen ringer nästa år.',
    ru: 'Ни одна цена не подошла бы обоим, и вы поняли это вовремя. Расстались друзьями, а значит, через год вам могут позвонить.',
  }),
  leftLuckily: d({
    en: 'Right move, lucky guess! Next time, find out the other side’s price limit before you leave.',
    sv: 'Rätt drag, men en chansning! Ta reda på motpartens prisgräns innan du går nästa gång.',
    ru: 'Верно, но наугад! В следующий раз сначала узнайте предел цены другой стороны.',
  }),
  nothingFits: d({
    en: 'No price could have worked here. Find the other side’s limit early, and leave as friends when nothing fits.',
    sv: 'Inget pris hade fungerat här. Ta reda på motpartens gräns tidigt och skiljs som vänner när inget passar.',
    ru: 'Здесь не подошла бы ни одна цена. Узнавайте предел заранее и расставайтесь друзьями, если ничего не сходится.',
  }),
  outOfTime: d({
    en: 'So close! Ask to sign while there’s still a turn left to say yes.',
    sv: 'Så nära! Be om underskrift medan det finns ett drag kvar att säga ja på.',
    ru: 'Почти получилось! Просите подпись, пока остаётся ход, чтобы сказать «да».',
  }),
  someoneLeft: [
    d({
      en: 'Alex left the table. Sometimes that’s right, but try one more question first.',
      sv: 'Alex lämnade bordet. Ibland är det rätt, men prova en fråga till först.',
      ru: 'Алекс уходит из-за стола. Иногда это верно, но сначала задайте ещё один вопрос.',
    }),
    d({
      en: 'Maya left the table. Sometimes that’s right, but try one more question first.',
      sv: 'Maya lämnade bordet. Ibland är det rätt, men prova en fråga till först.',
      ru: 'Майя уходит из-за стола. Иногда это верно, но сначала задайте ещё один вопрос.',
    }),
  ],
  pushedTooSoon: [
    d({
      en: 'Maya pushed too soon and Alex said no. Next time, show some proof before you push.',
      sv: 'Maya pressade på för tidigt och Alex sa nej. Visa bevis innan du trycker på nästa gång.',
      ru: 'Алексу не понравился напор. В следующий раз сначала покажите факты, а потом настаивайте.',
    }),
    d({
      en: 'Alex pushed too soon and Maya said no. Next time, show some proof before you push.',
      sv: 'Alex pressade på för tidigt och Maya sa nej. Visa bevis innan du trycker på nästa gång.',
      ru: 'Майе не понравился напор. В следующий раз сначала покажите факты, а потом настаивайте.',
    }),
  ],
  stoppedBelieving: [
    d({
      en: 'Alex stopped believing it. A good question or “I hear you” wins trust back.',
      sv: 'Alex slutade tro på det. En bra fråga eller ”Jag hör dig” bygger upp förtroendet igen.',
      ru: 'Алекс больше не верит. Хороший вопрос или «Понимаю» возвращают доверие.',
    }),
    d({
      en: 'Maya stopped believing it. A good question or “I hear you” wins trust back.',
      sv: 'Maya slutade tro på det. En bra fråga eller ”Jag hör dig” bygger upp förtroendet igen.',
      ru: 'Майя больше не верит. Хороший вопрос или «Понимаю» возвращают доверие.',
    }),
  ],
  niceSave: d({
    en: 'Nice save! It nearly fell apart, and you calmed things down in time.',
    sv: 'Snyggt räddat! Det höll på att spricka, men ni lugnade ner det i tid.',
    ru: 'Отлично выкрутились! Всё чуть не сорвалось, но вы успели всех успокоить.',
  }),
  priceBeforeQuestion: [
    d({
      en: 'Alex talked price before asking a single question. Ask first next time. You may not need the discount.',
      sv: 'Alex pratade pris innan en enda fråga var ställd. Fråga först nästa gång. Rabatten kanske inte behövs.',
      ru: 'Алекс говорит о цене, не задав ни одного вопроса. В следующий раз сначала спросите: вдруг скидка и не нужна.',
    }),
    d({
      en: 'Maya talked price before asking a single question. Ask first next time. You may not need the discount.',
      sv: 'Maya pratade pris innan en enda fråga var ställd. Fråga först nästa gång. Rabatten kanske inte behövs.',
      ru: 'Майя говорит о цене, не задав ни одного вопроса. В следующий раз сначала спросите: вдруг скидка и не нужна.',
    }),
  ],
  unfairSplit: [
    d({
      en: 'Alex got most of the pie. Leave the other side a bigger slice and you both score more.',
      sv: 'Alex fick det mesta av kakan. Ge motparten en större bit, så får båda fler poäng.',
      ru: 'Алексу досталась почти вся выгода. Поделитесь, и очков станет больше у обоих.',
    }),
    d({
      en: 'Maya got most of the pie. Leave the other side a bigger slice and you both score more.',
      sv: 'Maya fick det mesta av kakan. Ge motparten en större bit, så får båda fler poäng.',
      ru: 'Майе досталась почти вся выгода. Поделитесь, и очков станет больше у обоих.',
    }),
  ],
  askedFirst: d({
    en: 'You asked first and talked price later. That’s how good deals happen, in real life too.',
    sv: 'Du frågade först och pratade pris sedan. Så blir det bra affärer, på riktigt också.',
    ru: 'Сначала вопрос, потом цена. Так и получаются хорошие сделки, и в жизни тоже.',
  }),
} satisfies Record<string, Text | BySide>;

const UNFAIR_SHARE = 65;

function lostTrustLesson(match: MatchView): Text {
  const loser = match.failed ?? BUYER;
  const wasPushed = match.log.some((entry) => entry.pressure);
  return (wasPushed ? lessons.pushedTooSoon : lessons.stoppedBelieving)[loser];
}

function signedLesson(match: MatchView, me: Side): Text {
  const { share } = scoreDeal(match);
  if (match.log.some((entry) => entry.before.crisis.some(Boolean))) {
    return lessons.niceSave;
  }
  if (!askedFirst(match, me)) {
    return lessons.priceBeforeQuestion[me];
  }
  const winner = share[SELLER] >= 50 ? SELLER : BUYER;
  return share[winner] >= UNFAIR_SHARE ? lessons.unfairSplit[winner] : lessons.askedFirst;
}

function pricesCouldFit(match: MatchView): boolean {
  const [seller, buyer] = match.secret;
  return !seller || !buyer || canAgree(seller.money, buyer.money);
}

/** One thing to remember from the match, taken from what actually happened. `me` is who learns. */
export function takeaway(match: MatchView, me: Side): Text {
  if (match.over === 'trust') {
    return lostTrustLesson(match);
  }
  if (match.over === 'risk') {
    return lessons.gotScared[match.failed ?? BUYER];
  }
  if (goodWalk(match)) {
    const leaver = at(match.log, match.log.length - 1).i;
    const knewTheLimit = match.secret[leaver]?.intel.includes(Clue.price);
    return knewTheLimit ? lessons.leftWisely : lessons.leftLuckily;
  }
  if (!pricesCouldFit(match)) {
    return lessons.nothingFits;
  }
  if (match.over === 'time') {
    return lessons.outOfTime;
  }
  if (match.over === 'walk') {
    return lessons.someoneLeft[at(match.log, match.log.length - 1).i];
  }
  return signedLesson(match, me);
}
