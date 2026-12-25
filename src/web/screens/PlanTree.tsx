import { useEffect, useRef, useState } from 'react';
import type { ReactElement, RefObject } from 'react';

import { cx } from '#css';
import { scoreBadge } from '#recipes';
import { at, LISTEN, planPiles, SIGN, visible, WALK_AWAY } from '#engine';
import type { MatchView, PlanNode, Side } from '#engine';
import { BUYER, Kind, SELLER } from '#engine/codes';
import { useT } from '#i18n';
import type { Translate } from '#i18n';
import { isAnswer, openLevels } from '@/game/plan';
import type { Plan } from '@/game/plan';
import { followBranch } from '@/game/planning';
import { PersonArt, StackArt } from '@/parts/Art';
import { Lamps } from '@/parts/Lights';
import { firstNames, stackName } from '@/texts/common';
import { cardName } from '@/texts/dialogue';
import { gradeOf, isTall, layOut } from './tree-layout';
import type { Place } from './tree-layout';
import { text, LISTEN_OPTION, LEAVE_OPTION } from './PlanTree.config';
import * as styles from './PlanTree.styles';

export function optionName(t: Translate, side: Side, option: number): string {
  switch (option) {
    case SIGN:
      return t(text.sayYes);
    case Kind.luck:
      return t(text.luck);
    case LISTEN_OPTION:
      return cardName(t, side, LISTEN);
    case LEAVE_OPTION:
      return cardName(t, side, WALK_AWAY);
    default:
      return stackName(t, side, option);
  }
}

/** Whose turn it is at a level of the tree. */
export const sideAt = (side: Side, level: number): Side =>
  (side + level) % 2 === 0 ? SELLER : BUYER;

/** Signing uses the picture of the closing stack. Options without a stack show the person. */
interface OptionArtProps {
  side: Side;
  option: number;
  isTall: boolean;
}
function OptionArt({ side, option, isTall: isTallCard }: OptionArtProps): ReactElement {
  const stack = option === SIGN ? Kind.sign : option;
  const isPerson = stack > Kind.sign;
  const className = styles.picture({ isTall: isTallCard, isPerson });
  return isPerson ? (
    <PersonArt side={side} className={className} />
  ) : (
    <StackArt side={side} stack={stack} className={className} />
  );
}

/** Before the tree has grown, only the stacks to choose from are known. */
type Option = Pick<PlanNode, 'k'> & Partial<PlanNode>;

interface TreeCardProps {
  level: number;
  index: number;
  option: Option;
  side: Side;
  isOpen: boolean;
  isScored: boolean;
  isPhone: boolean;
  place: Place;
}
function TreeCard(props: TreeCardProps): ReactElement {
  const { t } = useT();
  const { level, index, option, side, isOpen, isScored, isPhone, place } = props;
  const { k, v = 0, share = 0, lights = [] } = option;
  const look = { isTall: isPhone };
  const grade = isScored ? gradeOf({ v }) : 'hidden';
  return (
    <button
      data-act="node"
      // The turn in the tens, the option in the ones.
      data-n={10 * level + index}
      aria-pressed={isOpen}
      className={styles.card(look)}
      style={{ left: place.x, top: place.y, width: place.width }}
      onClick={() => followBranch(level, index)}
    >
      <OptionArt side={side} option={k} isTall={isPhone} />
      <span className={styles.words(look)}>
        <b className={styles.name(look)}>{optionName(t, side, k)}</b>
        {isAnswer(level) && (
          <small className={styles.share(look)}>
            {t(text.percent, { share: Math.round(100 * share) })}
          </small>
        )}
        {isScored && <Lamps values={lights} className={styles.lights(look)} />}
      </span>
      <em
        data-part="score"
        data-grade={grade}
        className={cx(scoreBadge({ grade }), styles.score(look))}
      >
        {isScored ? v : '?'}
      </em>
    </button>
  );
}

function lineWidth(level: number, { share = 0 }: Option, isOpen: boolean): number {
  if (isAnswer(level)) {
    return 1.5 + 6 * share;
  }
  return isOpen ? 3.5 : 1.6;
}

/** The tree is laid out by hand, so it needs to know how wide it may be. */
function useWidth(): [ref: RefObject<HTMLDivElement | null>, width: number] {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return undefined;
    }
    const measure = (): void => setWidth(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

interface PlanTreeProps {
  match: MatchView;
  side: Side;
  plan: Plan;
}
/** Scores appear only after the player's own guess. */
export function PlanTree({ match, side, plan }: PlanTreeProps): ReactElement {
  const { t } = useT();
  const [stage, width] = useWidth();
  const { tree, guess, path } = plan;
  const isScored = guess !== null && tree !== null;
  const firstOptions = (): Option[] =>
    tree ?? planPiles(visible(match, side), side).map((k) => ({ k }));
  const levels: Option[][] = isScored ? openLevels(tree, path) : [firstOptions()];
  const isOpen = (level: number, index: number): boolean =>
    isScored ? path[level] === index : at(at(levels, level), index).k === guess;

  const isReady = String(tree !== null);
  if (width === 0) {
    return <div ref={stage} data-part="tree" className={styles.stage} data-ready={isReady} />;
  }
  const layout = layOut(levels, width);
  const they = firstNames[sideAt(side, 1)];
  return (
    <div
      ref={stage}
      data-part="tree"
      className={styles.stage}
      data-ready={isReady}
      style={{ height: layout.height }}
    >
      <svg className={styles.lines} aria-hidden="true">
        {levels.slice(1).map((options, before) =>
          options.map((option, index) => {
            const level = before + 1;
            const open = isOpen(level, index);
            return (
              <path
                key={`${level}/${index}`}
                d={layout.line(level, path[before] ?? 0, index)}
                className={styles.line({ isOpen: open })}
                style={{ strokeWidth: lineWidth(level, option, open) }}
              />
            );
          }),
        )}
      </svg>
      {levels.map((options, level) => [
        <div key={`title ${level}`} className={styles.turn} style={layout.title(level)}>
          {level + 1} · {isAnswer(level) ? `${they} ${t(text.answers)}` : t(text.youSay)}
        </div>,
        ...options.map((option, index) => (
          <TreeCard
            key={`${level}/${index}`}
            {...{ level, index, option, isScored }}
            side={sideAt(side, level)}
            isOpen={isOpen(level, index)}
            isPhone={isTall(width)}
            place={layout.card(level, index)}
          />
        )),
      ])}
    </div>
  );
}
