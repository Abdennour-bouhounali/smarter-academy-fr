# 2D design — `difference-de-deux-carres` on its own world « Le tournoi de judo » (`judo-tournament`)

This is the design page of the 3e lesson « Factoriser une différence de deux carrés », the third lesson of chapter 2
« Développer et factoriser ». The lesson was rebuilt to `GAME_WORLD.md` §0, at the level of the prototype « Ligne
Express ».

**Status:** built on `gameworld/kit2d/` (2026-12-10), walked at 1366×768 (`apps/web/e2e/judo-tournament.mjs`) and
published locally. NOT played by the owner.

Where this page and the code differ, the code is right. The world's reference is GAME_WORLD.md « Le tournoi de judo ».

## The brief — each skill and where it is taught

| Skill | Where | As |
|---|---|---|
| P1 — (a + b)(a − b) = a² − b² | « Le tatami » | STAGE (module 1, window `somme-difference`) |
| P2 — the identity proved (the two middle terms cancel) | « Le tatami », the strip that only changes side; its brevet copy | BEAT |
| P3 — factorise a² − b², each term written as a square first | « L’échauffement » | STAGE (module 2, window `factoriser`) |
| a term like 4x² is the square of 2x | « Le tatami » (side 2x) and « L’échauffement » (4x² − 49) | BEAT in each |
| a sum of two squares is not factorised this way | « L’échauffement », the sheet x² + 16 | BEAT |
| P4 (beyond the programme) — (a + b)² and (a − b)² | « La finale » | STAGE (module 3, window `carres`) |
| check-up: squares and roots, reducing, relative numbers, double distributivity | the parcel run | kit2d `createParcelRun` |

Four skills, three places (stages fit the lesson): the proof of P2 is the very gesture of P1 — a strip moved, not a
second stage.

## The story — logical, its own

Saturday, the collège's judo club hosts a tournament. Zéro helps Mme Marchand, the coach, lay the tatamis. A tatami is
made of MATS of 1 m by 1 m: an area in m² is a number of mats, and a strip of mats is moved by hand. A side measures x
metres — the club has not chosen the size yet.

- **« Le tatami ».** The square tatami of side x is in the jury's way: 3 m shorter on the right, 3 m longer at the
  bottom. He carries the strip of 3 under the tatami — it turns as it goes down. It is x long under a tatami now x − 3
  wide: a square of 3 by 3 sticks out, and he carries it onto the trolley. He types the mats that left (9) and chooses
  the rectangle's area: (x + 3)(x − 3) = x² − 9. The strip only changed side: that is why the terms in x cancel.
- **« L’échauffement ».** The warm-up zone is a square of side x with a square first-aid post in a corner; the coach's
  sheet gives its AREA, x² − 16. He drags the post's corner, one metre at a time, until the post takes 16 m² (its mats
  are countable; a wrong post is told by its own area). The mats above the post are laid under the zone: one rectangle,
  (x + 4) by (x − 4). Then the adults' zone, 4x² − 49: he drags the BIG square's corner on a lattice of x until it holds
  four squares x², then types the post's side. A sheet x² + 16 is a square ADDED beside the square: nothing to factorise.
- **« La finale ».** The final's tatami grows by 3 m on two sides and stays a square: he builds it with copies from the
  rack — two strips of 3 by x and a corner of 3 by 3 (a square with a hole in its corner or a side not edged is told as
  HIS). The children's tatami shrinks by 3: he lays a red film on each strip that leaves; the films overlap on the
  corner, taken off twice, so it is put back once.
- **The opening question** — the square replaced by a rectangle 3 m longer and 3 m narrower; Hugo says it takes as many
  mats (the perimeter is the same) — is the brevet copy of the last round: 9 mats fewer, whatever x.

## The no-copy test

| Ligne Express / other worlds | Here |
|---|---|
| a cargo bike's deliveries, a food truck, a tower's lifts, an orchard's stacks, a comics stand, a pastry shop's cake frame | a gymnasium, tatamis made of mats, a trolley, a first-aid post, a rack of strips, red films |
| the garden's exchange of land (the lesson's earlier road): numbers set on a plot | mats MOVED by the student: a strip that changes side, a corner dragged to an area, a square built piece by piece |
| the cake frame's knife (a cut is a distributivity) | nothing is cut: the same mats are laid again — the two forms are the same area |
| shared, by rule: the ride, the stage start, the parcel run, the fiche, the map, `place.js` | identical, from kit2d |

No two places share a manipulation: a strip CARRIED and turned (A), a corner DRAGGED to a size (B), a square BUILT from
copies and films LAID to overlap (C).

## The proof built with pieces

- (x + 3)(x − 3) = x² − 9: the strip of 3x leaves one side and comes back on the other; only the 3 × 3 square that
  sticks out is lost.
- x² − 16 = (x + 4)(x − 4): the L-shape left by the post is laid again as one rectangle.
- (x + 3)² = x² + 6x + 9: the square, two strips, a corner. (x − 3)² = x² − 6x + 9: two films of 3x, whose overlap of
  9 is given back.

## Gestures — magnetic, his own value

- Every drop is magnetic (`carry`): the strip snaps under the tatami, a corner snaps to a whole side, a rack piece to a
  free slot of the outline.
- A wrong size or an unfinished build is told by what HE made (« Ton poste mesure 5 sur 5 : il occupe 25 m² », « Ton
  tatami a un trou dans le coin »). A predicted number is told by HIS number; a new case comes only after his miss is
  said. The right answer is never shown (rule 12).
- Numbers are typed, with their sign. The longest answer is « −10 », 3 key presses.

## The checklist (GAME_WORLD.md §0)

Walked:
- full width, no scroll at 1366×768, no text under 12 px;
- light consoles and cards, pale gymnasium;
- every gesture with the real mouse, each with a wrong try first where one exists;
- the teacher's map opens every stage;
- the former worlds kept at `?monde=reglable` and `?monde=dalles`.

Tested:
- KaTeX for every symbol, the spoken signs inside formulas only;
- every number of the story re-computed by an oracle of the test's own (`world/story.test.js`);
- where each piece stands (`judoTournament.test.js`): the strip's slot touches the tatami, what sticks out is b by b,
  two strips and a corner fill the outline.

By construction:
- choices dealt anew;
- numbers typed;
- the opening question proved at the end;
- the formula line on top, centred.

Gaps:
- no repair card;
- the atelier in « Mon labo » is the lesson's earlier one (« L’atelier des deux carrés »); it is not redrawn as the
  gymnasium;
- « Espace brevet » serves the lesson's earlier bank of 50 sheets, unchanged.
