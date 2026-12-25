import { useState } from 'react';
import type { ReactElement } from 'react';

import { cap } from '../../engine';
import { d, useT } from '../../i18n';
import { connectWithKey, signInForFreeAi } from '../game/ai-match';
import { watchComputers } from '../game/match';
import type { AppState } from '../game/types';
import { Icon } from '../parts/Icon';
import { Frame } from './Frame';

const text = {
  title: d({ en: 'Watch AI play', sv: 'Se AI spela', ru: 'Смотреть игру ИИ' }),
  whoGivesIn: d({
    en: 'Two AIs, one deal. Who gives in first?',
    sv: 'Två AI och en affär. Vem ger sig först?',
    ru: 'Два ИИ, одна сделка. Кто уступит первым?',
  }),
  watchNow: d({
    en: 'Watch now, no sign-in',
    sv: 'Titta nu utan inloggning',
    ru: 'Смотреть сразу, без входа',
  }),
  freeAi: d({
    en: 'Free AI: sign in with OpenRouter',
    sv: 'Gratis-AI: logga in med OpenRouter',
    ru: 'Бесплатный ИИ: войти через OpenRouter',
  }),
  aboutOpenRouter: d({
    en: 'OpenRouter is free to join and gives you about 50 free turns a day. The AI only sees the game, never your name.',
    sv: 'OpenRouter är gratis och ger dig ungefär 50 gratis drag om dagen. AI:n ser bara spelet, aldrig ditt namn.',
    ru: 'Регистрация в OpenRouter бесплатна, и каждый день доступно около 50 ходов. ИИ видит только игру, но не ваше имя.',
  }),
  haveKey: d({
    en: 'I have an OpenAI key',
    sv: 'Jag har en OpenAI-nyckel',
    ru: 'У меня есть ключ OpenAI',
  }),
  cost: d({
    en: 'Each turn is one small call to GPT-5.4 mini, paid from your OpenAI account. At most ',
    sv: 'Varje drag är ett litet anrop till GPT-5.4 mini som dras från ditt OpenAI-konto. Högst ',
    ru: 'Каждый ход — небольшой запрос к GPT-5.4 mini за счёт вашего аккаунта OpenAI. Не больше ',
  }),
  turns: d({ en: ' turns.', sv: ' drag.', ru: ' ходов.' }),
  key: d({ en: 'OpenAI key', sv: 'OpenAI-nyckel', ru: 'Ключ OpenAI' }),
  resume: d({ en: 'Continue', sv: 'Fortsätt', ru: 'Продолжить' }),
  start: d({
    en: 'Start with GPT-5.4 mini',
    sv: 'Starta med GPT-5.4 mini',
    ru: 'Начать с GPT-5.4 mini',
  }),
};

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
        className="secondary"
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
          <button data-act="demo" className="primary" onClick={watchComputers}>
            <Icon name="play" size={16} />
            {t(text.watchNow)}
          </button>
        </>
      )}
      <button
        data-act="freeAI"
        data-n={Number(isResuming)}
        className={isResuming ? 'primary' : 'secondary'}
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
