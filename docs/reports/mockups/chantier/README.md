# Le chantier des dalles — the 2D game-lessons of « Développer et factoriser » (3e)

A PROTOTYPE, outside the app: nothing here is wired into `apps/web`, nothing is validated by the owner.
Four lessons played on a flat board of slabs, with Zéro, stars, keys, gems, sound, and progress kept in the browser.

| File | What |
|---|---|
| `core.js` | the screen, Zéro, the sound, the map, the flow (step → rounds → reward), saving, the drawing helpers |
| `gestures.js` | the hand gestures on slabs: one function = one round |
| `panels.js` | the other rounds: story, quiz, sprint, rule forge, written answer, exam sheet, revision page |
| `style.css` | the look (dark and light) |
| `l1.js` … `l4.js` | ONE lesson each: its steps, its numbers, its words, its own rounds — ends with `mount(LESSON)` |
| `build.mjs` | `node docs/reports/mockups/chantier/build.mjs [n]` → `../chantier-lecon-n.html` and `../chantier.html` |
| `walk.mjs` | `node docs/reports/mockups/chantier/walk.mjs [n] [--shots <dir>]` plays every round with its solver, at 1366×768 |

## A lesson

```js
const LESSON = {
  id: 'l2', n: 2, title, tagline, world: 'Le chantier des dalles', hello: 'what Zéro says on the map',
  goals: ['what the student will be able to do', …],            // three or four, in his words
  next: { title, href: 'chantier-lecon-3.html' },               // omit on the last lesson
  steps: [ { id, name, icon, text, gesture: 'glisser · couper', rounds: [() => cover(3, 2, '…'), …],
             key: { name: 'la clé du …', rule: 'line 1\nline 2' },   // a step that forges a key
             bet: { q, o: ['…', '…', '…'], a: 1 },                    // a bet before the step (a gem if right)
             bravo: 'sentence of the reward card', auto: true } ],    // auto: no reward card, goes on (story, fiche)
};
mount(LESSON);
```

The order of steps in lesson 1 (keep it): ⚡ Échauffement (quiz) · 💬 the situation (story, `auto`) · 🗝 the keys, each one
= rounds with the hands, then `forge` (HIS rule tested on an unseen case) and/or `written` · 🏁 Le sprint · 🎓 Défi brevet ·
📄 La fiche (`auto`).

## A round

A round is a function with no argument. It draws on the board (SVG stage 960×560, cleared before each round) and/or puts
HTML over it with `html()`, and ends by calling `done(message)`. It MUST call `setSolver(async () => …)` with a function
that plays the solution through the same handlers as the hand: the « Démo » button and `walk.mjs` use it.

From `core.js`: `el(tag, attrs, parent?)`, `text(t, x, y, size, cls, parent?)`, `html(markup)`, `clearStage()`, `wait(ms)`,
`piece(x, y, w, h, fill, cls?)` (a slab; `.r` is its rect, `.px .py .pw .ph`), `tagPiece(p)` (writes « + x » / « − 1 » on a
slab that has `.k` and `.neg`), `moveTo(g, x, y)`, `inside(point, piece, pad)`, `drag(node, { start, move, end(point, moved) })`
(a press without a move is a click), `button(label, x, y, w, onClick, fill?)`, `dropIn(p)`, `popOut(p)`, `flipAnim(p, after)`,
`sides(parent, ox, oy, a, b, x?)`, `terraceSlots(ox, oy, a, b, x?)`, `zero(msg, chestText?, mood?)` (mood `'ok'` / `'sad'`),
`chest(v)`, `line(text)` (the bottom line: the written mathematics of what the hand just did), `toast(msg)`,
`burst(x, y, color, n)`, `floatText(t, x, y)`, `good()` (a right gesture), `bad(msg)` (a wrong one: counts a miss, shakes),
`penalty(n)`, `hint(from, to?)` (the hint hand after 6 s), `done(msg, { quiet, chestText })`, `setSolver(fn)`, `setStars(n)`,
`person(parent, x, y, opts)`, `zeroArt(parent, x, y, scale, chestText)`, `backdrop()` (the site, for stories), `SFX`,
`sum([[coef, 'x'], …])`, `poly(c2, c1, c0)`, `side(n)`, `num(n)`, `U` (44 px = 1 m), `X` (150 px = x), `FILL`, `NEG`, `fillOf(k, neg)`, `G`.

From `gestures.js`: `S(k, neg)`, `many(n, k, neg)`, `exprOf(list)`, `reduce(list)`, and the rounds
`cover(a, b, intro)` · `order(a, b, intro)` · `stretch(a, b, intro)` · `cutter(cols, rows, par, intro)` ·
`flipper(order, lotNeg, intro)` · `subtract(base, sub, intro)` · `multiply(k, lot, intro)` · `canceller(a, b, intro)` ·
`corner(intro)` · `namer(spec)` · `cheater(spec)`; and the two test drawings for forges: `terraceTest(a, b, counts)` /
`holesMsg(result)` and `cancelTest(order, lot, title)`.

From `panels.js`: `story(panels)` · `quiz({ intro, items })` · `sprint({ intro, gen, goals })` ·
`forge({ intro, evidence, sentence, test, seal, idle, lineText })` · `written({ intro, prompt, template, help, bravo })` ·
`brevet({ title, statement, parts })` · `fiche({ rules, example, traps, words })`.
A written `template` is strings and holes: `{ a: 7 }` (a number typed) or `{ a: '−', o: ['+', '−'] }` (a sign chosen).

## Rules of every round

- **The student's hand does the mathematics**: drag, cut, flip, turn, stamp, stretch, sort. A round where he only reads is a story.
- **The board never says « faux »**: it shows a hole, a slab left over, a pair that does not cancel, a value that does not
  match. `bad(msg)` says what is seen.
- **Every number shown is computed** from what he did. The bottom `line` is always the written form of the board.
- **Slabs to remove are hatched AND red** (`NEG`), and carry their name (`tagPiece`).
- French for everything the student reads: « tu », the minus sign `−` (U+2212), the apostrophe `’`, `x²`, a comma for decimals.
- 1366×768, nothing scrolls; keep the drawing inside 960×560 and the HTML panels inside the board.
