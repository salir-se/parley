// Past games, and the devices that share them.
import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';

import { SELLER } from '../../engine/codes';
import { d, languageOf, useT } from '../../i18n';
import type { Text, Translate } from '../../i18n';
import { openDialog } from '../game/app';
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
} from '../game/library';
import type { GameSummary } from '../game/library';
import { Mode } from '../game/modes';
import { tidyCode } from '../game/room';
import { deviceToken } from '../game/storage';
import type { Dialog } from '../game/types';
import { StackArt } from '../parts/Art';
import { Icon } from '../parts/Icon';
import { useStore } from '../parts/use-app';
import { modelName } from '../screens/Film';
import { common, modeNames } from '../texts/common';
import { endingOf } from '../texts/results';
import { storyTitle } from '../texts/stories';
import { Frame } from './Frame';

const text = {
  archive: d({ en: 'Private archive', sv: 'Privat arkiv', ru: 'Личный архив' }),
  linkDevices: d({ en: 'Link devices', sv: 'Länka enheter', ru: 'Связать устройства' }),
  explain: d({
    en: 'Games save to your private server archive after each turn. Link another device with a one-time code.',
    sv: 'Spelen sparas i ditt privata serverarkiv efter varje drag. Länka en annan enhet med en engångskod.',
    ru: 'После каждого хода игры сохраняются в личном архиве на сервере. Подключите другое устройство одноразовым кодом.',
  }),
  currentMoves: d({ en: 'Current moves', sv: 'Aktuella drag', ru: 'Текущие ходы' }),
  refresh: d({ en: 'Refresh', sv: 'Uppdatera', ru: 'Обновить' }),
  noGames: d({
    en: 'Play a turn to start your first recording.',
    sv: 'Spela ett drag så sparas din första match.',
    ru: 'Сыграйте ход, чтобы начать запись.',
  }),
  pending: d({ en: 'Pending sync', sv: 'Väntar på synkning', ru: 'Ожидают синхронизации' }),
  syncing: d({ en: 'Syncing', sv: 'Synkar', ru: 'Синхронизация' }),
  synced: d({ en: 'Synced', sv: 'Synkat', ru: 'Синхронизировано' }),
  rules: d({ en: 'Rules', sv: 'Regler', ru: 'Правила' }),
  loading: d({ en: 'Loading replay…', sv: 'Hämtar repris…', ru: 'Загружаем повтор…' }),
  lostReplay: d({
    en: 'Replay unavailable. The player may have withdrawn it.',
    sv: 'Reprisen är inte tillgänglig. Spelaren kan ha tagit bort den.',
    ru: 'Повтор недоступен. Возможно, игрок его скрыл.',
  }),
  backToLeaderboard: d({ en: 'Back to leaderboard', sv: 'Till topplistan', ru: 'К рейтингу' }),
};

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
      className="filmRow"
      onClick={() => void openRecording(id)}
    >
      <div className="filmArt">
        <StackArt side={SELLER} stack={story % 5} />
      </div>
      <div>
        <b>{challenge ? t(common.puzzle) : storyTitle(t, story)}</b>
        <small>
          {dateOf(t, date)} · {t(modeText)}
          {mode === Mode.watchAi && ` · ${t(playedBy)}`}
        </small>
        <small>
          {t(endingOf(result))} · {turns} {t(turns === 1 ? common.turnOne : common.turnMany)}
        </small>
      </div>
      <strong>{points !== null && `${points}/100`}</strong>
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
    <span id="cloudStatus" role="status">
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
      <div className="libraryTop flex line">
        <b>
          <Icon name="history" size={17} />
          {t(text.archive)}
        </b>
        <button data-act="devices" className="gold" onClick={() => openDialog({ kind: 'devices' })}>
          <Icon name="slider" size={16} />
          {t(text.linkDevices)}
        </button>
      </div>
      <p>{t(text.explain)}</p>
      <div className="flex line archiveTools">
        <button data-act="history" className="gold" onClick={() => openDialog({ kind: 'chat' })}>
          <Icon name="chat" size={16} />
          {t(text.currentMoves)}
        </button>
        <SyncStatus />
        <button data-act="archive" className="gold" onClick={refresh}>
          <Icon name="restart" size={16} />
          {t(text.refresh)}
        </button>
      </div>
      <div id="archiveList">
        {games.map((game) => (
          <GameRow key={game.id} game={game} />
        ))}
        {games.length === 0 && <p className="emptyRanks">{t(text.noGames)}</p>}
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
      <button data-act="leader" className="primary" onClick={onLeave}>
        {t(text.backToLeaderboard)}
      </button>
    </Frame>
  );
}

const deviceText = {
  intro: d({
    en: 'Use a code only on a device you control. A linked device can read the entire archive and share or remove scores. Your API key and room access are never transferred.',
    sv: 'Använd bara koden på en egen enhet. Den får tillgång till hela arkivet och kan dela eller ta bort resultat. API-nyckel och rumstillgång överförs aldrig.',
    ru: 'Используйте код только на своём устройстве. Оно получит доступ ко всем записям и сможет публиковать или убирать результаты. Ключ API и доступ в комнату не передаются.',
  }),
  linked: d({
    en: 'Linked to another archive',
    sv: 'Länkad till ett annat arkiv',
    ru: 'Подключён другой архив',
  }),
  original: d({
    en: 'On your original device',
    sv: 'På din ursprungliga enhet',
    ru: 'На исходном устройстве',
  }),
  createCode: d({
    en: 'Generate one-time code',
    sv: 'Skapa engångskod',
    ru: 'Создать одноразовый код',
  }),
  privateCode: d({
    en: 'Private · One use · 10 minutes',
    sv: 'Privat · Engångskod · 10 minuter',
    ru: 'Личный код · Один раз · 10 минут',
  }),
  other: d({ en: 'On another device', sv: 'På en annan enhet', ru: 'На другом устройстве' }),
  switches: d({
    en: 'Linking switches archives. This device’s original games stay separate and return when you disconnect. Keep the original browser data to retain access.',
    sv: 'Länkning byter arkiv. Enhetens egna spel hålls åtskilda och visas igen när du kopplar från. Behåll ursprungswebbläsarens data för fortsatt tillgång.',
    ru: 'При подключении меняется архив. Игры этого устройства останутся отдельно и вернутся после отключения. Сохраните данные исходного браузера для доступа.',
  }),
  disconnect: d({ en: 'Disconnect device', sv: 'Koppla från enheten', ru: 'Отключить устройство' }),
  revoke: d({
    en: 'Revoke linked devices',
    sv: 'Koppla från länkade enheter',
    ru: 'Отозвать доступ устройств',
  }),
  revoked: d({
    en: 'Linked devices and pending codes revoked.',
    sv: 'Länkade enheter och aktiva koder har kopplats från.',
    ru: 'Доступ устройств и коды отозваны.',
  }),
  freshCode: d({
    en: 'Use a fresh code from the original device.',
    sv: 'Använd en ny kod från ursprungsenheten.',
    ru: 'Создайте новый код на исходном устройстве.',
  }),
};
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
            className="secondary"
            onClick={() => void change(makeCode, archiveOffline)}
          >
            {t(deviceText.createCode)}
          </button>
          <div id="pinDisplay">
            {pin && (
              <>
                <div className="pairKey">{pin.replace(/(.{4})(?=.)/g, '$1 ')}</div>
                <small>{t(deviceText.privateCode)}</small>
              </>
            )}
          </div>
          <h3>{t(deviceText.other)}</h3>
          <div className="join">
            <input
              type="text"
              autoComplete="off"
              spellCheck={false}
              id="pairCode"
              maxLength={24}
              placeholder="XXXX XXXX XXXX XXXX"
              aria-label={t(text.linkDevices)}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
            />
            <button
              data-act="connectLink"
              className="secondary"
              onClick={() => void change(connect, deviceText.freshCode)}
            >
              {t(common.connect)}
            </button>
          </div>
        </>
      )}
      <p>{t(deviceText.switches)}</p>
      <div id="linkMsg" role="status">
        {isBusy ? '…' : message && t(message)}
      </div>
      <div className="actions flex">
        <button data-act="archive" className="gold" onClick={() => openDialog({ kind: 'archive' })}>
          <Icon name="history" size={16} />
          {t(common.pastGames)}
        </button>
        {deviceToken ? (
          <button
            data-act="disconnectLink"
            className="gold"
            onClick={() => void change(disconnect, archiveOffline)}
          >
            {t(deviceText.disconnect)}
          </button>
        ) : (
          <button
            data-act="revokeLinks"
            className="gold"
            onClick={() => void change(revoke, archiveOffline)}
          >
            {t(deviceText.revoke)}
          </button>
        )}
      </div>
    </Frame>
  );
}
