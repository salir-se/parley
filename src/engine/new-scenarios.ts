// Fifty scenarios waiting to join the game. Nothing imports them yet: see docs/New-scenarios.md.
// Their texts are in src/pages/new-talks.ts.
import { EASY, HARD, MEDIUM } from './codes';
import {
  AGAIN,
  BARGAIN,
  MIDDLEMAN,
  OVERCHARGED,
  RIVAL,
  RUSHED,
  STRETCHED,
  WORRIED,
} from './situations';
import type { Level } from './types';

/** The new game rules. Each one is a new situation when it joins the game. */
export const NEW_RULES = [
  /** One question isn't enough. Ask two before a price or a signature. */
  'askTwice',
  /** Ask what counts before you show proof. */
  'askThenProve',
  /** Paying for everything at once scares Maya. */
  'startSmall',
  /** Starting small leaves Alex with the bill. */
  'getPaidFirst',
  /** "I hear you" sounds like a yes when Maya names a price or asks to sign. */
  'dontNodAlong',
  /** Bad news gets worse the longer Alex waits. */
  'tellEarly',
] as const;

export type NewRule = (typeof NEW_RULES)[number];

export type Category =
  | 'openDeal'
  | 'decisionMakers'
  | 'proof'
  | 'value'
  | 'scope'
  | 'cost'
  | 'promises'
  | 'ethics'
  | 'repair'
  | 'relationship';

export type ScenarioId = `P${number}`;

/** Where a scenario belongs: a new talk to play, a page to read, or a situation the game has. */
export type Fit =
  { fit: 'game'; rule: NewRule } | { fit: 'page' } | { fit: 'overlap'; situation: number };

export type NewScenario = Fit & {
  id: ScenarioId;
  slug: string;
  category: Category;
  level: Level;
};

export const newScenarios: readonly NewScenario[] = [
  {
    id: 'P01',
    slug: 'the-third-quote',
    category: 'openDeal',
    level: MEDIUM,
    fit: 'game',
    rule: 'askTwice',
  },
  {
    id: 'P02',
    slug: 'just-send-prices',
    category: 'openDeal',
    level: EASY,
    fit: 'overlap',
    situation: RUSHED,
  },
  {
    id: 'P03',
    slug: 'a-free-blueprint',
    category: 'openDeal',
    level: EASY,
    fit: 'game',
    rule: 'dontNodAlong',
  },
  {
    id: 'P04',
    slug: 'we-can-build-it',
    category: 'openDeal',
    level: MEDIUM,
    fit: 'overlap',
    situation: RIVAL,
  },
  {
    id: 'P05',
    slug: 'the-wrong-purchase',
    category: 'openDeal',
    level: EASY,
    fit: 'game',
    rule: 'askTwice',
  },
  { id: 'P06', slug: 'the-closed-door', category: 'decisionMakers', level: MEDIUM, fit: 'page' },
  {
    id: 'P07',
    slug: 'two-bosses-one-order',
    category: 'decisionMakers',
    level: HARD,
    fit: 'game',
    rule: 'askTwice',
  },
  {
    id: 'P08',
    slug: 'the-disappearing-sponsor',
    category: 'decisionMakers',
    level: HARD,
    fit: 'game',
    rule: 'askTwice',
  },
  { id: 'P09', slug: 'the-job-at-risk', category: 'decisionMakers', level: HARD, fit: 'page' },
  {
    id: 'P10',
    slug: 'different-pockets',
    category: 'decisionMakers',
    level: HARD,
    fit: 'overlap',
    situation: MIDDLEMAN,
  },
  {
    id: 'P11',
    slug: 'the-endless-trial',
    category: 'proof',
    level: EASY,
    fit: 'game',
    rule: 'askThenProve',
  },
  {
    id: 'P12',
    slug: 'the-moving-finish-line',
    category: 'proof',
    level: HARD,
    fit: 'game',
    rule: 'askThenProve',
  },
  {
    id: 'P13',
    slug: 'the-missing-baseline',
    category: 'proof',
    level: HARD,
    fit: 'game',
    rule: 'askThenProve',
  },
  {
    id: 'P14',
    slug: 'the-star-operator',
    category: 'proof',
    level: HARD,
    fit: 'game',
    rule: 'askThenProve',
  },
  {
    id: 'P15',
    slug: 'the-misleading-average',
    category: 'proof',
    level: HARD,
    fit: 'game',
    rule: 'askThenProve',
  },
  {
    id: 'P16',
    slug: 'savings-nobody-can-spend',
    category: 'value',
    level: MEDIUM,
    fit: 'overlap',
    situation: BARGAIN,
  },
  {
    id: 'P17',
    slug: 'already-included',
    category: 'value',
    level: MEDIUM,
    fit: 'overlap',
    situation: RIVAL,
  },
  {
    id: 'P18',
    slug: 'the-sunk-investment',
    category: 'value',
    level: MEDIUM,
    fit: 'game',
    rule: 'startSmall',
  },
  {
    id: 'P19',
    slug: 'the-popularity-contest',
    category: 'value',
    level: EASY,
    fit: 'game',
    rule: 'startSmall',
  },
  {
    id: 'P20',
    slug: 'the-value-of-nothing-happening',
    category: 'value',
    level: HARD,
    fit: 'overlap',
    situation: AGAIN,
  },
  {
    id: 'P21',
    slug: 'one-tiny-extra',
    category: 'scope',
    level: EASY,
    fit: 'game',
    rule: 'dontNodAlong',
  },
  {
    id: 'P22',
    slug: 'what-does-done-mean',
    category: 'scope',
    level: MEDIUM,
    fit: 'game',
    rule: 'dontNodAlong',
  },
  {
    id: 'P23',
    slug: 'the-missing-handoff',
    category: 'scope',
    level: MEDIUM,
    fit: 'game',
    rule: 'tellEarly',
  },
  {
    id: 'P24',
    slug: 'the-unfinished-feature',
    category: 'scope',
    level: HARD,
    fit: 'game',
    rule: 'dontNodAlong',
  },
  {
    id: 'P25',
    slug: 'the-blank-cheque',
    category: 'scope',
    level: HARD,
    fit: 'game',
    rule: 'startSmall',
  },
  {
    id: 'P26',
    slug: 'the-90-day-wait',
    category: 'cost',
    level: MEDIUM,
    fit: 'game',
    rule: 'getPaidFirst',
  },
  {
    id: 'P27',
    slug: 'paid-only-on-results',
    category: 'cost',
    level: HARD,
    fit: 'game',
    rule: 'getPaidFirst',
  },
  {
    id: 'P28',
    slug: 'the-uncertain-guest-list',
    category: 'cost',
    level: MEDIUM,
    fit: 'game',
    rule: 'getPaidFirst',
  },
  {
    id: 'P29',
    slug: 'the-empty-calendar',
    category: 'cost',
    level: HARD,
    fit: 'game',
    rule: 'getPaidFirst',
  },
  {
    id: 'P30',
    slug: 'the-runaway-bill',
    category: 'cost',
    level: HARD,
    fit: 'overlap',
    situation: WORRIED,
  },
  {
    id: 'P31',
    slug: 'exclusive-in-town',
    category: 'promises',
    level: HARD,
    fit: 'game',
    rule: 'dontNodAlong',
  },
  {
    id: 'P32',
    slug: 'the-price-promise',
    category: 'promises',
    level: HARD,
    fit: 'game',
    rule: 'dontNodAlong',
  },
  { id: 'P33', slug: 'who-owns-the-recipe', category: 'promises', level: HARD, fit: 'page' },
  { id: 'P34', slug: 'the-surprise-endorsement', category: 'promises', level: EASY, fit: 'page' },
  {
    id: 'P35',
    slug: 'the-architect-they-came-for',
    category: 'promises',
    level: HARD,
    fit: 'game',
    rule: 'dontNodAlong',
  },
  { id: 'P36', slug: 'off-the-record', category: 'ethics', level: MEDIUM, fit: 'page' },
  { id: 'P37', slug: 'the-uncomfortable-reference', category: 'ethics', level: HARD, fit: 'page' },
  { id: 'P38', slug: 'a-better-number', category: 'ethics', level: MEDIUM, fit: 'page' },
  {
    id: 'P39',
    slug: 'the-inconvenient-finding',
    category: 'ethics',
    level: HARD,
    fit: 'game',
    rule: 'tellEarly',
  },
  { id: 'P40', slug: 'the-review-bargain', category: 'ethics', level: EASY, fit: 'page' },
  {
    id: 'P41',
    slug: 'your-mistake-on-the-quote',
    category: 'repair',
    level: MEDIUM,
    fit: 'game',
    rule: 'tellEarly',
  },
  {
    id: 'P42',
    slug: 'the-promise-you-inherited',
    category: 'repair',
    level: HARD,
    fit: 'overlap',
    situation: OVERCHARGED,
  },
  {
    id: 'P43',
    slug: 'their-delay-your-deadline',
    category: 'repair',
    level: HARD,
    fit: 'overlap',
    situation: STRETCHED,
  },
  { id: 'P44', slug: 'the-public-blame-game', category: 'repair', level: HARD, fit: 'page' },
  {
    id: 'P45',
    slug: 'the-fix-that-failed',
    category: 'repair',
    level: HARD,
    fit: 'game',
    rule: 'askThenProve',
  },
  {
    id: 'P46',
    slug: 'the-honest-downgrade',
    category: 'relationship',
    level: MEDIUM,
    fit: 'game',
    rule: 'startSmall',
  },
  {
    id: 'P47',
    slug: 'the-nationwide-rollout',
    category: 'relationship',
    level: HARD,
    fit: 'game',
    rule: 'startSmall',
  },
  {
    id: 'P48',
    slug: 'same-rooms-higher-bill',
    category: 'relationship',
    level: MEDIUM,
    fit: 'page',
  },
  {
    id: 'P49',
    slug: 'the-customer-who-wants-to-leave',
    category: 'relationship',
    level: HARD,
    fit: 'page',
  },
  {
    id: 'P50',
    slug: 'the-comeback-call',
    category: 'relationship',
    level: HARD,
    fit: 'game',
    rule: 'startSmall',
  },
];
