// Matches between language models. The player's key never enters browser storage: the server locks
// it, and this tab only holds the locked key.
import {
  ACCEPT,
  aiMove,
  canSignNow,
  catalog,
  limits,
  ownSecret,
  stories,
  visible,
} from '../../engine';
import type { MatchState, Move } from '../../engine';
import { Kind, SELLER } from '../../engine/codes';
import { d } from '../../i18n';
import { askServer } from './ai-session';
import { app, changeAi, noAi } from './app';
import { playMove, resumeMatch, startMatch } from './match';
import { DEFAULT_ROUNDS, Mode } from './modes';
import { surpriseStory } from './progress';
import { postForJson, RequestError } from './requests';
import { saveSignIn, takeSignIn } from './storage';
import { withBothHands } from './types';

export const FREE_MODEL = 'openrouter-free';
const OPENAI_MODEL = 'gpt-5.4-mini';

const texts = {
  stopped: d({
    en: 'The AI stopped answering. Connect again to continue.',
    sv: 'AI:n slutade svara. Anslut igen för att fortsätta.',
    ru: 'ИИ перестал отвечать. Подключитесь снова, чтобы продолжить.',
  }),
  freeTurnsUsed: d({
    en: 'Today’s free turns are used up, or the free AI is busy. Try again a little later.',
    sv: 'Dagens gratisdrag är slut eller så är gratis-AI:n upptagen. Försök igen lite senare.',
    ru: 'Бесплатные ходы на сегодня закончились, или ИИ сейчас занят. Попробуйте чуть позже.',
  }),
  limitReached: d({
    en: 'Your OpenAI account has hit its limit.',
    sv: 'Ditt OpenAI-konto har nått sin gräns.',
    ru: 'Ваш аккаунт OpenAI исчерпал лимит.',
  }),
  notAKey: d({
    en: 'That doesn’t look like an OpenAI key. It starts with sk-.',
    sv: 'Det ser inte ut som en OpenAI-nyckel. Den börjar med sk-.',
    ru: 'Это не похоже на ключ OpenAI. Он начинается с sk-.',
  }),
  connecting: d({ en: 'Connecting…', sv: 'Ansluter…', ru: 'Подключаемся…' }),
  failed: d({
    en: 'That didn’t work. Please try again.',
    sv: 'Det gick inte. Försök igen.',
    ru: 'Не получилось. Попробуйте ещё раз.',
  }),
};

/** Connects a model to a new match, or to the one on the table. */
async function connect(token: string, model: string, isResuming: boolean): Promise<void> {
  const { game, setup } = app.get();
  const id = isResuming ? game.id : crypto.randomUUID();
  const { grant } = await askServer<{ grant: string }>('open', id, { token });
  // Closing the dialog cancels the start.
  if (app.get().dialog?.kind !== 'ai') {
    return;
  }
  if (!isResuming) {
    startMatch({ ...setup, mode: Mode.watchAi, seat: SELLER });
  }
  app.set({
    game: { ...app.get().game, id, model },
    ai: { ...noAi, grant },
    ...{ isPaused: false, dialog: null },
  });
}

const isOpenAiKey = (token: string): boolean =>
  /^sk-[A-Za-z0-9_-]{12,500}$/.test(token) && !token.startsWith('sk-or-');
export async function connectWithKey(token: string, isResuming: boolean): Promise<void> {
  if (!isOpenAiKey(token)) {
    changeAi({ notice: texts.notAKey });
    return;
  }
  try {
    await connect(token, OPENAI_MODEL, isResuming);
  } catch {
    changeAi({ notice: texts.failed });
  }
}

const encode = (bytes: Uint8Array): string =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
/**
 * OpenRouter sign-in (OAuth with PKCE). The secret half stays in this tab, and the key it creates
 * expires after a day and can never spend more than a dollar.
 */
export async function signInForFreeAi(isResuming: boolean): Promise<void> {
  try {
    const { limit, story } = app.get().setup;
    const verifier = encode(crypto.getRandomValues(new Uint8Array(32)));
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
    const state = crypto.randomUUID();
    saveSignIn({ verifier, state, resume: isResuming, limit, c: story });
    const query = new URLSearchParams({
      callback_url: location.origin + location.pathname,
      code_challenge: encode(new Uint8Array(digest)),
      code_challenge_method: 'S256',
      key_label: 'Parley',
      limit: '1',
      expiration: '1-day',
      state,
    });
    location.href = `https://openrouter.ai/auth?${query.toString()}`;
  } catch {
    changeAi({ notice: texts.failed });
  }
}
async function fetchFreeKey(code: string, verifier: string): Promise<string> {
  const request = { code, code_verifier: verifier, code_challenge_method: 'S256' };
  const url = 'https://openrouter.ai/api/v1/auth/keys';
  const { key } = await postForJson<{ key: string }>(url, request, { timeout: 15_000 });
  return key;
}
/** The code in the address works only once, and nobody should share it by accident. */
function forgetAnswer(): void {
  const url = new URL(location.href);
  url.searchParams.delete('code');
  url.searchParams.delete('state');
  history.replaceState(null, '', url.pathname + url.search + url.hash);
}
/** Continues where the player left for OpenRouter. */
export async function finishSignIn(): Promise<void> {
  const signIn = takeSignIn();
  if (!signIn) {
    return;
  }
  const query = new URLSearchParams(location.search);
  forgetAnswer();
  const { hasMatch, game, setup } = app.get();
  const isResuming = signIn.resume && hasMatch && Boolean(game.model);
  if (isResuming) {
    resumeMatch();
  }
  app.set({
    setup: {
      ...setup,
      mode: Mode.watchAi,
      limit: limits.includes(signIn.limit) ? signIn.limit : DEFAULT_ROUNDS,
      story: stories[signIn.c] ? signIn.c : surpriseStory(null, -1),
    },
    dialog: { kind: 'ai', isResuming },
  });
  // Coming back without a code means the player changed their mind.
  const code = query.get('code');
  if (!code) {
    return;
  }
  // An answer to somebody else's sign-in must not be used.
  if (query.get('state') !== signIn.state) {
    changeAi({ notice: texts.failed });
    return;
  }
  changeAi({ notice: texts.connecting });
  try {
    await connect(await fetchFreeKey(code, signIn.verifier), FREE_MODEL, isResuming);
  } catch {
    changeAi({ notice: texts.failed });
  }
}

/** What the model may know: its own numbers and the facts it has found, in the server's order. */
function describeMatch(match: MatchState): number[] {
  const { turn: side, log, risk, trust, rate, term, seen, limit } = match;
  const secret = match.secret[side];
  const { facts = [] } = ownSecret(visible(match, side), side);
  return [
    ...[side, log.length, 2 * limit - log.length],
    ...[secret.money, risk[side], secret.risk, trust[side], secret.trust, secret.priority],
    ...[rate, term, Number(seen[Kind.proof]), Number(seen[Kind.price])],
    log.at(-1)?.id ?? -1,
    ...facts.map((fact) => fact ?? -1),
  ];
}
function legalCards(match: MatchState): number[] {
  const cards = catalog(match.secret[match.turn]);
  return canSignNow(match) ? [...cards, ACCEPT] : cards;
}

const ATTEMPTS = 2;
const BAD_MOVE = 502;
const TOO_MANY = 429;
/** A model sometimes answers with an illegal move. Returns null when it fails twice. */
async function askModel(id: string, question: object): Promise<Move | null> {
  for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
    try {
      return await askServer<Move>('move', id, question);
    } catch (error) {
      if (!(error instanceof RequestError) || error.status !== BAD_MOVE) {
        throw error;
      }
    }
  }
  return null;
}
async function askForMove(match: MatchState): Promise<void> {
  const { ai, game } = app.get();
  const { grant } = ai;
  if (!grant || ai.isThinking || ai.error) {
    return;
  }
  // The player can start another match or disconnect while the model thinks.
  const isStale = (): boolean => app.get().game.id !== game.id || app.get().ai.grant !== grant;
  changeAi({ isThinking: true });
  try {
    const question = { ids: legalCards(match), info: describeMatch(match), c: match.c, grant };
    const move = await askModel(game.id, question);
    if (isStale()) {
      return;
    }
    changeAi({ isThinking: false, neededHelp: move === null });
    if (app.get().playback) {
      app.set({ isPaused: true });
      return;
    }
    playMove(move ?? aiMove(match));
  } catch (error) {
    if (isStale()) {
      return;
    }
    const isBusy = error instanceof RequestError && error.status === TOO_MANY;
    const isFree = game.model === FREE_MODEL;
    const busy = isFree ? texts.freeTurnsUsed : texts.limitReached;
    changeAi({ isThinking: false, error: isBusy ? busy : texts.stopped });
    app.set({ isPaused: true });
  }
}
/** The next move of the computer, or of the language model that plays this match. */
export async function playNextAiMove(): Promise<void> {
  const { game } = app.get();
  const match = withBothHands(game.s);
  if (game.model) {
    await askForMove(match);
    return;
  }
  playMove(aiMove(match));
}
