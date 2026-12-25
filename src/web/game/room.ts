// Playing a friend online. The server keeps both hands and decides every move.
import type { Move } from '../../engine';
import { d } from '../../i18n';
import type { Text } from '../../i18n';
import { app, createGame, emptyDraft, isAtMenu, scrollToTop } from './app';
import { Mode } from './modes';
import { postJson } from './requests';
import { owner } from './storage';
import { enterMatch } from './table';
import type { Game } from './types';

const roomErrors: Readonly<Record<string, Text>> = {
  invalid: d({
    en: 'That code doesn’t look right. Check it and try again.',
    sv: 'Koden verkar inte stämma. Kolla den och försök igen.',
    ru: 'Похоже, в коде ошибка. Проверьте его и попробуйте ещё раз.',
  }),
  expired: d({
    en: 'This game is over or the link is too old. Ask your friend for a new one.',
    sv: 'Spelet är slut eller länken för gammal. Be din vän om en ny.',
    ru: 'Игра закончилась или ссылка устарела. Попросите у друга новую.',
  }),
  full: d({
    en: 'Two people are already playing here. Start your own game and invite someone.',
    sv: 'Två spelar redan här. Starta ett eget spel och bjud in någon.',
    ru: 'Здесь уже играют двое. Начните свою игру и пригласите друга.',
  }),
  stale: d({
    en: 'The turn changed. Syncing…',
    sv: 'Turen ändrades. Synkar…',
    ru: 'Ход изменился. Обновление…',
  }),
};
const offline = d({
  en: 'Can’t connect. Check the connection and try again.',
  sv: 'Ingen kontakt. Kontrollera anslutningen och försök igen.',
  ru: 'Нет связи. Проверьте подключение и повторите.',
});

type RoomView = Required<Pick<Game, 's' | 'code' | 'key' | 'rev' | 'joined' | 'seat'>>;
const ROOM_TIMEOUT = 10_000;

async function askRoom(request: object): Promise<RoomView | Text> {
  try {
    const body = { ...request, device: owner, edition: 3 };
    const response = await postJson('/api/room', body, { timeout: ROOM_TIMEOUT });
    const view = (await response.json()) as Partial<RoomView> & { error?: string };
    return response.ok && view.s ? (view as RoomView) : (roomErrors[view.error ?? ''] ?? offline);
  } catch {
    return offline;
  }
}
const isError = (answer: RoomView | Text): answer is Text => typeof answer === 'function';

/** Codes are shown in groups, and people type them in many ways. */
export const tidyCode = (typed: string): string => typed.toUpperCase().replace(/[\s-]/g, '');

/** Opens a new room, or joins the one with this code. Returns what went wrong, if anything. */
export async function openRoom(code?: string): Promise<Text | null> {
  const { setup, isRoomBusy } = app.get();
  if (isRoomBusy) {
    return null;
  }
  const { story, limit, seat } = setup;
  const archiveId = crypto.randomUUID();
  app.set({ isRoomBusy: true });
  const answer = await askRoom({
    a: code === undefined ? 'create' : 'join',
    ...{ archiveId, code, c: story, limit, seat },
  });
  app.set({ isRoomBusy: false });
  if (isError(answer)) {
    return answer;
  }
  enterMatch(createGame({ ...answer, id: archiveId, mode: Mode.online, showBrief: true }));
  app.set({ invitation: '' });
  return null;
}

function showNews(view: RoomView): void {
  const state = app.get();
  const { game } = state;
  if (game.rev === view.rev) {
    app.set({ roomError: null });
    return;
  }
  app.set({
    game: { ...game, ...view },
    draft: emptyDraft(view.s),
    ...{ isPlanning: false, plan: null, isPaused: false, roomError: null },
  });
  if (!state.playback && !isAtMenu(state)) {
    scrollToTop();
  }
}

/** Sends a move, or only asks for news. */
async function talkToRoom(action: Move | null): Promise<void> {
  const { game, isRoomBusy } = app.get();
  if (isRoomBusy) {
    return;
  }
  const { code, key, rev } = game;
  app.set({ isRoomBusy: true });
  const answer = await askRoom({ a: action ? 'move' : 'sync', action, code, key, rev });
  app.set({ isRoomBusy: false });
  // The player can start something else while the answer is on its way.
  if (app.get().game.id !== game.id) {
    return;
  }
  if (isError(answer)) {
    app.set({ roomError: answer });
  } else {
    showNews(answer);
  }
}
export const sendMove = (move: Move): Promise<void> => talkToRoom(move);
export const syncRoom = (): Promise<void> => talkToRoom(null);
