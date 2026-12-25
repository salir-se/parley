// A small copy of the board, with a number on every part.
import { useState } from 'react';
import type { ReactElement, ReactNode } from 'react';

import { cx } from '#css';
import { buttonLook } from '#recipes';
import { at, otherSide, SIDES } from '#engine';
import type { Side } from '#engine';
import { BUYER, SELLER } from '#engine/codes';
import { useT } from '#i18n';
import { PersonArt, StackArt } from '@/parts/Art';
import { Icon } from '@/parts/Icon';
import { Lamps } from '@/parts/Lights';
import {
  atLeast,
  atMost,
  common,
  fullNames,
  money,
  replyNames,
  sideNames,
  stackName,
} from '@/texts/common';
import { openLine, storyTitle } from '@/texts/stories';
import { smallText } from './shared.styles';
import * as styles from './TourPage.styles';
import type { Area } from './TourPage.styles';
import {
  stops,
  text,
  priceLabel,
  stackLabels,
  buyersQuestion,
  EXAMPLE_STORY,
  exampleGoal,
  LIST_PRICE,
  PRICE_LIMITS,
  CARDS_LEFT,
} from './TourPage.config';

function Person({ side, isYou }: { side: Side; isYou: boolean }): ReactElement {
  const { t } = useT();
  return (
    <span className={styles.person}>
      <PersonArt side={side} className={styles.personPicture} />
      <b className={styles.personName}>{fullNames[side]}</b>
      {t(sideNames[side])}
      {isYou && (
        <>
          {' '}
          · <em className={styles.you}>{t(common.you)}</em>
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
      <span className={styles.words}>
        {fullNames[otherSide(seat)]}
        <b className={styles.line}>
          “{seat === BUYER ? t(buyersQuestion) : openLine(t, EXAMPLE_STORY)}”
        </b>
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
  const pin = (n: number, area: Area, body: ReactNode): ReactElement => (
    <button
      data-act="lessonSpot"
      data-n={n}
      className={styles.zone({ area })}
      aria-pressed={spot === n}
      aria-label={`${n + 1} · ${t(at(stops, n).name)}`}
      onClick={() => onPick(n)}
    >
      <i className={styles.zoneNumber({ isPinned: area === 'cards' })}>{n + 1}</i>
      {body}
    </button>
  );
  const back = (place: 'left' | 'right'): ReactElement => (
    <span className={styles.fanCard({ place })}>
      <StackArt side={seat} stack={0} className={styles.fanPicture} />
    </span>
  );
  return (
    <div className={styles.board}>
      {pin(
        0,
        'top',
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
        'whatIf',
        <>
          <Icon name="map" size={16} />
          {t(common.whatIf)}
        </>,
      )}
      {pin(1, 'talk', <Talk seat={seat} />)}
      {pin(
        2,
        'replies',
        replyNames.map((name, k) => (
          <span key={k} className={styles.reply}>
            {t(name)}
          </span>
        )),
      )}
      {pin(
        3,
        'stacks',
        CARDS_LEFT.map((count, stack) => (
          <span key={stack} className={styles.stack}>
            <StackArt side={seat} stack={stack} className={styles.stackPicture} />
            <b>{stackName(t, seat, stack)}</b>
            <small className={styles.stackCount}>{count}</small>
          </span>
        )),
      )}
      {pin(
        4,
        'cards',
        <span className={styles.fan}>
          {back('left')}
          <span className={styles.fanCard({ place: 'front' })}>
            <StackArt side={seat} stack={0} className={styles.fanPicture} />
            <b className={styles.fanName}>{stackName(t, seat, 0)}</b>
            {t(stackLabels[seat])}
          </span>
          {back('right')}
        </span>,
      )}
      {pin(5, 'limits', <Limits seat={seat} />)}
      {pin(
        6,
        'clues',
        <>
          {t(common.clues)} · 1/4
          <br />
          <Lamps values={[1, 0, 1, 1]} />
        </>,
      )}
      {pin(7, 'play', t(common.playTurn))}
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
      <div className={styles.titleRow}>
        <h3 className={styles.title}>{t(text.pickNumber)}</h3>
        <div className={styles.seats}>
          {SIDES.map((k) => (
            <button
              key={k}
              data-act="lessonSeat"
              data-n={k}
              className={styles.seat}
              aria-pressed={k === seat}
              onClick={() => setSeat(k)}
            >
              {t(sideNames[k])}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.tour}>
        <ExampleBoard seat={seat} spot={spot} onPick={setSpot} />
        <div data-part="info" className={styles.info} aria-live="polite">
          <small className={smallText}>
            {spot + 1} / {count}
          </small>
          <h4 className={styles.infoName}>{t(stop.name)}</h4>
          <p className={styles.infoWords}>{t(stop.text)}</p>
          <p className={styles.infoHint}>{t(stop.hint)}</p>
          <div className={styles.infoActions}>
            <button
              data-act="lessonSpot"
              data-n={previous}
              className={cx(buttonLook({ look: 'secondary' }), styles.infoButton)}
              aria-label={t(text.previous)}
              onClick={() => setSpot(previous)}
            >
              ←
            </button>
            <button
              data-act="lessonSpot"
              data-n={next}
              className={cx(buttonLook({ look: 'secondary' }), styles.infoButton)}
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
