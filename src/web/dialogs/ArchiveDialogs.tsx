// Past games, and the devices that share them.
import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';

import { cx } from '#css';
import { actionRow, buttonLook, layoutRow } from '#recipes';
import { SELLER } from '#engine/codes';
import { languageOf, useT } from '#i18n';
import type { Text, Translate } from '#i18n';
import { openDialog } from '@/game/app';
import {
  allGames,
  archiveOffline,
  connectDevice,
  createLinkCode,
  disconnectDevice,
  library,
  openRecording,
  refreshLibrary,
  revokeDevices,
  syncGames,
} from '@/game/library';
import type { GameSummary } from '@/game/library';
import { Mode } from '@/game/modes';
import { tidyCode } from '@/game/room';
import { deviceToken } from '@/game/storage';
import type { Dialog } from '@/game/types';
import { StackArt } from '@/parts/Art';
import { Icon } from '@/parts/Icon';
import { useStore } from '@/parts/use-app';
import { modelName } from '@/screens/Film';
import { common, modeNames } from '@/texts/common';
import { endingOf } from '@/texts/results';
import { storyTitle } from '@/texts/stories';
import { Frame } from './Frame';
import { text, deviceText } from './ArchiveDialogs.config';
import * as styles from './ArchiveDialogs.styles';
import { codeForm } from './shared.styles';

function dateOf(t: Translate, date: number): string {
  return new Date(date).toLocaleString(languageOf(t), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
function GameRow({ game }: { game: GameSummary }): ReactElement {
  const { t } = useT();
  const { id, c: story, mode, practice, challenge, model, date, result, turns, points } = game;
  const modeText = practice ? common.practice : (modeNames[mode] ?? common.practice);
  const playedBy = model ? modelName(model) : text.rules;
  return (
    <button
      data-act="openFilm"
      data-id={id}
      className={styles.game}
      onClick={() => void openRecording(id)}
    >
      <div className={styles.gamePicture}>
        <StackArt side={SELLER} stack={story % 5} className={styles.gameArt} />
      </div>
      <div>
        <b>{challenge ? t(common.puzzle) : storyTitle(t, story)}</b>
        <small className={styles.gameDetails}>
          {dateOf(t, date)} · {t(modeText)}
          {mode === Mode.watchAi && ` · ${t(playedBy)}`}
        </small>
        <small className={styles.gameDetails}>
          {t(endingOf(result))} · {turns} {t(turns === 1 ? common.turnOne : common.turnMany)}
        </small>
      </div>
      <strong className={styles.gamePoints}>{points !== null && `${points}/100`}</strong>
      <Icon name="play" size={18} />
    </button>
  );
}

function SyncStatus(): ReactElement {
  const { t } = useT();
  const { isListed, error, saving, unconfirmed } = useStore(library);
  const words = (): string => {
    if (error) {
      return t(error);
    }
    if (!isListed) {
      return '…';
    }
    if (unconfirmed > 0) {
      return `${t(text.pending)} · ${unconfirmed}`;
    }
    return saving > 0 ? `${t(text.syncing)}…` : t(text.synced);
  };
  return (
    <span id="cloudStatus" className={styles.status} role="status">
      {words()}
    </span>
  );
}
function refresh(): void {
  void syncGames();
  void refreshLibrary();
}
export function ArchiveDialog(): ReactElement {
  const { t } = useT();
  const games = allGames(useStore(library).entries);
  // The archive can have changed on another device since it was last shown.
  useEffect(refresh, []);
  return (
    <Frame title={t(common.pastGames)}>
      <div className={cx(layoutRow({ isSpread: true }), styles.top)}>
        <b className={styles.topName}>
          <Icon name="history" size={17} />
          {t(text.archive)}
        </b>
        <button
          data-act="devices"
          className={buttonLook({ look: 'text' })}
          onClick={() => openDialog({ kind: 'devices' })}
        >
          <Icon name="slider" size={16} />
          {t(text.linkDevices)}
        </button>
      </div>
      <p>{t(text.explain)}</p>
      <div className={cx(layoutRow({ isSpread: true }), styles.tools)}>
        <button
          data-act="history"
          className={cx(buttonLook({ look: 'text' }), styles.tool)}
          onClick={() => openDialog({ kind: 'chat' })}
        >
          <Icon name="chat" size={16} />
          {t(text.currentMoves)}
        </button>
        <SyncStatus />
        <button
          data-act="archive"
          className={cx(buttonLook({ look: 'text' }), styles.tool)}
          onClick={refresh}
        >
          <Icon name="restart" size={16} />
          {t(text.refresh)}
        </button>
      </div>
      <div id="archiveList">
        {games.map((game) => (
          <GameRow key={game.id} game={game} />
        ))}
        {games.length === 0 && <p className={styles.empty}>{t(text.noGames)}</p>}
      </div>
    </Frame>
  );
}

export function LoadingDialog({
  title,
  error,
}: Extract<Dialog, { kind: 'loading' }>): ReactElement {
  const { t } = useT();
  return (
    <Frame title={t(title)}>
      <p>{t(error ?? text.loading)}</p>
    </Frame>
  );
}
export function LostReplayDialog({ onLeave }: { onLeave: () => void }): ReactElement {
  const { t } = useT();
  return (
    <Frame title={t(common.watchReplay)}>
      <p>{t(text.lostReplay)}</p>
      <button data-act="leader" className={buttonLook({ look: 'primary' })} onClick={onLeave}>
        {t(text.backToLeaderboard)}
      </button>
    </Frame>
  );
}

export function DevicesDialog(): ReactElement {
  const { t } = useT();
  const [pin, setPin] = useState('');
  const [typed, setTyped] = useState('');
  const [message, setMessage] = useState<Text | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  /** Runs one change at a time, and says what went wrong. */
  const change = async (action: () => Promise<Text | null>, failure: Text): Promise<void> => {
    if (isBusy) {
      return;
    }
    setIsBusy(true);
    setMessage(null);
    try {
      setMessage(await action());
    } catch {
      setMessage(failure);
    }
    setIsBusy(false);
  };
  const makeCode = async (): Promise<null> => {
    setPin(await createLinkCode());
    return null;
  };
  const connect = async (): Promise<null> => {
    await connectDevice(tidyCode(typed));
    return null;
  };
  const disconnect = async (): Promise<null> => {
    await disconnectDevice();
    return null;
  };
  const revoke = async (): Promise<Text> => {
    await revokeDevices();
    setPin('');
    return deviceText.revoked;
  };
  return (
    <Frame title={t(text.linkDevices)}>
      <p>{t(deviceText.intro)}</p>
      {deviceToken ? (
        <h3>{t(deviceText.linked)}</h3>
      ) : (
        <>
          <h3>{t(deviceText.original)}</h3>
          <button
            data-act="makePin"
            className={buttonLook({ look: 'secondary' })}
            onClick={() => void change(makeCode, archiveOffline)}
          >
            {t(deviceText.createCode)}
          </button>
          <div id="pinDisplay">
            {pin && (
              <>
                <div className={styles.linkCode}>{pin.replace(/(.{4})(?=.)/g, '$1 ')}</div>
                <small>{t(deviceText.privateCode)}</small>
              </>
            )}
          </div>
          <h3>{t(deviceText.other)}</h3>
          <div className={codeForm}>
            <input
              type="text"
              autoComplete="off"
              spellCheck={false}
              id="pairCode"
              className={styles.codeInput}
              maxLength={24}
              placeholder="XXXX XXXX XXXX XXXX"
              aria-label={t(text.linkDevices)}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
            />
            <button
              data-act="connectLink"
              className={buttonLook({ look: 'secondary' })}
              onClick={() => void change(connect, deviceText.freshCode)}
            >
              {t(common.connect)}
            </button>
          </div>
        </>
      )}
      <p>{t(deviceText.switches)}</p>
      <div id="linkMsg" className={styles.message} role="status">
        {isBusy ? '…' : message && t(message)}
      </div>
      <div className={actionRow()}>
        <button
          data-act="archive"
          className={buttonLook({ look: 'text' })}
          onClick={() => openDialog({ kind: 'archive' })}
        >
          <Icon name="history" size={16} />
          {t(common.pastGames)}
        </button>
        {deviceToken ? (
          <button
            data-act="disconnectLink"
            className={buttonLook({ look: 'text' })}
            onClick={() => void change(disconnect, archiveOffline)}
          >
            {t(deviceText.disconnect)}
          </button>
        ) : (
          <button
            data-act="revokeLinks"
            className={buttonLook({ look: 'text' })}
            onClick={() => void change(revoke, archiveOffline)}
          >
            {t(deviceText.revoke)}
          </button>
        )}
      </div>
    </Frame>
  );
}
