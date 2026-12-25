import { useState } from 'react';
import type { ReactElement } from 'react';

import { cx } from '#css';
import { buttonLook, optionButton } from '#recipes';
import { limits, SIDES } from '#engine';
import { BUYER } from '#engine/codes';
import { useT } from '#i18n';
import type { Text } from '#i18n';
import { openDialog } from '@/game/app';
import { changeSetup, startChosen, surpriseMe } from '@/game/match';
import { hasOwnSeat, Mode, MODES } from '@/game/modes';
import { closed, storiesWhere } from '@/game/progress';
import { openRoom, tidyCode } from '@/game/room';
import type { Setup } from '@/game/types';
import { Icon } from '@/parts/Icon';
import { levelStars } from '@/parts/OpeningScene';
import { useApp } from '@/parts/use-app';
import { progressText } from '@/screens/HomeScreen';
import { common, levelNames, modeNames, sideNames } from '@/texts/common';
import { levelOf, situationOf } from '@/texts/situations';
import { sellerTip, storyTitle } from '@/texts/stories';
import { Frame } from './Frame';
import { text, modeHints, SURPRISE } from './SetupDialog.config';
import * as styles from './SetupDialog.styles';
import { codeForm } from './shared.styles';

/** Creating or joining an online room. Both can fail, and say so in the same place. */
function RoomForm({ canCreate, code }: { canCreate: boolean; code: string }): ReactElement {
  const { t } = useT();
  const [typed, setTyped] = useState(code);
  const [error, setError] = useState<Text | null>(null);
  const open = async (chosenCode?: string): Promise<void> => {
    setError(await openRoom(chosenCode));
  };
  return (
    <>
      {canCreate && (
        <button
          data-act="create"
          className={buttonLook({ look: 'primary' })}
          onClick={() => void open()}
        >
          {t(text.createRoom)}
        </button>
      )}
      <div className={codeForm}>
        <input
          id="code"
          maxLength={14}
          placeholder={t(text.startCode)}
          aria-label={t(text.startCode)}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
        />
        <button
          data-act="join"
          className={buttonLook({ look: 'secondary' })}
          onClick={() => void open(tidyCode(typed))}
        >
          {t(text.join)}
        </button>
      </div>
      <p id="error" role="alert">
        {error && t(error)}
      </p>
    </>
  );
}
export function JoinDialog({ isInvited }: { isInvited: boolean }): ReactElement {
  const { t } = useT();
  const { invitation } = useApp();
  return (
    <Frame title={t(modeNames[Mode.online] ?? common.newGame)}>
      {isInvited && <p>{t(text.invitation)}</p>}
      <RoomForm key={invitation} canCreate={false} code={invitation} />
    </Frame>
  );
}

interface ChoiceProps<T> {
  act: string;
  look: 'card' | 'small';
  options: readonly { value: T; label: string }[];
  chosen: T;
  onChoose: (value: T) => void;
}
function Choices<T extends number | null>(props: ChoiceProps<T>): ReactElement {
  const { act, look, options, chosen, onChoose } = props;
  return (
    <>
      {options.map(({ value, label }) => (
        <button
          key={value}
          data-act={act}
          data-n={value ?? -1}
          className={cx(optionButton(), styles.choice({ look }))}
          aria-pressed={value === chosen}
          onClick={() => onChoose(value)}
        >
          {label}
          {value === chosen && <Icon name="check" size={16} />}
        </button>
      ))}
    </>
  );
}

function StoryPicker({ setup }: { setup: Setup }): ReactElement {
  const { t } = useT();
  const { story, isSurprise, level } = setup;
  const done = closed();
  const choose = (chosen: number): void => {
    if (chosen === SURPRISE) {
      surpriseMe(level);
    } else {
      changeSetup({ story: chosen, isSurprise: false });
    }
  };
  return (
    <select
      id="scenario"
      aria-label={t(text.scenario)}
      value={isSurprise ? SURPRISE : story}
      onChange={(event) => choose(Number(event.target.value))}
    >
      <option value={SURPRISE}>{t(text.surprise)}</option>
      {storiesWhere((c) => level === null || levelOf(c) === level).map((c) => (
        <option key={c} value={c}>
          {done.includes(c) && '✓ '}
          {levelStars(c)} {storyTitle(t, c)} · {t(situationOf(c).name)}
        </option>
      ))}
    </select>
  );
}
function StoryHint({ setup }: { setup: Setup }): ReactElement {
  const { t } = useT();
  if (setup.isSurprise) {
    return (
      <p>
        {progressText(t)}. {t(text.weWillPick)}
      </p>
    );
  }
  const { mood } = situationOf(setup.story);
  // The tip is written for the seller.
  const playsBuyer = setup.mode === Mode.computer && setup.seat === BUYER;
  return (
    <p>
      {t(mood)} {!playsBuyer && sellerTip(t, setup.story)}
    </p>
  );
}

export function SetupDialog(): ReactElement {
  const { t } = useT();
  const { setup } = useApp();
  const { mode, seat, limit, level } = setup;
  const levels = [
    { value: null, label: t(text.anyLevel) },
    ...levelNames.map((name, value) => ({ value, label: t(name) })),
  ];
  return (
    <Frame title={t(common.newGame)}>
      <div className={styles.pair}>
        <Choices
          act="mode"
          look="card"
          options={MODES.map((value) => ({ value, label: t(modeNames[value] ?? common.newGame) }))}
          chosen={mode}
          onChoose={(chosen) => changeSetup({ mode: chosen })}
        />
      </div>
      <p>{t(modeHints[mode] ?? text.more)}</p>
      {hasOwnSeat(mode) && (
        <div className={styles.pair}>
          <Choices
            act="seat"
            look="card"
            options={SIDES.map((value) => ({ value, label: t(sideNames[value]) }))}
            chosen={seat}
            onChoose={(chosen) => changeSetup({ seat: chosen })}
          />
        </div>
      )}
      <h3>{t(text.story)}</h3>
      <div className={styles.row({ isLong: true })}>
        <Choices act="level" look="small" options={levels} chosen={level} onChoose={surpriseMe} />
      </div>
      <StoryPicker setup={setup} />
      <h3>{t(text.howMany)}</h3>
      <div className={styles.row()}>
        <Choices
          act="limit"
          look="small"
          options={limits.map((value) => ({ value, label: String(value) }))}
          chosen={limit}
          onChoose={(chosen) => changeSetup({ limit: chosen })}
        />
      </div>
      <p>{t(text.roundsHint)}</p>
      <StoryHint setup={setup} />
      {mode === Mode.online ? (
        <RoomForm canCreate code="" />
      ) : (
        <button data-act="start" className={buttonLook({ look: 'primary' })} onClick={startChosen}>
          {t(text.startGame)}
        </button>
      )}
      <details>
        <summary>{t(text.more)}</summary>
        <button
          data-act="challenge"
          className={buttonLook({ look: 'text' })}
          onClick={() => openDialog({ kind: 'puzzle' })}
        >
          <Icon name="star" size={17} />
          {t(common.puzzle)}
        </button>
      </details>
    </Frame>
  );
}
