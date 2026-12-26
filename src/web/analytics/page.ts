// Statistics for the pages around the game: the talks, the film and the privacy page.
// The build makes this a script of its own.
import type { Language } from '#i18n';
import { countVisit } from './connect-service';

/** "/sv/learn/silent-buyer" is the page "learn/silent-buyer" in Swedish. */
const page = location.pathname.replace(/^\/[a-z]{2}\//, '');
countVisit({ page, language: document.documentElement.lang as Language, delay: 0 });
