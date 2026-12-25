// The address sets the language, and some addresses open something: an invitation, the help…
import { LANGUAGES, setLanguage } from '#i18n';
import type { Language } from '#i18n';
import { stories } from '#engine';
import { SELLER } from '#engine/codes';
import { app, invitedTo, openDialog } from './app';
import { startMatch } from './match';
import { DEFAULT_ROUNDS, Mode } from './modes';
import { storyToPractise } from './progress';
import { savedLanguage, saveLanguage } from './storage';
import type { Dialog } from './types';
import { ALL_BOARDS } from './watching';

const languageIn = (path: string): Language | undefined =>
  LANGUAGES.find((language) => path.replace(/^\/|\/$/g, '') === language);
const addressIn = (language: Language): string => `/${language}${location.search}${location.hash}`;

/**
 * Each page has the texts of one language only. The server picks it from the address, and for a
 * bare address from the browser. Returns false when the player chose another language earlier, and
 * the browser is on its way to that page.
 */
export function chooseLanguage(): boolean {
  const page = LANGUAGES.find((language) => language === document.documentElement.lang) ?? 'en';
  if (!languageIn(location.pathname)) {
    const wanted = LANGUAGES[savedLanguage() ?? -1] ?? page;
    if (wanted !== page) {
      location.replace(addressIn(wanted));
      return false;
    }
    history.replaceState(null, '', addressIn(page));
  }
  setLanguage(page);
  return true;
}
/** Opens the page in another language. The match goes on there, because the tab has saved it. */
export function changeLanguage(language: Language): void {
  saveLanguage(LANGUAGES.indexOf(language));
  if (language === languageIn(location.pathname)) {
    app.set({ dialog: null });
  } else {
    location.replace(addressIn(language));
  }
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

/**
 * Links from the "what to say" pages open one story, or the easiest unplayed story about a
 * situation.
 */
function linkedStory(): number | undefined {
  const [, target, number] = /^#(practice|story)=(\d+)$/.exec(location.hash) ?? [];
  if (target === 'story') {
    return stories[Number(number)] && Number(number);
  }
  return target === 'practice' ? storyToPractise(Number(number)) : undefined;
}
function practise(): void {
  const story = linkedStory();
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
