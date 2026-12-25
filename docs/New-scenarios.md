# Fifty new scenarios: the plan

**Status, 25 December 2026.** Batch 1 is in the game: P01, P05, P08, P11, P15, P19, P39, P41, P46 and P47 are stories 54–63, with four new rules. These ten, the 11 pages and the 9 overlaps also have a what-to-say page. The other 20 wait for batches 2 and 3. The rest of this page is the plan as it was approved.

**In short**

- **30** work as a talk to play, **11** are better as a page to read, and **9** repeat a situation the game already has.
- **6** new rules cover all 30. Each is one more situation, like the 14 we have.
- Start with **10 scenarios and 4 rules**. In a simulation, all four rules made the mistake lose more often.

`src/engine/new-scenarios.ts` says where each scenario is used. The page texts are in `src/pages/new-talks.ts`, and the words of the stories in `src/web/texts/own-stories.ts`.

## All 50

“Game” means it can be played. “Page” means a what-to-say page only. “Overlap” names the situation it repeats: use it as an extra page or story there, without a new rule.

| ID | Title | What it teaches | Rule | Level | Fit |
| --- | --- | --- | --- | --- | --- |
| P01 | The third quote | Find the part that is still open | Ask twice | Medium | game |
| P02 | Just send prices | Ask one good question, then answer by email | In a rush (already there) | Easy | overlap: In a rush |
| P03 | A free blueprint | Show a sample, sell the plan | Don’t nod along | Easy | game |
| P04 | We can build it | Praise what they built, then show what you add | A rival offer (already there) | Medium | overlap: A rival offer |
| P05 | The wrong purchase | Find the real problem before you sell | Ask twice | Easy | game |
| P06 | The closed door | Help your contact, don’t go behind their back | – | Medium | page |
| P07 | Two bosses, one order | Hear both sides before you suggest a plan | Ask twice | Hard | game |
| P08 | The disappearing sponsor | Ask the new boss what matters now | Ask twice | Hard | game |
| P09 | The job at risk | Take the fear seriously, promise nothing you can’t | – | Hard | page |
| P10 | Different pockets | Find out who gains and who can pay | The middleman (already there) | Hard | overlap: The middleman |
| P11 | The endless trial | Remove what blocks the test | Ask, then prove | Easy | game |
| P12 | The moving finish line | Ask what the new test is for | Ask, then prove | Hard | game |
| P13 | The missing baseline | Agree what to compare, then measure | Ask, then prove | Hard | game |
| P14 | The star operator | Let a normal person try it | Ask, then prove | Hard | game |
| P15 | The misleading average | Look at the misses that hurt most | Ask, then prove | Hard | game |
| P16 | Savings nobody can spend | Ask what the saved time is worth | Bargain hunter (already there) | Medium | overlap: Bargain hunter |
| P17 | Already included | Test the gap, or tell them to keep what they have | A rival offer (already there) | Medium | overlap: A rival offer |
| P18 | The sunk investment | Keep what works, add one piece | Start small | Medium | game |
| P19 | The popularity contest | Sell the smallest thing that does the job | Start small | Easy | game |
| P20 | The value of nothing happening | Show what you really did, admit what you can’t know | Same discount again (already there) | Hard | overlap: Same discount again |
| P21 | One tiny extra | Swap the extra or price it | Don’t nod along | Easy | game |
| P22 | What does “done” mean? | Agree who decides and how many rounds | Don’t nod along | Medium | game |
| P23 | The missing handoff | Say what you forgot while it can be fixed | Tell early | Medium | game |
| P24 | The unfinished feature | Don’t promise what isn’t built | Don’t nod along | Hard | game |
| P25 | The blank cheque | Look first, then price | Start small | Hard | game |
| P26 | The 90-day wait | Don’t be the customer’s bank | Get paid first | Medium | game |
| P27 | Paid only on results | Get paid for what you control | Get paid first | Hard | game |
| P28 | The uncertain guest list | Split the sure part from the maybe | Get paid first | Medium | game |
| P29 | The empty calendar | Time on hold costs money | Get paid first | Hard | game |
| P30 | The runaway bill | Check that the limit really works | Worried buyer (already there) | Hard | overlap: Worried buyer |
| P31 | Exclusive in town | Promise only what they are afraid to lose | Don’t nod along | Hard | game |
| P32 | The price promise | Compare only orders that are alike | Don’t nod along | Hard | game |
| P33 | Who owns the recipe? | Ask why they want to own it | – | Hard | page |
| P34 | The surprise endorsement | Say what is true, nothing bigger | – | Easy | page |
| P35 | The architect they came for | Promise key moments, not every minute | Don’t nod along | Hard | game |
| P36 | Off the record | Keep other customers’ secrets | – | Medium | page |
| P37 | The uncomfortable reference | Let the old customer choose, show the way out | – | Hard | page |
| P38 | A better number | Never round up a result | – | Medium | page |
| P39 | The inconvenient finding | Tell them about the problem first | Tell early | Hard | game |
| P40 | The review bargain | Fix the problem, leave the review alone | – | Easy | page |
| P41 | Your mistake on the quote | Own the mistake early | Tell early | Medium | game |
| P42 | The promise you inherited | Take the claim seriously, then check it | Overcharged customer (already there) | Hard | overlap: Overcharged customer |
| P43 | Their delay, your deadline | Plan around the day that matters | Busy crew (already there) | Hard | overlap: Busy crew |
| P44 | The public blame game | Own your part, not all of it | – | Hard | page |
| P45 | The fix that failed | Test the moment when it breaks | Ask, then prove | Hard | game |
| P46 | The honest downgrade | Suggest a smaller deal | Start small | Medium | game |
| P47 | The nationwide rollout | Try the hardest place before all places | Start small | Hard | game |
| P48 | Same rooms, higher bill | Explain the rise and give a choice | – | Medium | page |
| P49 | The customer who wants to leave | Help them leave well | – | Hard | page |
| P50 | The comeback call | Help for three weeks, not a year | Start small | Hard | game |

### Why some stay out of the game

- **Right and wrong (P36, P37, P38, P40).** The right move is to say no or tell the truth. A game that pays points for a signed deal would teach the opposite. P39 is the exception: telling the buyer about the problem is a move you can play.
- **Repair (P44).** The right move is to refuse blame that isn’t yours. No card says that. P41, P45 and P23 can be played, because owning up early or testing better leads to a deal.
- **People and contracts (P06, P09, P33, P34, P48, P49).** Our cards can’t say “I won’t call your boss”, and P49 has nothing left to sell.

## The six new rules

Every rule works like today’s: the card shows the cost before you play it. Doing it right adds no bonus. You simply avoid the cost.

All six go in `storyTwist()` in `src/engine/card-effects.ts`, with start values in `applySituation()` in `src/engine/scenarios.ts`. **None needs new saved state.** They read the talk so far, so replays keep working. The numbers are the ones from the simulation.

| Rule | What the player sees | The mistake costs | The right habit | How the engine knows |
| --- | --- | --- | --- | --- |
| **Ask twice** (`askTwice`) | The first answer is rarely the whole story. Ask twice before you name a price. | Price or Sign after fewer than two questions: Maya’s trust −18 | Two questions first, then no cost | Counts your cards with `isQuestion()` |
| **Ask, then prove** (`askThenProve`) | Ask what the test must show before you show anything. | Proof before any question: her trust −16, her risk +12 | One question first, then proof works as usual | `hasAsked` |
| **Start small** (`startSmall`) | Offer to start small. All at once is too much for her. | Price or Sign with “pay for the year now”: her trust −10, her risk +18 | Choose “start small” | The payment choice, `term` |
| **Get paid first** (`getPaidFirst`) | Don’t carry her costs. Agree on payment now. | Price or Sign with “start small”: your risk +10 | Choose “pay for the year now” | The payment choice, `term` |
| **Don’t nod along** (`dontNodAlong`) | When she asks for more, “I hear you” sounds like a yes. | “I hear you” after her Price or Sign card: your risk +10 | Push back or play it safe | Her last card and your reply |
| **Tell early** (`tellEarly`) | You know something she doesn’t. Show it in your first two turns. | Price or Sign before your proof, or first proof on turn three or later: her trust −20 | Show proof in your first or second turn | `hasShown(Kind.proof)` and the turn number |

Who uses what:

- **Ask twice:** P01, P05, P07, P08
- **Ask, then prove:** P11, P12, P13, P14, P15, P45
- **Start small:** P18, P19, P25, P46, P47, P50
- **Get paid first:** P26, P27, P28, P29
- **Don’t nod along:** P03, P21, P22, P24, P31, P32, P35
- **Tell early:** P23, P39, P41

“Get paid first” is the closest to an old rule. “Big order later” only punishes a *discount* without payment. This one punishes carrying the cost at any price.

## Did the rules work?

A temporary simulation played five-round matches against the computer’s Maya, 4,500 for each number, always from the same random seeds. The numbers show how often the talk ended well.

- **Habit:** the seller does the right thing.
- **Mistake:** the seller falls for the tempting mistake.
- **Mistake, rule off:** the same bad play without the new rule. The gap to “mistake” is what the rule itself does.
- **Average:** today’s computer seller, which knows nothing about the new rules.

| Rule | Level | Habit | Mistake | Mistake, rule off | Average |
| --- | --- | --- | --- | --- | --- |
| Ask twice | Easy | 94% | 90% | 97% | 96% |
| | Medium | 84% | 77% | 84% | 87% |
| | Hard | 69% | 53% | 62% | 71% |
| Ask, then prove | Easy | 98% | 92% | 97% | 97% |
| | Medium | 88% | 82% | 89% | 87% |
| | Hard | 76% | 55% | 75% | 74% |
| Start small | Easy | 97% | 88% | 98% | 92% |
| | Medium | 88% | 79% | 90% | 84% |
| | Hard | 74% | 67% | 78% | 71% |
| Tell early | Easy | 97% | 94% | 97% | 97% |
| | Medium | 88% | 78% | 85% | 89% |
| | Hard | 72% | 52% | 63% | 72% |
| *Get paid first* | Easy | 98% | 89% | 97% | 94% |
| | Medium | 90% | 76% | 88% | 83% |
| | Hard | 77% | 61% | 74% | 69% |
| *Don’t nod along* | Easy | 97% | 86% | 94% | 95% |
| | Medium | 89% | 66% | 79% | 85% |
| | Hard | 75% | 43% | 57% | 70% |

The last two rules are not in the first batch.

For comparison, today’s 54 stories gave the average seller 95% easy, 85% medium and 72% hard in the same kind of run. That is a little below the 96, 89 and 77 we usually quote, so compare the table with 95, 85 and 72.

Start values used (easy, medium, hard). Everything else is as in a normal story, including the price limits:

| Rule | Start values |
| --- | --- |
| Ask twice | Maya’s trust 52, 50, 47 |
| Ask, then prove | Maya’s trust 48, 42, 38. Her risk 42, 45, 47 |
| Start small | Maya’s trust 47, 43, 40. Her risk 43, 45, 47. Her risk limit 55 or 62, on hard 48 or 55 |
| Tell early | Maya’s trust 47, 43, 41 |
| Get paid first | Alex’s risk 32, 33, 34 |
| Don’t nod along | Alex’s risk 32, 32, 33 |

### What did not work

- **“Start small” did nothing at first.** With the rule on the Price card only, the mistake won as often as the habit. It works now that it also covers Sign and Maya starts with less trust. It is still the weakest rule on hard: 74% against 67%.
- **“Ask twice” has a price.** The second question uses a turn. The habit beats the mistake, but the average computer seller does slightly better than our simple habit player at every level (96, 87 and 71 against 94, 84 and 69). Check this one with real players.
- **Easy levels forgive a lot.** “Tell early” and “Ask twice” cost only 3 to 4 points there. That suits beginners, but the lesson has to come from the warning, not from losing.
- **“Don’t nod along” is harsh on hard.** The mistake wins only 43%. Even without the rule, saying “I hear you” to every price is weak play (57%). Soften it before batch 2.
- **“Get paid first” is hard on an average seller,** who trails the habit by 4 to 8 points. Today’s computer picks a payment plan by its own secret wish, so it often walks into the trap.

The simulation tests the rules, not the fun. The computer’s Maya doesn’t know the new stories, and nobody has played them yet.

## What to build first

**Batch 1: 10 scenarios, 4 rules.** It has your five favourites (P01, P05, P15, P39, P46), three easy, three medium and four hard talks, and four habits the game doesn’t teach today.

| Rule | Easy | Medium | Hard |
| --- | --- | --- | --- |
| Ask twice | P05 | P01 | P08 |
| Start small | P19 | P46 | P47 |
| Ask, then prove | P11 | | P15 |
| Tell early | | P41 | P39 |

**Batch 2: 11 scenarios, 2 rules.** Don’t nod along (P03, P21, P22, P24, P31, P32, P35) and Get paid first (P26, P27, P28, P29), after softening the first one.

**Batch 3: 9 more stories for the batch 1 rules.** P07, P12, P13, P14, P18, P23, P25, P45, P50. No new rules.

**Pages: any time.** All 50 can become what-to-say pages without touching the game. The 11 page-only scenarios need a page without the “Practise this talk” button.

### What the wiring needs

- **An opening line for each story.** Today the special opening line belongs to the situation (`src/web/words.js`). The new ones belong to the story. The same goes for the warning and the lesson.
- **A few more words for each story.** Cards like “The test shows…” use a product, a result and a yearly price. Your scenarios don’t have those, and I didn’t make any up. Give each new story its own lines, as the first three stories have.
- **The payment words.** “Pay for the year now” sounds odd for a party or a sign. These stories need “Pay up front” and “Start small”.
- **Numbers in the texts and tests.** The game says 14 situations and 54 stories in the rules, the pages and `tests/stories.test.ts`, which also expects 18 stories for each level and every level in each situation. “Tell early” has no easy scenario, and “Ask, then prove” has no medium one.
- **New stories go last** in `story-list.ts`, because old links and replays use their place in the list.

## English lines I’d change

I kept your English as it is. These lines may be too hard for an 11-year-old:

| ID | Now | Suggestion |
| --- | --- | --- |
| P01 | …or decline the courtesy bid. | …or say no to a quote that’s only for show. |
| P10 | Get the beneficiary into the funding decision with a specific cost to review. | Bring in the team that gains, and show them what one return costs. |
| P15 | An average hides the cost of the worst misses. | An average can hide the misses that hurt most. |
| P20 | Use documented interventions and acknowledge uncertainty about what would have happened otherwise. | Show what you really fixed. Admit that nobody knows what would have happened without you. |
| P22 | I’ll price two rounds of consolidated changes. | I’ll price two rounds, with everyone’s changes in one list. |
| P27 | Define the accepted deliverable and how any sale bonus is earned and verified. | Agree what counts as a finished job, and how you earn and check the bonus. |
| P31 | Narrow exclusivity to the competition the buyer actually fears. | Promise only what the buyer is really worried about. |
| P33 | Find out whether the buyer needs continuity, exclusivity or ownership. | Ask if they want a safe supply, to be the only one, or to own it. |
| P46 | A smaller sustainable order may serve both sides better. | A smaller order that lasts can be better for both of you. |
| P47 | Check the local cost of adoption before scaling a successful pilot. A mandate can hide extra work. | Check what it costs the people there before you do it everywhere. An order from the boss can hide extra work. |

The Swedish and Russian already use the simpler meaning.

These don’t match how the game works:

- **P05:** the good ending is *not* selling the oven, but the game needs a signed deal. See question 1.
- **P01:** saying no is a good ending in your text. In the game, walking away scores only when no price fits. The playable version should be about winning the dinner order.
- **P08 and P46:** cancelling can be right in your text. The playable version should be about the smaller or changed deal.

## Questions, all answered with the recommendation

1. **May the deal be something smaller than what the buyer asked for?** In P05 you would sell a packing trial, not an oven. *I recommend yes. That is the point of the story.*
2. **Should the nine overlaps become new stories in the old situations, or only pages?** *I recommend pages now. The game gets more from new habits than from repeats.*
3. **Is it fine that right-and-wrong scenarios (P36, P37, P38, P40) are pages only?** *I recommend yes. Being honest shouldn’t be a way to score points.*
