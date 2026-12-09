# 2D design — `notion-de-fonction` on its own world « Le food-truck de Léa » (`food-truck`)

Design page of the 3e lesson « Qu’est-ce qu’une fonction ? Image et antécédent », rebuilt to `GAME_WORLD.md` §0 at the
level of the prototype « Ligne Express ». Status: BUILT on `gameworld/kit2d/` (2026-12-09), walked at 1366×768
(`apps/web/e2e/food-truck.mjs`), published locally, NOT played by the owner. Where this page and the code differ, the
code is right; the world's reference is GAME_WORLD.md « Le food-truck de Léa ».

## The brief — each skill and where it is taught (`npm run lesson:brief -- notion-de-fonction`)

| Skill | Where | As |
|---|---|---|
| a function associates with each number ONE number, its image | « Le comptoir » | STAGE (module 1, window `image`) |
| a programme of calculation / an expression is a function; the order of its steps matters | « Le comptoir », Clara's (6 + 3) × 4 | BEAT (varier) |
| a relation that gives two values for one number is not a function | « Le comptoir », the ice-cream cart | BEAT (trap) |
| the notation g(x) = …, and g : x ↦ … | « L’écran des commandes » | STAGE (module 2, window `notation`) |
| the words image and antecedent; an image may have several antecedents | « Le ticket perdu » | STAGE (module 3, window `mots`) |
| check-up: priorities of operations (5e), a letter for a number (5e), a formula (4e) | the parcel run | kit2d `createParcelRun` |

## The story — logical, its own

Zéro helps Léa in her family's wraps truck on a Friday evening. 4 € a wrap, 3 € of delivery ONCE per order: the price
is g(x) = 4x + 3. The football team orders 9 wraps for 40 €: instinct says (4 + 3) × 9 = 63, « no »; the lesson proves
g(9) = 39, « yes ». Zéro works INSIDE the truck, behind the counter, at his size (owner, 2026-12-04); customers stand on
the pavement. Nothing is copied from another world: the till, the order screen, the receipts, the lost ticket, Noé's
square machine are this story's own objects.

## The no-copy test

| Ligne Express / other worlds | Here |
|---|---|
| a cargo bike's deliveries, a GPS, a depot | a food truck's counter, its till and its order screen |
| a lift's buttons (`panoramic-tower`), a copier's tray (`affiches-du-vernissage`) | price TILES on the till's posts, receipts into the screen's holes, word TAGS on an equality |
| shared, by rule: the ride, the stage start, the parcel run, the fiche, the map | identical, from kit2d |

## Gestures — magnetic, copies, his own value

- The board's tiles stay: he drags COPIES onto the till (rule 6). Every drop is magnetic (`common.js › carry`, radius
  90), a missed drop glides back.
- The till runs HIS programme; the price he typed stays on screen when wrong, the next customer is dealt (rule 12).
- A swapped receipt is told by HIS writing (« g(26) = 5 »), never by the right one.

## The checklist (GAME_WORLD.md §0)

Full width, no scroll at 1366×768; light consoles and cards; KaTeX for every symbol; choices dealt anew; numbers typed;
voice with word highlighting, never cut; teacher map opens every stage; the opening question proved at the end; the
former worlds kept (`?monde=reglable`, `?monde=galerie`). Gaps: no repair card, no atelier in « Mon labo ».
