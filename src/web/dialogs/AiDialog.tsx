import { useState } from 'react';
import type { ReactElement } from 'react';

import { buttonLook } from '#recipes';
import { cap } from '#engine';
import { useT } from '#i18n';
import { connectWithKey, signInForFreeAi } from '@/game/ai-match';
import { watchComputers } from '@/game/match';
import type { AppState } from '@/game/types';
import { Icon } from '@/parts/Icon';
import { Frame } from './Frame';
import { text } from './AiDialog.config';
import * as styles from './AiDialog.styles';

/** The key lives only in this field until it is sent, and leaves the page with the dialog. */
function OwnKeyForm({ isResuming, turns }: { isResuming: boolean; turns: number }): ReactElement {
  const { t } = useT();
  const [token, setToken] = useState('');
  const connect = (): void => {
    void connectWithKey(token.trim(), isResuming);
    setToken('');
  };
  return (
    <details>
      <summary>{t(text.haveKey)}</summary>
      <p>
        {t(text.cost)}
        {turns}
        {t(text.turns)}
      </p>
      <input
        id="apiToken"
        className={styles.keyInput}
        type="password"
        maxLength={500}
        autoComplete="off"
        placeholder="sk-…"
        aria-label={t(text.key)}
        value={token}
        onChange={(event) => setToken(event.target.value)}
      />
      <button
        data-act="activate"
        data-n={Number(isResuming)}
        className={buttonLook({ look: 'secondary' })}
        onClick={connect}
      >
        {t(isResuming ? text.resume : text.start)}
      </button>
    </details>
  );
}

interface AiDialogProps {
  state: AppState;
  isResuming: boolean;
}
export function AiDialog({ state, isResuming }: AiDialogProps): ReactElement {
  const { t } = useT();
  const { game, setup, ai } = state;
  const turnsLeft = isResuming ? 2 * cap(game.s) - game.s.log.length : 2 * setup.limit;
  return (
    <Frame title={t(text.title)}>
      {!isResuming && (
        <>
          <p>{t(text.whoGivesIn)}</p>
          <button
            data-act="demo"
            className={buttonLook({ look: 'primary' })}
            onClick={watchComputers}
          >
            <Icon name="play" size={16} />
            {t(text.watchNow)}
          </button>
        </>
      )}
      <button
        data-act="freeAI"
        data-n={Number(isResuming)}
        className={buttonLook({ look: isResuming ? 'primary' : 'secondary' })}
        onClick={() => void signInForFreeAi(isResuming)}
      >
        <Icon name="star" size={16} />
        {t(text.freeAi)}
      </button>
      <p>{t(text.aboutOpenRouter)}</p>
      <p id="keyerror" role="alert">
        {ai.notice && t(ai.notice)}
      </p>
      <OwnKeyForm isResuming={isResuming} turns={turnsLeft} />
    </Frame>
  );
}
