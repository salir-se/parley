// The address sets the language, and some addresses open something: an invitation, the help…
import { LANGUAGES, setLanguage } from '../../i18n';
import type { Language } from '../../i18n';
import { SELLER } from '../../engine/codes';
import { app, invitedTo, openDialog, tidyAddress } from './app';
import { startMatch } from './match';
import { DEFAULT_ROUNDS, Mode } from './modes';
import { storyToPractise } from './progress';
import { savedLanguage, saveLanguage } from './storage';
import type { Dialog } from './types';
import { ALL_BOARDS } from './watching';

const languageIn = (path: string): Language | undefined =>
  LANGUAGES.find((language) => path.replace(/^\/|\/$/g, '') === language);
const showLanguage = (language: Language): void =>
  history.replaceState(null, '', `/${language}${location.search}${location.hash}`);

/** /en, /sv or /ru. A bare address uses the saved choice, then what the server picked. */
export function chooseLanguage(): void {
  const saved = LANGUAGES[savedLanguage() ?? -1];
  const picked = LANGUAGES.find((language) => language === document.documentElement.lang);
  const language = languageIn(location.pathname) ?? saved ?? picked ?? 'en';
  setLanguage(language);
  if (location.pathname === '/') {
    showLanguage(language);
  }
}
export function changeLanguage(language: Language): void {
  saveLanguage(LANGUAGES.indexOf(language));
  showLanguage(language);
  setLanguage(language);
  app.set({ dialog: null });
}

const linkedDialogs: Readonly<Record<string, Dialog>> = {
  '#guide': { kind: 'guide' },
  '#history': { kind: 'archive' },
  '#rescue': { kind: 'puzzle' },
  '#scores': { kind: 'scores', board: ALL_BOARDS },
};
function openLinkedDialog(): void {
  const dialog = linkedDialogs[location.hash];
  if (dialog) {
    openDialog(dialog);
  }
}

/** Links from the "what to say" pages open the easiest unplayed story about that situation. */
function practise(): void {
  const kind = /^#practice=(\d+)$/.exec(location.hash)?.[1];
  if (kind === undefined) {
    return;
  }
  tidyAddress();
  const story = storyToPractise(Number(kind));
  if (story !== undefined) {
    startMatch({ mode: Mode.computer, seat: SELLER, story, limit: DEFAULT_ROUNDS });
  }
}

function openInvitation(isInvited: boolean): void {
  const { invitation, game, setup } = app.get();
  if (invitation && invitation !== game.code) {
    app.set({ setup: { ...setup, mode: Mode.online }, dialog: { kind: 'join', isInvited } });
  }
}
export function followFirstAddress(): void {
  openLinkedDialog();
  practise();
  openInvitation(true);
}
/** The player used Back or Forward, or typed another address. */
export function followAddress(): void {
  const invitation = invitedTo();
  if (invitation) {
    app.set({ invitation });
    openInvitation(false);
  } else {
    const { hasMatch } = app.get();
    app.set({ isAtMenu: location.hash !== '#play' || !hasMatch, playback: null });
  }
  openLinkedDialog();
  practise();
}
