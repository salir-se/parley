// The public opening of a story. It is fixed by the story, so it never reads a hand, a private
// limit or a later price.
import type { ReactElement } from 'react';

import { AGAIN, at, cap, OVERCHARGED, prices, SIDES } from '../../engine';
import type { MatchView, Side } from '../../engine';
import { BUYER } from '../../engine/codes';
import { d, useT } from '../../i18n';
import type { Text, Translate } from '../../i18n';
import { common, fullNames, levelNames, money, sideNames } from '../texts/common';
import type { BySide } from '../texts/common';
import { levelOf, situationKind, situationOf } from '../texts/situations';
import { firstStory, openLine, startingPrice, storyFacts, testResult } from '../texts/stories';
import { Portrait } from './Art';

const text = {
  stay: d({
    en: 'We’d love to keep you. It’s {{price}} for the next year.',
    sv: 'Vi vill gärna ha er kvar. Nästa år kostar det {{price}}.',
    ru: 'Мы очень хотим, чтобы вы остались. Следующий год стоит {{price}}.',
  }),
  welcomeBack: d({
    en: 'Welcome back! This year it’s {{price}}.',
    sv: 'Välkommen tillbaka! I år kostar det {{price}}.',
    ru: 'С возвращением! В этом году цена {{price}}.',
  }),
  offer: d({
    en: 'We can do this for {{price}} a year.',
    sv: 'Vi kan göra det för {{price}} om året.',
    ru: 'Наша цена — {{price}} в год.',
  }),
  startingPrice: d({ en: 'Starting price', sv: 'Startpris', ru: 'Начальная цена' }),
  rounds: d({ en: 'Rounds', sv: 'Rundor', ru: 'Раундов' }),
};
const firstOffers = [
  d({
    en: 'We can help all 120 people for {{price}} a year, weekends too.',
    sv: 'Vi kan hjälpa alla 120 för {{price}} per år, även på helgen.',
    ru: 'Поможем всем 120 сотрудникам за {{price}} в год, и по выходным тоже.',
  }),
  d({
    en: 'We can get all eight teams going for {{price}} a year.',
    sv: 'Vi kan få i gång alla åtta team för {{price}} per år.',
    ru: 'Подключим все восемь команд за {{price}} в год.',
  }),
  d({
    en: 'We can move your orders to the new system before October for {{price}} a year.',
    sv: 'Vi kan flytta era beställningar till det nya systemet före oktober för {{price}} per år.',
    ru: 'Перенесём заказы в новую систему до октября за {{price}} в год.',
  }),
];
const goals: BySide = [
  d({
    en: 'Wants to sell without losing money.',
    sv: 'Vill sälja utan att gå back.',
    ru: 'Хочет продать и не остаться в убытке.',
  }),
  d({
    en: 'Wants it to work, at a price the team can pay.',
    sv: 'Vill att det funkar till ett pris teamet har råd med.',
    ru: 'Хочет, чтобы всё работало и хватило денег.',
  }),
];

/** What the seller offers before the match starts. */
export function openingOffer(t: Translate, story: number): string {
  const price = money(t, at(prices, story));
  const kind = situationKind(story);
  if (kind === OVERCHARGED) {
    return t(text.stay, { price });
  }
  if (kind === AGAIN) {
    return t(text.welcomeBack, { price });
  }
  return firstStory(story)
    ? t(at(firstOffers, story), { price })
    : `${testResult(t, story)} ${t(text.offer, { price })}`;
}

export const levelStars = (story: number): string => '★'.repeat(levelOf(story) + 1);
export const levelName = (story: number): Text => at(levelNames, levelOf(story));

function Speaker({
  side,
  isYou,
  line,
}: {
  side: Side;
  isYou: boolean;
  line: string;
}): ReactElement {
  const { t } = useT();
  return (
    <div className="caseSpeaker">
      <Portrait side={side} />
      <div>
        <div className="caseIdentity">
          <b>{fullNames[side]}</b>
          <strong>
            {t(sideNames[side])}
            {isYou && ` · ${t(common.you)}`}
          </strong>
        </div>
        <div className="caseGoal">{t(goals[side])}</div>
        <blockquote>“{line}”</blockquote>
      </div>
    </div>
  );
}
/** The mood is for everyone. The tip helps the person playing the seller. */
function SituationNote({ story, hasTip }: { story: number; hasTip: boolean }): ReactElement {
  const { t } = useT();
  const { name, mood, tip } = situationOf(story);
  return (
    <div className="situation">
      <b>{t(name)}</b>{' '}
      <span className="level">
        {levelStars(story)} {t(levelName(story))}
      </span>
      <p>
        {t(mood)}
        {hasTip && (
          <>
            {' '}
            <em>{t(tip)}</em>
          </>
        )}
      </p>
    </div>
  );
}

interface OpeningSceneProps {
  match: Pick<MatchView, 'c' | 'limit' | 'story'>;
  /** The side of the person at the screen. Left out when nobody plays. */
  side?: Side | undefined;
}
export function OpeningScene({ match, side }: OpeningSceneProps): ReactElement {
  const { t } = useT();
  const story = match.c;
  const lines: BySide<string> = [openingOffer(t, story), openLine(t, story)];
  return (
    <section className="caseScene">
      <div className="caseFacts">
        <b>
          {t(text.startingPrice)} · {startingPrice(t, story)}
        </b>
        <b>
          {t(text.rounds)} · {cap(match)}
        </b>
      </div>
      <p>{storyFacts(t, story)}</p>
      {SIDES.map((k) => (
        <Speaker key={k} side={k} isYou={k === side} line={lines[k]} />
      ))}
      {match.story && <SituationNote story={story} hasTip={side !== BUYER} />}
    </section>
  );
}
