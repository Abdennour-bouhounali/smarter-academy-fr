# 2D design — `lire-une-fonction` on its own world « Le club fusée » (`rocket-club`)

Design page of the 3e lesson « Lire une fonction dans un tableau ou sur une courbe », rebuilt to `GAME_WORLD.md` §0 at
the level of the prototype « Ligne Express ». Status: BUILT on `gameworld/kit2d/` (2026-12-09), walked at 1366×768
(`apps/web/e2e/rocket-club.mjs`, 746 ok, 0 FAIL), published locally, NOT played by the owner. Where this page and the
code differ, the code is right; the world's reference is GAME_WORLD.md « Le club fusée ».

## The brief — each skill and where it is taught (`npm run lesson:brief -- lire-une-fonction`)

| Skill | Where | As |
|---|---|---|
| a table of values computed from an expression; each column is a point; the curve joins them | « Le carnet de vol » | STAGE (module 1, window `tableau`) |
| the image of a number read on a curve, and in a table | « La vidéo du tir » | STAGE (module 2, window `image`) |
| ALL the antecedents of a number read on a curve: two, one or none | « Le balcon » | STAGE (module 3, window `antecedents`) |
| a reading said in the situation, with its units | « Le balcon », the club's report | BEAT (module 4, window `sens`) |
| check-up: a letter replaced by a number (5e), a point in a frame (5e), image and antecedent (lesson 1) | the parcel run | kit2d `createParcelRun` |

## The story — logical, its own

Zéro joins the school's rocket club on a Wednesday afternoon. A water rocket goes STRAIGHT UP along a launch mast
graduated in metres: its height is read on the mast, so the mast is the height axis; the time runs along the field. The
first flight is planned in Maya's notebook (h(t) = t(6 − t), lands at 6 s); the next ones carry a parachute that opens
at the top (9 m at 3 s) and brings the rocket down 1 m a second (lands at 12 s) — no formula, only the camera's curve,
so the lesson's readings are READINGS, not calculations. Inès on the gym's balcony at 8 m sees the rocket pass twice: on
the way up at 2 s, on the way down at 4 s. The gym's gutter (9 m) is passed once — the top —, its antenna (10 m) never.

## The no-copy test

| Ligne Express / other worlds | Here |
|---|---|
| a cargo bike's deliveries, a food truck's till, a lift's buttons | a launch mast, a flight notebook, a video's playhead, flags on a time axis |
| the food truck's tiles carried onto posts | the notebook's COLUMNS carried as points onto a grid (one gesture of this lesson: a column IS a point) |
| shared, by rule: the ride, the stage start, the parcel run, the fiche, the map, `place.js` | identical, from kit2d |

## Gestures — magnetic, copies, his own value

- The notebook keeps its columns: he carries COPIES (rule 6); every drop is magnetic (`carry`, radius 26 on the grid's
  crossings, 24 on the axis's seconds); a click does the gesture.
- A swapped point (8 ; 2) stays on the grid in red, told by HIS coordinates; a wrong height stays in his field; a flag
  at a wrong moment is told by ITS height and comes back (rule 12).
- Numbers are typed: the longest answer is « 8,75 » (5 key presses).

## The checklist (GAME_WORLD.md §0)

Full width, no scroll at 1366×768 (walked); light consoles and cards (walked); KaTeX for every symbol (tested);
choices dealt anew; numbers typed; one orthonormal grid (tested); voice with word highlighting, never cut (walked);
teacher map opens every stage (walked); the opening question proved at the end; the former worlds kept
(`?monde=reglable`, `?monde=galerie`, walked). Gaps: no repair card, no atelier in « Mon labo ».
