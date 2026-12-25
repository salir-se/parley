import { d } from '../../i18n';
import type { Text } from '../../i18n';
import type { BySide } from '../texts/common';

export const stackHints: BySide<readonly Text[]> = [
  [
    d({
      en: 'Ask what’s really going on. You find a clue.',
      sv: 'Fråga vad det egentligen handlar om. Du får en ledtråd.',
      ru: 'Спросите, в чём дело на самом деле. Вы получите подсказку.',
    }),
    d({
      en: 'Show what they’d win. You find a clue.',
      sv: 'Visa vad de tjänar på det. Du får en ledtråd.',
      ru: 'Покажите, что они выиграют. Вы получите подсказку.',
    }),
    d({
      en: 'Show that it works. That lowers their worries.',
      sv: 'Visa att det funkar. Det minskar deras oro.',
      ru: 'Покажите, что это работает. Так им спокойнее.',
    }),
    d({
      en: 'Name a price and how they’d pay.',
      sv: 'Föreslå ett pris och hur de betalar.',
      ru: 'Назовите цену и способ оплаты.',
    }),
    d({
      en: 'Ask them to sign. They answer on their turn.',
      sv: 'Be dem skriva på. De svarar i sitt drag.',
      ru: 'Попросите подписать. Ответят следующим ходом.',
    }),
  ],
  [
    d({
      en: 'Say what you need. You find a clue and they learn what matters.',
      sv: 'Säg vad du behöver. Du får en ledtråd och de förstår vad som är viktigt.',
      ru: 'Скажите, что вам нужно. Вы получите подсказку, а вас лучше поймут.',
    }),
    d({
      en: 'Look for costs nobody mentioned. You find a clue.',
      sv: 'Leta efter kostnader som ingen nämnt. Du får en ledtråd.',
      ru: 'Поищите расходы, о которых умолчали. Вы получите подсказку.',
    }),
    d({
      en: 'Ask to see it for yourself. That lowers your worries.',
      sv: 'Be att få se själv. Det minskar din oro.',
      ru: 'Попросите показать на деле. Так спокойнее.',
    }),
    d({
      en: 'Name a price and how you’d like to pay.',
      sv: 'Föreslå ett pris och hur du vill betala.',
      ru: 'Назовите цену и способ оплаты.',
    }),
    d({
      en: 'Ask them to sign. They answer on their turn.',
      sv: 'Be dem skriva på. De svarar i sitt drag.',
      ru: 'Попросите подписать. Ответят следующим ходом.',
    }),
  ],
];
export const text = {
  luckHint: d({
    en: 'You win these with clues and proof, and never know which one you’ll get. Each works once and can bring good or bad luck. Every clue you hold improves your odds by 8%.',
    sv: 'Du vinner dem med ledtrådar och bevis, och vet aldrig vilket du får. Varje kort funkar en gång och kan ge tur eller otur. Varje ledtråd du har höjer chansen med 8 %.',
    ru: 'Их дают за подсказки и факты, и заранее не узнать, какая достанется. Каждая работает один раз и приносит удачу или неудачу. Каждая ваша подсказка повышает шанс на 8%.',
  }),
  numbersChange: d({
    en: 'Your reply can change these numbers.',
    sv: 'Ditt svar kan ändra siffrorna.',
    ru: 'Ваш ответ может изменить эти числа.',
  }),
};
export const LUCK_CARDS = 6;
export const START_RATE = 90;
