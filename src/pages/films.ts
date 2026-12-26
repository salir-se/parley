// Our films, shown from YouTube.
import type { Localized } from './content';
import { theQuestion } from './first-film';
import { littleGame, tooExpensive, whatWouldYouSay } from './short-films';

export interface FilmLine {
  /** Seconds from the start of the film. */
  from: number;
  to: number;
  text: Localized;
  /** Said by the customer. */
  isQuote?: true;
  startsParagraph?: true;
}

export interface Film {
  /** Names its cover, film-<key>.webp, and its place on the film page. */
  key: string;
  /** The part after "watch?v=" in its YouTube address. */
  youtubeId: string;
  date: string;
  seconds: number;
  /** The what-to-say pages that show it, by slug. */
  talks: readonly string[];
  title: Localized;
  description: Localized;
  coverAlt: Localized;
  lines: readonly FilmLine[];
}

/** On the film page, the first one is the big one. */
export const films = [theQuestion, whatWouldYouSay, littleGame, tooExpensive] as const;

export const filmTexts = {
  all: ['Watch our films', 'Se våra filmer', 'Наши фильмы'],
  shorts: ['Three short ones', 'Tre korta', 'Три коротких'],
  watch: ['Watch the film', 'Se filmen', 'Смотреть фильм'],
  note: [
    'Films play from YouTube. Nothing is loaded from there until you press play.',
    'Filmerna spelas från YouTube. Inget laddas därifrån förrän du trycker på play.',
    'Фильмы идут с YouTube. Пока вы не нажмёте на воспроизведение, оттуда ничего не загружается.',
  ],
  play: ['Now try it yourself', 'Prova själv nu', 'Теперь попробуйте сами'],
  words: ['The film in words', 'Filmen i text', 'Текст фильма'],
  story: ['The story in words', 'Berättelsen i text', 'История в тексте'],
  madeUp: [
    'The stories and the people in them are made up.',
    'Berättelserna och personerna i dem är påhittade.',
    'Истории и их герои вымышлены.',
  ],
} as const satisfies Record<string, Localized>;
