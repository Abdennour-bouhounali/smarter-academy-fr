# 2D design — `etendue-d-une-serie` on its own world « La journée au verger » (`orchard-day`)

This is the design page of the 3e lesson « Comparer des séries : moyenne, médiane, étendue ». The lesson was rebuilt to
`GAME_WORLD.md` §0, at the level of the prototype « Ligne Express ».

**Status:** built on `gameworld/kit2d/` (2026-12-09), walked at 1366×768 (`apps/web/e2e/orchard-day.mjs`) and published
locally. NOT played by the owner.

Where this page and the code differ, the code is right. The world's reference is GAME_WORLD.md « La journée au verger ».

## The brief — each skill and where it is taught (`npm run lesson:brief -- etendue-d-une-serie`)

| Skill | Where | As |
|---|---|---|
| the range of a series: its largest value minus its smallest | « La cueillette » | STAGE (module 1, window `etendue`) |
| the range read in a table of counts, on the values and never on the counts | « La cueillette », the children's table | BEAT |
| the mean as an equal share, and the median of a sorted series (odd, then even count) | « Le partage » | STAGE (module 2, window `centre`) |
| comparing two series: a measure of position, then the range | « Le concours » | STAGE (module 3, window `comparer`) |
| check-up: a mean, a table of counts, sorting a series | the parcel run | kit2d `createParcelRun` |

## The story — logical, its own

Zéro spends a day picking apples at Mme Roux's orchard with Lina, Tom, Inès, Noé and Lou. Their crates are counted
three times in the day:

- **In the morning, « La cueillette ».** Each picker's crates form a stack. A ribbon stretched from the lowest top to
  the highest must hold every stack: its length is the range. In the afternoon, the children's table counts the baskets
  each child filled.
- **At the barn, « Le partage ».** Mme Roux shares the crates out equally. He moves crates from stack to stack until
  every stack is level, and that height is the mean. Then the pickers line up on a bench for the photo, from fewest to
  most crates. The one in the middle holds the median.
- **In the evening, « Le concours ».** The Reinettes and the Golden have the same mean and the same median. The cup of
  regularity goes to the team whose ribbon is shorter.

## The no-copy test

| Ligne Express / other worlds | Here |
|---|---|
| a cargo bike's deliveries, a food truck, a tower's lifts, a rocket's mast, a till and its return track | stacks of crates on an axis, a ribbon with two clips, a barn where crates are levelled, a bench for a photo, a trophy |
| shared, by rule: the ride, the stage start, the parcel run, the fiche, the map, `place.js` | identical, from kit2d |

## Gestures — magnetic, his own value

- Every drop is magnetic (`carry`). A click does the gesture.
- His ribbon stays on the scene, and the stacks it leaves out are ringed red. His level line at a prediction shows how
  many pickers lie under it and over it. A trophy dropped on the wrong team glides back. The right answer is never shown
  (rule 12).
- Numbers are typed. The longest answer is « 10,5 », 4 key presses.
- No cut-and-rebuild beyond levelling the stacks. Moving a crate from a tall stack to a short one IS the proof that the
  mean is an equal share; the total never changes, and he types it (35).

## The checklist (GAME_WORLD.md §0)

Walked:
- full width, no scroll at 1366×768;
- light consoles and cards;
- voice with word highlighting, never cut;
- the teacher's map opens every stage;
- the former road kept at `?monde=reglable`.

Tested:
- KaTeX for every symbol; lists in plain text with non-breaking spaces;
- one axis of crates, with nothing on a second scale.

By construction:
- choices dealt anew;
- numbers typed;
- the opening question proved at the end.

Gaps:
- no repair card;
- the atelier in « Mon labo » is still the earlier `series-atelier`.
