<!-- Written by `bun run dashboard` from infra/posthog/dashboard.yaml. Change that file instead. -->

# The dashboard

“Parley: how people play” is our dashboard in PostHog. Parley should be easy to start, fun to finish, and teach people something they use in a real talk. This dashboard shows where that goes wrong, so we know what to improve next.

It covers the last 30 days. [Statistics](Analytics.md) explains how the numbers are collected.

## Goals

- **Get visitors to play.** Somebody who reads the start screen and leaves has learned nothing. This is the first place we lose people.
- **Keep players to the end.** The result and the replay at the end are where a match turns into a lesson.
- **Teach something.** Parley promises that planning ahead makes better deals. We want to see whether it does.
- **Show what else there is.** The film, the what-to-say pages and the help only work if people find them.

## On the screen

The most important question comes first. From top to bottom, and left to right:

1. What visitors do each day · From visit to finished match
2. Stories people give up on · The turn where people stop
3. Does What if? help? · How matches end
4. Time and reading depth per page · Most visited pages
5. Parts of the game people open · Links people follow · Where visitors come from

## Goal: get visitors to play

Somebody who reads the start screen and leaves has learned nothing. This is the first place we lose people.

### What visitors do each day

**Is Parley growing, and do more visitors mean more matches?** (Lines per day)

- **Why it's here:** It comes first because it tells us whether something changed at all. The other charts tell us what.
- **What to do with it:** If visitors go up but matches don't, look at the start screen. If everything drops on one day, check that the site and the counting still work.

### From visit to finished match

**At which step do we lose most people?** (Steps)

- **Why it's here:** It shows the whole way through the game in four steps, so we fix the biggest loss first.
- **What to do with it:** Work on the step with the biggest drop. The first is the start screen, the second is the story and the first turns, and the last is the length of a match.
- **Good to know:** All four steps have to happen on the same day.

### Where visitors come from

**Which sites and searches bring visitors?** (Bars)

- **Why it's here:** It shows where sharing Parley pays off.
- **What to do with it:** Share more in the places that work, and stop spending time on the others.
- **Good to know:** “$direct” means the address was typed, or the app that opened it didn't say where it came from.

## Goal: keep players to the end

The result and the replay at the end are where a match turns into a lesson.

### Stories people give up on

**Which stories are too hard, too long or unclear?** (Table)

- **Why it's here:** There are many stories, and nobody can test them all by hand every week. This one points to the few that need work.
- **What to do with it:** Play the story at the top of the list yourself. Then make its texts clearer or its level easier.
- **Good to know:** A match that is finished on a later visit counts as given up. Wait for about 20 matches of a story before changing it.

### The turn where people stop

**Do people leave because they don't understand the game, or because it takes too long?** (Table)

- **Why it's here:** Leaving on turn 1 and leaving on turn 8 need opposite repairs, and the list of stories can't tell them apart.
- **What to do with it:** If many stop on turns 0 to 2, improve the first explanation. If many stop late, make matches shorter or livelier.
- **Good to know:** 0 means nobody played a card. Matches from before 26 December 2026 always show 0, because turns weren't counted yet.

## Goal: teach something

Parley promises that planning ahead makes better deals. We want to see whether it does.

### Does What if? help?

**Do players who plan ahead close more deals?** (Table)

- **Why it's here:** Planning your moves is the main thing Parley teaches. This is the closest we get to seeing that it works.
- **What to do with it:** If planners don't do better, What if? is hard to use or gives poor advice. If hardly anybody uses it, make it easier to find.
- **Good to know:** A difference can also mean that keener players use it, so it is a hint and not a proof.

### How matches end

**Is the game fair, and which mistake do players make most?** (Pie)

- **Why it's here:** A game that is always won or always lost teaches nothing. The kind of loss shows what players still find difficult.
- **What to do with it:** If nearly all matches end in one way, change the difficulty. If one kind of loss leads, explain that rule better.
- **Good to know:** Matches where AI plays AI are included here.

## Goal: show what else there is

The film, the what-to-say pages and the help only work if people find them.

### Time and reading depth per page

**Do people read our pages, or leave at once?** (Table)

- **Why it's here:** A visit alone says nothing about whether the page helped. Time and scrolling do.
- **What to do with it:** If a page has many visits but little reading, rewrite its first lines. If it is read to the end, link to it from more places.
- **Good to know:** These are the numbers of the middle visitor. Half stay longer, half shorter.

### Most visited pages

**Which sales situations do people look for?** (Bars)

- **Why it's here:** It shows what people need help with, in their own choice of page.
- **What to do with it:** Write more stories and pages about the subjects at the top.

### Parts of the game people open

**Which screens and dialogs are used, and which are never found?** (Bars)

- **Why it's here:** Every part costs work to keep in three languages. Parts nobody opens are hidden too well or not needed.
- **What to do with it:** Make a useful part easier to find, or remove it. If help is opened very often, the game itself isn't clear enough.

### Links people follow

**Do our pages lead people into the game, and do they visit Salir?** (Bars)

- **Why it's here:** The pages around the game exist to bring people to it. The links to Salir, GitHub and the fika button show interest in us.
- **What to do with it:** If a link is rarely followed, change its words or its place.

## Before you trust a number

- **Few visitors:** with fewer than about 100 visitors, one person can change a chart. Look for big differences.
- **Missing visitors:** ad blockers, “Do Not Track” and the box on the privacy page stop the counting. So does leaving the game within about three seconds. Compare numbers with each other, not with reality.
- **One person, many days:** without cookies, somebody who returns tomorrow is a new visitor. We can’t see how many come back, and we chose that.
- **A delay:** events can take a few minutes to arrive.

## What we leave out

There are no recordings, no single players and no names on the dashboard, because the [privacy rules](Analytics.md#rules) don’t allow them. A new chart needs a goal, a question, and something we would do with the answer.

## Change the dashboard

Everything is in `infra/posthog/dashboard.yaml`. Changes made by hand in PostHog are overwritten.

1. Change the file, then run `bun run dashboard` to write this page again.
2. Sign in once with `hog login`, using [PostHog’s command line tool](https://github.com/PostHog/hog).
3. Run `bun run dashboard apply`. It adds and changes charts, and then checks the result.

`bun run dashboard check` only compares, and changes nothing. A chart that isn’t in the file, or had another name before, is reported but never deleted: do that by hand. The project is the one in `posthog.json`.
