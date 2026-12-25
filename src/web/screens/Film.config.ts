import type { Reaction } from '../../engine';
import { Reply } from '../../engine/codes';
import { d } from '../../i18n';

export const text = {
  replay: d({ en: 'Replay', sv: 'Repris', ru: 'Повтор' }),
  computers: d({
    en: 'Computer against computer',
    sv: 'Dator mot dator',
    ru: 'Компьютер против компьютера',
  }),
  exit: d({ en: 'Exit', sv: 'Stäng', ru: 'Выйти' }),
  disconnect: d({ en: 'Disconnect', sv: 'Koppla från', ru: 'Отключить' }),
  back: d({ en: 'Back', sv: 'Tillbaka', ru: 'Назад' }),
  play: d({ en: 'Play', sv: 'Spela', ru: 'Пуск' }),
  pause: d({ en: 'Pause', sv: 'Paus', ru: 'Пауза' }),
  next: d({ en: 'Next', sv: 'Nästa', ru: 'Дальше' }),
  reconnect: d({
    en: 'Reconnect to continue.',
    sv: 'Anslut för att fortsätta.',
    ru: 'Подключитесь для продолжения.',
  }),
  replayFromHere: d({
    en: 'Replay from this turn',
    sv: 'Spela från detta drag',
    ru: 'Переиграть с этого хода',
  }),
  goldMarks: d({
    en: 'Gold marks turning points',
    sv: 'Guld markerar vändpunkter',
    ru: 'Золотым отмечены поворотные моменты',
  }),
  strategyNote: d({ en: 'Strategy note', sv: 'Strategitips', ru: 'Разбор хода' }),
  sameCard: d({
    en: 'Same card, different reactions. Changes shown before events.',
    sv: 'Samma kort, olika svar. Ändringar före händelser.',
    ru: 'Та же карта, разные реакции. Изменения до событий.',
  }),
  turningPoints: d({ en: 'Turning points', sv: 'Vändpunkter', ru: 'Поворотные моменты' }),
  backToLeaderboard: d({ en: 'Back to leaderboard', sv: 'Till topplistan', ru: 'К рейтингу' }),
  matchFilm: d({ en: 'Match film', sv: 'Matchfilm', ru: 'Запись игры' }),
};
export const exampleName = d({
  en: 'Luma · Guided replay',
  sv: 'Luma · Guidad repris',
  ru: 'Luma · Учебный разбор',
});
export const gptName = d({ en: 'GPT-5.4 mini', sv: 'GPT-5.4 mini', ru: 'GPT-5.4 mini' });
export const REPLIES: readonly Reaction[] = [Reply.pushBack, Reply.listen, Reply.playSafe];
