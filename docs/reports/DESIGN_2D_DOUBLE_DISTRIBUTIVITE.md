# 2D design — `double-distributivite` on its own world « Le cadre extensible » (`cake-frame`)

This is the design page of the 3e lesson « Développer un produit de deux sommes », the second lesson of chapter 2
« Développer et factoriser ». The lesson was rebuilt to `GAME_WORLD.md` §0, at the level of the prototype « Ligne
Express ».

**Status:** built on `gameworld/kit2d/` (2026-12-09), walked at 1366×768 (`apps/web/e2e/cake-frame.mjs`) and published
locally. NOT played by the owner.

Where this page and the code differ, the code is right. The world's reference is GAME_WORLD.md « Le cadre extensible ».

## The brief — each skill and where it is taught (`npm run lesson:brief -- double-distributivite`)

| Skill | Where | As |
|---|---|---|
| P2 — the identity proved by two simple distributivities | « Le gâteau », the first cut | STAGE (module 2, window `preuve`) |
| P1 — (a + b)(c + d): each term times each term, then reduce | « Le gâteau », the second cut and the cards | STAGE (module 1, window `quatre-produits`) |
| P3 — products of sums with minus signs, then reduce | « Le cadre » | STAGE (module 3, window `signes`) |
| P4 — checking a development by a value | « Le contrôle » | STAGE (module 4, window `controle`) |
| an expression minus a product (A = (x + 5)(x − 2) − 3x) | « Le cadre », its brevet copy | BEAT |
| check-up: simple distributivity, reducing, relative numbers, the opposite | the parcel run | kit2d `createParcelRun` |

Four skills, three places: P1 and P2 are the two cuts of the same cake, so they are one stage with two windows
(stages fit the lesson).

## The story — logical, its own

Zéro spends a day at Mme Petit's pastry shop. Her cakes bake in an EXTENSIBLE FRAME: each side is x plus a number of
centimetres, and nobody knows x yet. A cake's area is a product of two sums.

- **« Le gâteau ».** A cake (x + 3) by (x + 2) must be cut for two tables. He carries the knife onto either dashed
  joint of the frame: two strips, and he picks how they are written: his cut, his writing (x(x + 2) + 3(x + 2) or
  x(x + 3) + 2(x + 3)), a simple distributivity. The other joint gives four pieces, and he lays the four cards on them
  (x², 3x, 2x, 6). He reads the whole cake, x² + 5x + 6, typing the 5 and the 6.
- **« Le cadre ».** A customer wants (x + 4) by (x − 1); the frame is set to (x + 4) by x, one too deep. He cuts the
  strip of 1 along the top: its two parts turn red, −x and −4, and he throws it into the scraps bin. What stays is
  x² + 4x − x − 4 = x² + 3x − 4.
- **« Le contrôle ».** Léo, the apprentice, developed two orders. On a measuring frame of squares, he drags the corner
  to the value of x of HIS choice (magnetic, 4 to 12), types the squares, then the value of Léo's formula. The first
  agrees; the second, x² + 4x + 5 for (x + 5)(x − 1), never does: one value is enough to prove an error. Hugo then
  tests x² + 6 at x = 0 (6 = 6) and calls it right. The same frame, set to 10, shows 156 squares against 106.
- **The opening question** — a cake (x + 3) by (x + 2); Léo says its area is x² + 6 — is the brevet copy of the last
  round.

## The no-copy test

| Ligne Express / other worlds | Here |
|---|---|
| a cargo bike's deliveries, a food truck, a tower's lifts, a rocket's mast, an orchard's stacks, a comics stand | a pastry shop, a cake in a steel frame, a knife on its joints, label cards, a scraps bin, a measuring frame of squares |
| the garden's plan (the lesson's earlier road): a plot measured by a tape | a cake CUT by the student — a cut is a distributivity; a strip thrown is a minus sign |
| shared, by rule: the ride, the stage start, the parcel run, the fiche, the map, `place.js` | identical, from kit2d |

## Gestures — magnetic, his own value

- Every drop is magnetic (`carry`). The knife snaps to the joint left to cut; the measuring frame's corner snaps to a
  whole value of x.
- His first cut decides which writing the strips get (rule « build the proof with pieces »).
- A card laid on the wrong piece is told by that piece's own sides (« Cette part mesure 2 sur 3 ») and glides back.
  His predicted number is told by HIS number; a new frame comes only after his miss is said. The right answer is never
  shown (rule 12).
- Numbers are typed, with their sign. The longest answer is « 104 », 3 key presses.

## The checklist (GAME_WORLD.md §0)

Walked:
- full width, no scroll at 1366×768, no text under 12 px;
- light consoles and cards;
- voice with word highlighting, never cut;
- the teacher's map opens every stage;
- the former worlds kept at `?monde=reglable` and `?monde=dalles`.

Tested:
- KaTeX for every symbol, the spoken signs inside formulas only (« x² » said « ixe au carré »);
- every number of the story re-computed by an oracle of the test's own; Léo's first development agrees at every x from 4
  to 12, his second at none.

By construction:
- choices dealt anew;
- numbers typed;
- the opening question proved at the end.

Fixed in kit2d on the way: a brevet copy's ask is split into « 1) … 2) … » outside the formulas only (`copy.js ›
askParts`) — « (x − 2) − 3x » used to break at « 2) ».

Gaps:
- no repair card;
- the atelier in « Mon labo » is the lesson's earlier one.
