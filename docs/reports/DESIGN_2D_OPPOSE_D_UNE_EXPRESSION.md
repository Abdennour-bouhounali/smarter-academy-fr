# 2D design — `oppose-d-une-expression` on its own world « Le festival de la BD » (`bd-festival`)

This is the design page of the 3e lesson « L’opposé d’une expression et les parenthèses », the first lesson of chapter 2
« Développer et factoriser ». The lesson was rebuilt to `GAME_WORLD.md` §0, at the level of the prototype « Ligne
Express ».

**Status:** built on `gameworld/kit2d/` (2026-12-09), walked at 1366×768 (`apps/web/e2e/bd-festival.mjs`) and published
locally. NOT played by the owner.

Where this page and the code differ, the code is right. The world's reference is GAME_WORLD.md « Le festival de la BD ».

## The brief — each skill and where it is taught (`npm run lesson:brief -- oppose-d-une-expression`)

| Skill | Where | As |
|---|---|---|
| P1 — the opposite of an expression: every sign changed | « Le retour » | STAGE (module 1, window `oppose`) |
| writing −A without brackets | « Le retour », after « dire » | BEAT |
| P2 — removing brackets after a minus, then reducing | « La commande » | STAGE (module 2, window `parenthese`) |
| a plus before a bracket changes nothing | the window `parenthese`, the last round's sort | BEAT |
| P3 — developing k(a + b) with k negative | « Les stands » | STAGE (module 3, window `facteur-negatif`) |
| check-up: relative numbers, reducing, simple distributivity | the parcel run | kit2d `createParcelRun` |

## The story — logical, its own

Zéro spends a weekend helping Mme Garnier at her bookshop's stand at a comics festival. Albums come in CARTONS of x
albums each (nobody knows x yet) and as LOOSE ALBUMS. What comes onto the table is drawn blue; what leaves is red; a
blue and a red piece of the same kind leave the table together.

- **« Le retour ».** A delivery that is not hers lands on the table: 3x + 5. Everything must go back, so he fills the
  return note with copies of pieces until the table is empty. The note is −3x − 5, the opposite of the delivery.
- **« La commande ».** The stock is 7x + 4. A school takes its order in a bag written −(2x + 3): the bag LEAVES the
  stand, so every piece in it is turned over. The table then shows 5x + 1.
- **« Les stands ».** Yesterday three neighbour stands each lent 2 cartons and 5 albums. Today she gives it all back:
  three copies of the slip go into the three baskets, −3(2x + 5) = −6x − 15. Then the short way: the factor's chip
  −3 is carried onto each term.
- **The opening question** — 12x + 30 albums, 4x + 9 sold, Ilyès says 8x + 39 are left — is the brevet copy of the
  last round.

## The no-copy test

| Ligne Express / other worlds | Here |
|---|---|
| a cargo bike's deliveries, a food truck, a tower's lifts, a rocket's mast, an orchard's stacks | a bookshop's stand, cartons and albums in two colours, a return note, a school's bag, baskets of neighbour stands, a chip on a board |
| the garden's greenhouse (the lesson's earlier road): slips of movement | pieces that cancel by pairs on a table; the opposite as a note that empties it |
| shared, by rule: the ride, the stage start, the parcel run, the fiche, the map, `place.js` | identical, from kit2d |

## Gestures — magnetic, his own value

- Every drop is magnetic (`carry`). A click does the gesture.
- Build with COPIES (rule 6): the tray's pieces and the loan slip stay where they are; what he lays is a copy.
- His note that does not empty the table leaves HIS leftover there, said (« il y resterait 10 »). His partial turn of
  the bag is told by its count (« 2 pièces sur 5 »). His predicted number is played and told; a new case comes only
  after his miss is said. The right answer is never shown (rule 12).
- Numbers are typed, with their sign. The longest answer is « −15 », 3 key presses.

## The checklist (GAME_WORLD.md §0)

Walked:
- full width, no scroll at 1366×768, no text under 12 px (the small pieces in the bag and the baskets carry no label);
- light consoles and cards;
- voice with word highlighting, never cut;
- the teacher's map opens every stage;
- the former worlds kept at `?monde=reglable` and `?monde=dalles`.

Tested:
- KaTeX for every symbol, the spoken signs inside formulas only;
- every number of the story re-computed by an oracle of the test's own.

By construction:
- choices dealt anew;
- numbers typed;
- the opening question proved at the end.

Gaps:
- no repair card;
- the atelier in « Mon labo » is the lesson's earlier one.
