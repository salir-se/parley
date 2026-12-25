// Every "what to say" page: the talks about the first situations, and the owner's scenarios.
import { newScenarios } from '../engine/new-scenarios';
import type { NewScenario } from '../engine/new-scenarios';
import { classicTalks } from './content';
import type { Localized, Talk, TalkGroup } from './content';
import { newTalks, toPage } from './new-talks';

/** What the reader can practise. A talk waits until its story is in the game. */
function practiceFor(scenario: NewScenario): Pick<Talk, 'kind' | 'story'> | null {
  switch (scenario.fit) {
    case 'story':
      return { story: scenario.story };
    case 'overlap':
      return { kind: scenario.situation };
    case 'page':
      return {};
    case 'waiting':
      return null;
  }
}
function toTalk(scenario: NewScenario): Talk[] {
  const texts = newTalks.find(({ id }) => id === scenario.id);
  const practice = practiceFor(scenario);
  return texts && practice
    ? [{ ...toPage(texts, scenario.slug), ...practice, group: scenario.category }]
    : [];
}

export const talks: readonly Talk[] = [
  ...classicTalks.map((talk): Talk => ({ ...talk, group: 'classic' })),
  ...newScenarios.flatMap(toTalk),
];

/** The groups in the order of the list, each with a card picture for its pages. */
export const talkGroups: Readonly<Record<TalkGroup, { name: Localized; picture: string }>> = {
  classic: { name: ['The classics', 'Klassikerna', 'Классика'], picture: 's0-0' },
  openDeal: {
    name: ['Is there a deal here?', 'Finns det en affär här?', 'А есть ли тут сделка?'],
    picture: 'b4-3', // open doors
  },
  decisionMakers: {
    name: ['Who gets a say?', 'Vem får vara med och bestämma?', 'Кто решает?'],
    picture: 's0-3', // a throne
  },
  proof: {
    name: ['What counts as proof?', 'Vad räknas som bevis?', 'Что считать доказательством?'],
    picture: 's2-0', // a telescope
  },
  value: {
    name: [
      'What is the customer really paying for?',
      'Vad betalar kunden egentligen för?',
      'За что клиент платит на самом деле?',
    ],
    picture: 's1-0', // a trophy
  },
  scope: {
    name: ['Where does the work end?', 'Var slutar jobbet?', 'Где кончается работа?'],
    picture: 'b4-9', // one more cherry on the cake
  },
  cost: {
    name: ['Who carries the cost?', 'Vem står för kostnaden?', 'Кто за это платит?'],
    picture: 'b1-6', // an iceberg
  },
  promises: {
    name: ['What can you promise?', 'Vad kan du lova?', 'Что можно обещать?'],
    picture: 'b2-6', // a sealed scroll
  },
  ethics: {
    name: ['Where do you draw the line?', 'Var går gränsen?', 'Где граница?'],
    picture: 's2-6', // an owl
  },
  repair: {
    name: ['When the deal goes wrong', 'När affären går snett', 'Когда всё пошло не так'],
    picture: 'b0-1', // a mended vase
  },
  relationship: {
    name: [
      'When the relationship changes',
      'När något förändras mellan er',
      'Когда отношения меняются',
    ],
    picture: 'b4-7', // two cups
  },
};
