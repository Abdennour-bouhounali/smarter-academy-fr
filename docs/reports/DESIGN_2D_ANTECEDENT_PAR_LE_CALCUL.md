# 2D design — `antecedent-par-le-calcul` on its own world « Une semaine à la neige » (`snow-week`)

Design page of the 3e lesson « Trouver un antécédent par le calcul », rebuilt to `GAME_WORLD.md` §0 at the level of the
prototype « Ligne Express ». Status: BUILT on `gameworld/kit2d/` (2026-12-09), walked at 1366×768
(`apps/web/e2e/snow-week.mjs`), published locally, NOT played by the owner. Where this page and the code differ, the
code is right; the world's reference is GAME_WORLD.md « Une semaine à la neige ».

## The brief — each skill and where it is taught (`npm run lesson:brief -- antecedent-par-le-calcul`)

| Skill | Where | As |
|---|---|---|
| the antecedent of a number by an affine function, found by solving an equation | « La location » | STAGE (module 1, window `remonter`) |
| the antecedents of 0 by a function given as a product | « La catapulte » | STAGE (module 2, window `produit`) |
| an antecedent read on a graph, checked by a calculation (exact or approximate) | « Le chalet » | STAGE (module 3, window `verifier`) |
| a value with no antecedent in the situation (no whole number of days) | « La location », the false receipt | BEAT |
| check-up: a first-degree equation, the words image / antecedent, a zero product | the parcel run | kit2d `createParcelRun` |

## The story — logical, its own

A week of winter holidays at a ski resort. Mum rented Zéro's skis: 39 € for 7 € a day and 4 € of insurance once — how
many days? At the rental shop Camille's till prices a rental f(x) = 7x + 4; a receipt that came back without its days is
sent BACK through the till: the last step (+ 4) is undone first. At the snow park a catapult throws snowballs whose
height is h(x) = 0,5x(6 − x): Noé walks his bucket along the snow to where the ball is in the snow — at the catapult (the
factor x is 0) and at 6 m (the factor 6 − x is 0); from the top of the snow hill the throw h(x) = 0,5(x + 2)(4 − x) is
cancelled by −2 too, behind the hill, where the throw never goes. At night the snow piles up on the chalet's terrace,
d(x) = 0,5x + 3 cm after x hours: Tom's reading is exact, Lina's is only approximate, Hugo's was never checked.

## The no-copy test

| Ligne Express / other worlds | Here |
|---|---|
| a cargo bike's deliveries, a food truck's till and its tiles on posts, a lift's buttons, a rocket's mast | a till drawn as a track WITH its return track (the inverse steps laid under the steps they undo), a catapult and a walking bucket with two factor gauges, a graduated stake on a terrace at night |
| shared, by rule: the ride, the stage start, the parcel run, the fiche, the map, `place.js` | identical, from kit2d |

## Gestures — magnetic, copies, his own value

- The tray keeps its tiles: he lays COPIES (rule 6); every drop is magnetic (`carry`, radius 70 on the two slots, 40 on
  the snow's half metres); a click does the gesture.
- His wrong return order is priced by the till (« ≈ 2,57 days cost 22 € ») and stays on the track, red; a bucket under
  the ball is told by the ball's height there; a prediction's miss draws the throw only up to HIS bucket, the night only
  up to HIS hour (rule 12: the right answer never shown).
- Numbers are typed (a leading minus accepted since this lesson: the copy asks for −3); the longest answer is « 6,25 »
  (4 key presses).

## The checklist (GAME_WORLD.md §0)

Full width, no scroll at 1366×768 (walked); light consoles and cards (walked); KaTeX for every symbol (tested);
choices dealt anew; numbers typed; two orthonormal grids (tested); voice with word highlighting, never cut (walked);
teacher map opens every stage (walked); the opening question proved at the end; the former worlds kept
(`?monde=reglable`, `?monde=galerie`, walked). Gaps: no repair card, no atelier in « Mon labo », no gesture of the hand
in « Le chalet » (its point is a calculation).
