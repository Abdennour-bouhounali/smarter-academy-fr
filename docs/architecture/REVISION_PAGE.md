# La page de révision — a lesson on one page, and the unit's summary

Asked by the owner on 2026-11-26 for the Algerian platform (« when you finish apply it too to the fr platform »), ported
here the same day from `smarter-academy-dz` (its `docs/architecture/REVISION_PAGE.md`). French, left to right.
**Not committed to `main`.**

## 1. Where it is
| Who | Door | Address |
|---|---|---|
| Student | the door « Révision » on HIS HOME of the lesson (`features/lessonHome`; LESSON_V2.md §2bis) — no longer on the world's title screen nor on the unit page's rows (owner, 2026-11-26) | `/espace/revision/:lessonId` |
| Teacher | the tab « Page de révision » of the lesson's tools, and the row of the unit page | `/enseignant/revision/:lessonId` |

A door shows only where the lesson's pack has the page. Both routes are behind `RequireLargeScreen`; the student's page
is also behind the tier gate (`LessonAccessGate`).

## 2. Writing a lesson's page — REQUIRED of every lesson with a game world (owner, 2026-11-26)
A lesson that teaches rules in a game world is NOT done without it: `revision.test.js` fails and `status:lesson-v2`
prints ❌. (A unit's end-of-unit lesson « Vers le brevet » had none; that lesson kind was deleted by the founder on
2026-12-10.)

One file `revision.js` in the lesson's folder (`export const REVISION`), named in its pack
(`revision: () => import('./revision.js').then((m) => m.REVISION)`), then `npm run generate:lesson-index`.
`features/revision` draws it; no list names a lesson.

**Sources, in this order:** `npm run -s lesson:brief -- <id>` (what the lesson teaches), its knowledge sheets
(`pack.knowledge` — the SAME rules, in the same words where they have them), its board memo (the traps, the exit
questions), and a look at its bank to know the level asked.

**The page** `{ intro, steps, quiz, next }` — `steps` are exactly, in order, each `{ id, short, title, blocks }`:

| id | holds |
|---|---|
| `recall` | what the lesson stands on: a rule, an example, one short `task` to check |
| `lesson` | every rule of the lesson (`rule` blocks), each followed by an `example` |
| `examples` | at least 3 solved `example`s, step by step, the last one a situation |
| `traps` | at least 3 `trap`s: the mistake, then why it is wrong |
| `exercises` | at least 6 `task`s from easy to brevet level, each with its `solution` |
| `summary` | one `table` (« La règle · En symboles · Exemple · Attention »), then a `note` « Au brevet » |
| `quiz` | one `text` block; the questions are in `quiz` (at least 6; the right answer moves) |

- block kinds: `text`, `note` (`text`) · `table` (`head`, `rows`) · `figure` (`figure`: the data of
  `common/components/geoFigure.js`) · `rule`, `example`, `trap` (`tag`, `body`) · `task` (`title`, `level`, `body`,
  `solution[]`).
- a `body` line: `{ p }`, `{ concl }`, `{ formula }`, `{ list: [] }`, `{ steps: [] }`. Maths is `$…$`; in a JS string a
  LaTeX command takes TWO backslashes. A decimal is written `3{,}5`.
- `quiz`: `{ q, options, correct, why }`.

**Writing rules:** French (`FRENCH_LANGUAGE_CONTRACT.md`), the student is « tu ». Own wording and own numbers — never a
sentence of the bank. Every number is computed twice. A FALSE equality is never written with `=`: write `\\neq` or say
it in words. A formula is one line. The platform's content rules hold.

**Checks, all before « done »:** `npx vitest run src/features/revision`, then the page LOOKED at at 1366×768 and printed
to PDF: no overflowing formula, **1 A4 page** (2 at most, one sheet).

## « No rule is told » does NOT apply here
Owner, 2026-11-26. A revision page and a unit summary tell the rules and are open from the start. The rule still binds
the game world.

## 3. What it records
Nothing on the server. Ticked steps stay in the browser (`sa:revision:<lesson>:steps`).

## 4. Look and print
**The student's page is THE DECK** (owner, 2026-12-09: « Révision » has ONE mode, slides — « En une page » and its
switch are deleted, and so is the dark paged page `RevisionArcade`; his choice of 2026-12-10: the mix of « La tournée »
and « Les cartes »). `RevisionDeck.jsx` + `revisionDeck.css` + `deckArt.js`, a screen of the port (`PortStage`,
STUDENT_HUB.md; founder, 2026-12-17) beside the nav bar that takes the whole screen only on its full-screen key; nothing
scrolls; every symbol is KaTeX; a formula is one line (one too wide is set smaller, never under 14 px: `useFitMath.js`).

- **The desk of the lesson's console**: the big card in the middle on the pile that is left, his two trays « À revoir »
  and « Je sais » on either side, the cards he sorted standing in them (a tray is also the key that fills it).
- **The stops** under the card, one idea of the lesson per stop, a small card per card (green: « Je sais », coral:
  « À revoir »); a stop opens on a click.
- **One card, which turns.** The rhythm of a stop is fixed: `rule` (a question to remember → the rule and
  its formula), `brevet` (a situation and 1) 2) 3) → the copy: justify, calculate, conclude with the unit), `trap` (a
  tempting sentence → why it is wrong), then « à toi »: `type` (a number he TYPES) or `pick` (choices dealt anew at each
  display). A card he turns he then SORTS into a tray, « À revoir » or « Je sais »; a card he answers turns only when
  he is right — a wrong answer gets ITS reason (`wrong`) or the card's `miss`, never the right answer.
- **The end of the round** counts each stop and offers the pile « À revoir » again, alone.
- Keys: Espace / Entrée turn, → « Je sais », ← « À revoir », ↑ ↓ the card before / after, 1–9 a choice.
- **Where its cards come from** (`deck.js`, pure, tested by `deck.test.js`): a lesson writes ITS OWN deck in `deck.js`
  beside its pack (`export const DECK = { stops: [{ id, name, title, cards }] }`, found by its folder — no list names a
  lesson; own contexts and numbers; a `fig` is an SVG string drawn on the card's back, orthonormal when it is a graph;
  its numbers re-computed by a `deck.test.js` of its folder). A lesson without one gets a deck READ from its revision
  page (`deckFromRevision`: one stop per rule of « La leçon », its example, a trap, the quiz dealt in turn). Own decks
  today: `fonction-lineaire` (2026-12-10). `Planned`: the nine other lessons of the owner's list.
- The trays stay in HIS browser (`sa:revision:<lesson>:deck`); nothing is sent. Walk: `apps/web/e2e/lesson-doors.mjs`.

The plain sheet below stays the TEACHER's page and what PRINTS (it is kept in the student's page, hidden on screen; the
deck's printer key prints it). `/__qa/revision/:lessonId` shows the student's deck with no account (dev builds only).

Plain, one column up to 1720 px, the platform's blue; one line per math statement. « Imprimer » prints a compact memo
sheet: two columns, small text, NO exercise and no quiz, only the first two worked examples.

## 5. « Résumé de l'unité » — the student's street (owner, 2026-12-10)
`/espace/revision/unite/:unitId` (student) and `/enseignant/revision/unite/:unitId` (teacher). Content READ from the
lessons' knowledge sheets (`unitSummary.js`): nothing is written for the summary, no mathematics is added.

**When a unit has one (owner, 2026-12-10: « show what exists »).** As soon as ONE of its lessons is complete — a game
world and knowledge sheets (`summaryLessons`, `hasSheets`); the old « leçons complètes » are never among them. On 2026-12-10 the ten 3e units with built lessons have it.

**The teacher** keeps ONE page of tables (`UnitSummaryPage.jsx › Sheet`): one table per lesson, every lesson with sheets.

**The student** walks « La rue du chapitre » (`ChapterStreet.jsx` + `chapterStreet.css`; its pure part `street.js`,
tested by `street.test.js`; its drawings `streetArt.js`) — his choice C of the three propositions
(`docs/reports/mockups/resume-du-chapitre-propositions.html`), drawn since 2026-12-17 as the quay of the chapter's page:
- a screen of the port (`PortStage`) beside the nav bar; the whole screen only on its key; nothing scrolls;
- ONE HOUSE PER LESSON of the chapter, in the chapter's order (one to six fit; five and more are « narrow »; three or
  fewer leave the lighthouse its place). Its sign: the lesson's TITLE, measured to fit. In its shop window: a plate per
  idea of the lesson (the knowledge items that have a `memo.rule`, four at most), one a row, the idea's title and its
  `memo.chip` on ONE line, 14 px at least; when both do not hold, the plate shows its title only. Its door opens the
  lesson; its plate says where he is in its game (`useLessonState`) and, once started, his « Espace brevet » level
  (`hub/examFacts.js`);
- a lesson not written yet, or one he may not open (hidden by his teacher, closed), is a house with its SHUTTER DOWN:
  its title and « Bientôt » or « Masquée par ton professeur », no idea. His progress NEVER closes a shop (owner,
  2026-12-13): a written lesson he has not played yet is open, its windows readable, its plate « Pas encore jouée »;
- each plate is marked by what HIS deck's trays say (`sa:revision:<lesson>:deck`, §4): ✓ « Je sais » when every card
  of the idea's stop is known, ↺ « À revoir » when one waits there (`ideaStates`: the stop that names the idea, else the
  stop of the same rank when the deck has one stop per idea). The head's line « Aujourd'hui : n idées à revoir »
  opens the deck of the first one on its stop (`/espace/revision/:lesson?arret=<n>`, read by `RevisionPage`);
- a plate opens its SHEET (`PortKit › Sheet`): the rule, then the example, each on one line, the trap, the way to
  remember, and —
  when the brevet sentence (`memo.exam`) is made of three steps or more that he does (« je … », « j’… »; never cut inside
  « … » or $…$, `methodSteps`) — « La méthode, en désordre : remets-la », dealt anew at each opening; a step clicked too
  early gets « Pas encore : avant cette étape, il en manque une. » and places nothing; otherwise the sentence is shown
  whole (« Comme au brevet »). Its doors: « Ses cartes » (the deck on that idea's stop), « Mon labo », « Espace brevet »
  (when the lesson has one), « Le jeu »;
- « Trouve les intrus »: in every shop of two ideas or more, one window shows an idea of ANOTHER shop, the shops taken
  in a ring (each one's intruder is the idea the next one loses: no idea shows twice), never a formula the host already
  shows (`dealIntruders`); a wrong click gets the reason of the idea he clicked (its `memo.hook`: « Elle est bien
  d'ici »), never the intruder; replayed, it deals anew;
- Zéro rows to the house he looks at, his words beside his boat (« Le défi du chapitre » is a raft on the same water:
  `pavement` keeps the three apart), cheers when the game is won; the deck's
  sounds (`createDeckSound`) on the account's effects switch;
- its print key prints the TABLES (the teacher's `Sheet`, kept in the page as `rv--paper`, hidden on screen).

**Its doors** (owner, 2026-12-10): the chapter's screen (`HubChapter › [data-unit-summary-link]`, and the plain unit
page) and « Je m'entraîne » (the yellow board of the gym, `HubTrain › [data-hub-stand="summary"]`, to the
chapter of the lesson he visited last, else the first of the year with a summary — `chapterToRevise`).

Walk: `apps/web/e2e/chapter-summary.mjs` (its doors, an idea, the method, the game, the full screen, the paper; `--unit=…
--chapter=… --short` for another chapter). Limits on 2026-12-10: a method game exists for 0 to 8 ideas a chapter (none in
« Trigonométrie »: their brevet sentences list things, not steps) — a lesson that wants more writes its sentence as steps.

## 6. The unit page (2026-11-26)
French units show `pages/UnitPage.jsx` (no unit uses `UnitMissionView`). Its plain version, the same as the Algerian
one: « Ta leçon maintenant » on top for the student (`[data-unit-now]`: the main button, « Page de révision » when the
lesson has one, « Dans cette leçon » which opens that lesson's row), then the lessons as ONE list (« Tu es ici », a
« Page de révision » per lesson that has one), and « Résumé du chapitre » beside the progress as soon as one lesson of
the chapter has its sheets (§5, since 2026-12-10).
