# Lesson v2 — the lesson as data plus one world

> **Status (2026-12-08).** Covers the contract of a v2 lesson: its pack, its folder, what the server checks, the
> definition of done. Imported from the Algerian platform (DZ dev `7f4cef1c`) on 2026-11-22; the kit and the worlds
> speak French since 2026-11-23. A lesson lives in `apps/web/src/lessons/college/<grade>/<theme>/<unit>/<lesson>/`.
> Built today (3e, from the packs): 30 lessons on a FLAT world — 29 on `tunable-world`, `fonction-lineaire` on
> `ligne-express` —, 5 on a 3D world (`divisor-isles` ×3, `nile-pyramids` ×2) and nine units' « Vers le brevet ».
> Examples below that name an Algerian lesson are not in this repository (`git show 049380e`). **A 2D lesson game is
> held to the standard of `GAME_WORLD.md` §0** (2026-12-08): its principles, its shared machinery, what belongs to
> the prototype « Ligne Express » alone, and its checklist (§3 below).

A v2 lesson is a game world the student plays, a practice space, exam sittings, a knowledge page, a launch kit, a lab,
and for the teacher a class session with its board and its memo. It is a **kit** plus **the lesson's own content**, so
a lesson is content and — at most once per unit — one world mechanic.

| Layer | Where | Authority |
|---|---|---|
| The kit (screens, frames, the world runtime, the shell) | `apps/web/src/lessons/common/gameworld/kit/` | `GAME_WORLD.md` §3 |
| A world (a mechanic, one per unit unless a lesson needs its own) | `apps/web/src/lessons/common/gameworld/<world>/` | `GAME_WORLD.md` §3 |
| The lesson's content | the lesson's own folder | this document |
| The class session | `apps/web/src/features/classSession/` | `CLASS_SESSION.md` |
| The launch kit, the lab | `lessons/common/launchkit/`, `lessons/common/lessonlab/` | `LAUNCH_KIT.md`, `LESSON_LAB.md` |

## 1. The pack — `lesson.pack.js`

**One file in the lesson's folder says everything the lesson gives the platform beyond its modules. No list anywhere
else names a lesson.**

```js
// lessons/college/<grade>/<theme>/<unit>/<lesson>/lesson.pack.js — shape (example from an Algerian lesson)
export const LESSON_PACK = {
  id: '<lesson-id>',
  phone: false, // every pack says false while phones are PAUSED
  world: { id: 'divisor-isles', content: () => import('./world').then((m) => m.lesson) },
  knowledge: () => import('./world/knowledge.js').then((m) => m.LESSON_KNOWLEDGE),
  coach: { P1: '<knowledge item id>', P2: '<knowledge item id>' },
  board: {
    script: () => import('./board/script.js').then((m) => m.SCRIPT),
    memo: () => import('./board/memo.js').then((m) => m.MEMO),
  },
};
```

| Key | Meaning | Who reads it |
|---|---|---|
| `id` | the lesson's id — the generator fails when it differs from the folder | — |
| `phone` | its home was designed AND walked on a phone held sideways (`GAME_WORLD.md` « On a phone ») | `components/auth/phoneLessons.js`, the launch kit |
| `world` | `id` = a world of `gameworld/worlds.js › WORLDS`; `content` = what the world is played with (`GAME_WORLD.md` §3) | `LessonIndex.jsx`, `LessonGameWorld.jsx` |
| `knowledge` | the lesson's knowledge sheets (`LESSON_KNOWLEDGE`) and its map (`KNOWLEDGE_GRAPH`, same file) — the lesson's ONLY knowledge source (§2) | the board's knowledge card, the exam coach, the world's knowledge map (through `world.content`) |
| `coach` | `{ <learning point>: <knowledge item id> }` — the sheet the exam coach reminds; needs `knowledge` | `features/practice/exam/examCoach.js` |
| `board` | the class session: the lesson on the board (`script`) and its written memo (`memo`) — both or none. The teacher's card offers the class session only for a lesson that has it | `boardLessons.js`, `ClassSessionPage`, `LessonMemoPage`, the teacher's card |

Rules:

- **A data module without a static import** — Node reads it. Everything heavy is behind `() => import()` that resolves to
  the thing itself (the script, not its module).
- **The flags are generated.** `npm run generate:lesson-index` reads every pack and writes
  `pack: { phone?, world?, knowledge?, coach?, board? }` on the lesson's line of `lessons/lessonIndex.generated.json`.
  The entry bundle asks the flags (`registry.js › lessonPackFlags(id)`, `lessonsWithPack(flag)`) and loads nothing.
  `check:lesson-index` (in `check:lessons`) fails when a pack changed and the index did not; the generator refuses an
  unknown key, a wrong shape, an id that is not the folder's.
- **A page asks for ONE part**: `lessons/lessonPack.js › loadPackPart(lessonId, part)` or, in a component,
  `usePackPart(lessonId, part)` — `undefined` while it loads, `null` when the lesson has none. Parts: `world`,
  `knowledge`, `coach`, `script`, `memo`. Never import a lesson's file by its path from shared code.
- **Tests**: `lessons/lessonPack.test.js` loads every pack of the index and every part it names, and FAILS when shared
  code (`lessons/common`, `features`, `components`, `services`, `utils`, `hooks`, `contexts`) names a lesson that has a
  pack. A lesson's own tests import its files directly.

**To give a lesson a pack**: write `lesson.pack.js` beside `lesson.config.js` with the keys it really has, run
`npm run generate:lesson-index`, run the tests. Nothing else is edited.

### A lesson being built: `notYet`

A lesson whose world is shown to the owner before the rest is written declares, in its `world/index.js`,
`notYet: ['map', 'know', 'progress', 'lab', 'launch', 'sitting', 'test']` — the doors of the kit it has not got yet. The
title and end screens do not show those doors and the world does not open them; `lessons/lessonPack.test.js` then asks
of its world only `keys`, `rules`, `story` and `forges`. Each name leaves the list when its part is written; the lesson
is not « done » (§3) while the list is not empty.

### What is NOT in the pack (and why)

| Still elsewhere | Why |
|---|---|
| `lessonlab/registry.js › TOOLS` — an instrument may be tagged with the lesson that introduces it (no tag today) | an instrument is shared CODE |
| `launchkit/families.js` — a question family per earlier learning point (empty today) | keyed by the learning point of the net, shared by every lesson that needs it |
| `content/practice/exam-style.json` — the lessons whose bank is the exam sheet (`[]` today) | read by `scripts/validate-exercises.mjs` |
| `content/class-tests/<grade>/<lesson>.json` — the default class test (the folder does not exist yet) | one file per lesson, served by the API (`config/class_session.php`) |
| `pages/unit/unitMissions.js` — the student's unit page (`{}` today) | one entry per UNIT |

## 1bis. What the server must know about a lesson — nothing

The server holds no code of a lesson's game. An answer that counts toward a learning point is sent as a **claim** (the
numbers of the question and what the student wrote) to `POST /lessons/{code}/game-evidence`, and
`Domain/GameWorld/ClaimVerifier.php` re-computes its verdict from the numbers alone. The kinds of claim (`division`,
`product`, `phrase`, `sure`, `containers`, `pair`, `divisors`, `stop`, `divisible`, `bracket`, `fullNeeded`, `pgcd`, `ppcm`,
`coprime`, `commonDivisor`, `fraction`, `factorization`, `prime`, `scale`, `poly`) are statements about natural numbers (`poly`:
about integer polynomials) — they belong to no lesson. Each states the
WHOLE answer (e.g. `bracket`: b × lo ≤ a < b × hi with hi = lo + 1; `fullNeeded`: full = ⌊a ÷ b⌋ and need = ⌈a ÷ b⌉;
`pgcd`: g = PGCD(a ; b), a and b not both 0; `ppcm` (2026-11-26): `{ a, b, more?: [c, …], m }` — m = the smallest common
multiple of a, b and the 0 to 4 numbers of `more`, every number ≥ 1, 1 ≤ m ≤ 10^6 (a multiple past 10^6 is never claimed
right; `a` and `b` are the first two numbers because `GameEvidenceController` requires them); `coprime`: `says` = (PGCD = 1); `commonDivisor`: d ≥ 1 divides a and b —
with the option `notOne: true`, d ≥ 2; `fraction` (a/b given, p/q written): a × q = p × b, b and q > 0, and
PGCD(p ; q) = 1 unless `reduced: false` — with the option `op` (`'+'`, `'-'`, `'*'`), the claim also carries the
calculation `x/y op z/w` (naturals ≤ 10^6, y and w > 0) and a/b must EQUAL its result, computed on each side). The kinds
from `bracket` on admit only naturals ≤ 10^6 on both sides. `factorization` (2026-11-23): `{a, factors: [{p, e}, …]}`,
2 ≤ a ≤ 10^6, every p prime, the p strictly INCREASING (each prime once), every e ≥ 1 (≤ 20), product = a — the
decomposition written with its powers; `prime`: `{a, says}`, `says` = (a is prime; 0 and 1 are not). These two carry ONE
number: `GameEvidenceController` requires `claim.b` for every kind except `ClaimVerifier::SINGLE` (`factorization`,
`prime`). `scale` (2026-11-24, carried from the Algerian platform with commit `784f483a`, the Thalès keys): the
lengths of triangle (1) `from` and their partners in (2) `to` (1 to 6 pairs, naturals ≥ 1 and ≤ 10^6 in ONE unit for the
claim — a decimal length is sent in a smaller unit, 42,5 and 68 as 85 and 136 halves: `kit/claims.js › scaleClaim`
reads « 42,5 » exactly with `kit/exact.js` and does it), and the student's k = p/q (p, q > 0, any equal writing):
from[i] × p = to[i] × q for EVERY pair; with `says` (`'enlargement'` | `'reduction'`) his word must be the one k gives
(k > 1 an enlargement, k < 1 a reduction, k = 1 neither — a present `says` that is null or another string is false). A
ratio or a fourth proportional is the `fraction` kind, not a new one. A `scale` claim carries no `a` / `b`:
`GameEvidenceController` requires `claim.a` unless the kind is `scale`, does not require `claim.b` for it, and requires
`claim.from` and `claim.to` (arrays, at most 6); its item (`ClaimVerifier::itemId`) is its first pair of partner
lengths. No French lesson sends a `scale` claim yet. `poly` (2026-12-01, for the 3e unit « Développer et factoriser »):
`{ terms: [{ k, f: [[a, b], …] }, …], out: [c2, c1, c0] }` — Σ k · Π (a·x + b) over the 1 to 6 terms (each of 0 to 2
factors; `f: []` is the constant k, a factor `[0, b]` the constant b) EQUALS c2·x² + c1·x + c0 coefficient by
coefficient; every number an INTEGER (negatives allowed), |k|, |a|, |b| ≤ 1000, |c| ≤ 10^9 (a term's coefficient stays
≤ 2 × 10^9: exact on both sides); a missing field, a string, a float, a third factor, a factor that is not a pair, an
`out` of other than three numbers is false. A development: the terms are the question's expression, `out` the student's
expanded form (−(3x − 5) = −3x + 5: `[{k: -1, f: [[3, -5]]}]`, `[0, -3, 5]`); a factorization: the terms are what he
typed, `out` the given expanded form ((x − 8)(x + 8) for x² − 64). It carries no `a` / `b` either:
`GameEvidenceController` requires `claim.terms` (array, at most 6) and `claim.out` (array of 3) for it; its item is a
hash of its terms (the question, not the answer). `phrase` (`{a, b, first, phrase}`) names its four sentences by French-neutral ids since 2026-11-23:
`diviseur` (« est un diviseur de ») and `divise` (« divise ») put the divisor first, `multiple` (« est un multiple de »)
and `divisible` (« est divisible par ») the multiple; an old Arabic id is false on both sides.

- A lesson says, in its `world/evidence.js`, WHICH claim each of its answers makes and which learning point each key
  proves (`createEvidence({ grade, points })`); the verdict is the kit's `kit/claims.js › verifyClaim`.
- **A claim is FALSE whenever the lesson's own `check` calls the answer wrong.** The claim states the WHOLE answer, in
  the part that carries THIS lesson's learning point — a right first half never earns the key on its own. Each lesson's
  `world/evidence.test.js` checks it over the exam questions its trainer generates (many seeds), with wrong and
  half-wrong answers. The kit keeps a safety net: `kit/evidence.js › guardEvidence(ev, ok)`, called by `Trainer.jsx` on
  every answer, drops a TRUE claim made on an answer the lesson's `check` refused — a wrong answer with a FALSE claim is
  still sent: it is evidence too.
- **A missing statement that only narrows a kind is an OPTION of that kind, not a new kind** (as `commonDivisor`'s
  `notOne`): the option is read as `=== true` on both sides, and the fixture carries rows of both verdicts with it. An
  option that brings DATA (`fraction`'s `op`) is checked whenever its key is present: an invalid value makes the claim
  false on both sides.
- **To add a kind**: write it in `kit/claims.js` AND in `ClaimVerifier.php` (`KINDS`, `verify`), and add true and false
  rows to the one fixture `apps/api/tests/Fixtures/game-claims.json`. `kit/claims.test.js` fails when the two lists
  differ, when a kind lacks a row of each verdict, or when the two sides disagree; `ClaimVerifierTest` replays the
  fixture on the server.
- An answer whose verdict cannot be re-computed from numbers (« vrai ou faux ? justifie ») is never evidence.
- **The exam sittings serve the lesson's BANK** (`GAME_WORLD.md` §2quater), so a handed-in copy does not make claims: it
  goes to the PRACTICE ENGINE like an exam sheet of « /espace/pratique » (`kit/bankEvidence.js`: one session, one
  attempt per answered step, the raw answer). The server re-computes the verdict with its own evaluator
  (`AnswerEvaluator.php`, `EXERCISE_CONTRACT.md` « Server-side evaluation »); `selfCheck` and `counted: false` steps are
  never evidence. Only exam-format first tries: one answer per step, no hint during a sitting, nothing sent before the
  hand-in.

## 1ter. The student's journey, his progress, and a lesson that is rebuilt

**The journey follows him** (`gameworld/kit/saveSync.js`). The world's save stays in the browser so the game never
waits for the network; a copy is kept on the server in the student's PRIVATE answers store
(`GET/PUT /lessons/{code}/answers` — his alone, never evidence, never read by a teacher, a school or a parent):

- **pull** before the world mounts (`LessonGameWorld.jsx`, at most 2.5 s, never blocking): the server's copy replaces
  the browser's only when it is strictly newer;
- **push** a few seconds after a save (one request for a burst of saves), when the page is hidden, when the world closes;
- the store takes small values and reads keys by dot paths, so the save is cut into pieces under keys WITHOUT a dot:
  `world:n` = how many, `world:0` … = slices of base64, all stamped with the time of the save; a copy whose pieces do
  not all carry that time is ignored;
- the newest WHOLE save wins (the device's clock): two devices played at the same time do not merge;
- a teacher's preview pulls nothing and pushes nothing.
- Check: `kit/saveSync.test.js`, `StudentLessonAnswersTest`. (The Algerian walk `e2e/gameworld-sync.mjs` was deleted
  with its lesson; no walk covers it here.)

**While the world arrives** the student sees his lesson's name and a bar that fills (`WorldLoading.jsx`,
`worldLoading.css`). three.js is ONE chunk shared by every world. A budget per lesson is `Planned`.

**Progress, mastery and the reports still read MODULES — and a v2 lesson still has them, as DATA.** Its
`lesson.config.js` keeps its modules (ids, numbers, slugs, titles, stages) and its learning points; the world marks a
module done when the story reaches what that module taught (`onModule`), and the exam-format answers are evidence
(§1bis). A v2 lesson has no module page: every module address redirects to the home (§2).

**A v2 lesson is COMPLETE when its world's story is finished.** The progress layer says `completed` only when every
module of the config is done (`progressQueue.js › snapshotLessonProgress`), so the kit (`gameworld/kit/storyEnd.js`,
wired in `LessonWorld.jsx`) marks EVERY module of `config.modules` through `onModule` the first time a world save says
`finished`:
- on a save during play (the finale saves `finished: true`);
- **on load** — a save already finished (on another device: the pulled save) repairs his progress;
- never from a teacher's preview. Mastery of each learning point is unchanged: evidence only. Check:
  `kit/storyEnd.test.js`.

With that, the readers of `status: 'completed'` (the server keeps it monotonic and trusts the client's snapshot:
`LessonProgressService`) — the parent's link and weekly report, the teacher's tracking (`ClassroomProgressService`),
the school / admin reports (`AnalyticsService`, `StudentDossier`) — and those of the module count (`getLessonProgress`)
see a finished v2 lesson as done.

## 2. The lesson's folder

```
<lesson>/
  lesson.config.js     modules (as DATA), learning points, resources
  lesson.pack.js       the pack (§1)
  world/               what the game world is played with — index.js exports `lesson`: its keys and their tablets, its
                       FORGES (one per key: no rule is told — GAME_WORLD.md §2sexies), the practice ladder, the trainer,
                       the exam sittings, the journey, the evidence, the knowledge page, its sentences (GAME_WORLD.md §3)
  board/script.js      the lesson on the board (CLASS_SESSION.md §5ter)
  board/memo.js        the written memo (CLASS_SESSION.md §2quater)
  routes.jsx           calls `buildLessonRoutes({ config, basePath, loadIndex })` of `lessons/common/lessonRoutes.jsx`:
                       the home, and each module address → the home
  index.jsx            renders `lessons/common/components/LessonIndex.jsx`
```

**A lesson on a FLAT world** (`slab-yard`, « Le chantier des dalles », GAME_WORLD.md §2ter-4, 2026-12-01): the same
`lesson.config.js`, `lesson.pack.js` (`world: { id: 'slab-yard', content }`, no `knowledge`), `routes.jsx`, `index.jsx`;
its `world/` holds `yard.js` (the steps and their rounds — a key step names its key `{ id, name, rule }` and the
`module` it marks), `evidence.js` (`const POINTS = { <key id>: 'P<n>' }` and the claim of each written answer) and
`index.js` (`export const lesson = slabLesson({ yard, evidence, text })`), all importing from
`gameworld/slabYard/index.js` only. Its home has no « Espace d'entraînement »
(`gameworld/worldKinds.js`); the yard's « La fiche » step is its `formalization` module. First one: `oppose-d-une-expression`.

**ONE knowledge source**: what the lesson knows is the file its pack names (`knowledge`, written in
`world/knowledge.js`), shown by the world's knowledge map, the board's knowledge card and the exam coach.
`validate:lessons` asks that this file export `KNOWLEDGE_GRAPH`.

**The modules as the platform shows them.** A module's `title` is TEXT read by the parent, the teacher's tracking and
the reports: it names what the module stands for in the v2 lesson — the key or the stage the world marks (`onModule`),
the lesson's problem for the last bridge, the evaluation — never an activity or a textbook section. The teacher's unit
page shows no module chips for a lesson whose pack has a world (`LessonModuleChips`), and « continue » / the progression
tree open its home (`getResumeLesson.js › getResumeModulePath`).

**How the checks know a v2 lesson** — by what it IS: a lesson folder with a `lesson.pack.js` that exports
`LESSON_PACK` (§1). `scripts/validate-lessons.mjs` reads it so since 2026-11-23 (`scripts/validate-lib.mjs ›
isV2Lesson`, `packWorldId`, `packKnowledgePath`; tests `scripts/validate-lib.test.mjs`): the world `mission-isle` marks
a unit's last lesson, the pack's `knowledge` names the file that must export `KNOWLEDGE_GRAPH`, and the text
`retiredModules: true` in a `routes.jsx` proves nothing. `scripts/audit-knowledge-dependencies.mjs` (a v2 lesson has
no exposure stream to audit) and `apps/web/scripts/lesson-v2-status.mjs` (« the old version is deleted », the
retirement ledger) read the pack the same way since 2026-11-23 (`isV2Lesson`); no script looks at `routes.jsx` any
more.

## 2bis. Where a student lands, and a unit's last lesson (owner, 2026-11-26)

- **The lesson's address is the STUDENT'S HOME of the lesson** (`features/lessonHome/LessonHome.jsx`, drawn by `LessonIndex`):
  on the one screen size it is the hub screen « Le quartier » (`features/hub/HubLesson.jsx`, STUDENT_HUB.md §1quater) —
  « Jouer la leçon » in huge, and THREE doors since 2026-12-09 (owner): « Révision », « Mon labo », « Espace brevet »
  (each only where it exists), then « Ce que tu sauras faire ». « Résumé du chapitre » is on the chapter screen only.
- **The world is one step further, at `?monde=1`** (`lessons/lessonEntry.js` says it, for the home, the loading screen and
  the walks). Leaving the world (`exitTo`) comes back to this home, no longer to the catalogue. A teacher's preview
  (`?apercu=eleve`) still opens the world directly; a teacher or an admin at `?monde=…` is in the same preview
  (`lessonEntry.js › teacherInWorld`, 2026-12-08: every stage of the map open, nothing written).
- **The lesson's tools open WITH NO WORLD** (owner, 2026-11-26: « when the student enter one of this tools the world must
  not be loaded »): « Espace brevet » and « Mon labo » are on the home AND on the world's title screen (« they will
  exist in both »; « Fiche de connaissances » was DELETED by the owner on 2026-12-09 — door, page, address). From the
  home they are at `?outil=entrainement|labo`, each in the student's frame beside his nav bar (`SideFrame`)
  (`lessons/lessonEntry.js`): `gameworld/LessonToolsLoader` loads the lesson's CONTENT only, `kit/LessonTools.jsx` mounts the
  SAME screens on `kit/ToolsRuntime.js` — the same state, the same flows (`kit/lessonFlows.js`, shared with
  `WorldRuntime`), the same save and the same evidence (`kit/runtimeWiring.js`) — and no three.js. Only a GAME LEVEL needs
  the world: it is loaded then, straight on that run (`?monde=1&jouer=<node>:<level>`), and the end of the run comes back
  to the home. A brevet paper (« Espace brevet ») is sat with no world. « Ma progression », « L'échauffement » and
  « Recommencer » stay on the world's title screen only.
- **Everything of the training space is open from the start** (owner, 2026-11-26): « Espace brevet », every rule's games
  (`ladder.js › nodeOpen`), with or without the keys of
  the story. Inside a rule the levels still open one after the other; the summary node still waits for the first level of
  every rule; « Ensuite » still advises the story, then the game, then the papers.
- **A unit's LAST lesson** (kind `synthesis`, « Vers le brevet ») is NOT a world: its `index.jsx` renders
  `features/versLeBrevet/VersLeBrevet` with the unit's own content (`brevet.js` in its folder) — a rapid revision of the
  unit, in two presentations. It is a revision, **never evidence**: `validate-lessons` asks it for one `practice_lab`
  module and does NOT ask that its learning point be assessed. The feature names NO unit (2026-12-01): what a unit draws
  comes with its `brevet.js` — each lesson's manipulation (`lessons[].Manip`, props `{ tell, win, theme, sound }`; with
  `oneAtATime: true`, « En une page » mounts it only behind its « Jouer », one at a time), each solved exercise's picture
  (`solved[].picture.draw`, props: its data and `shown`), where the map puts tiles and lines (`map`); a solved line may
  offer `options` (the student chooses the next line). Built for « Multiples et diviseurs » (its manipulations and pictures
  in its folder, `manips.jsx`) and « Développer et factoriser » (the slab yard's gestures through `SlabRound`, a control
  table as picture, its numbers checked by code in `brevet.test.js` / `algebra.js`).

## 3. Is a lesson done? — the status script and the definition of done

```bash
npm run status:lesson-v2                      # every lesson that has a pack
npm run status:lesson-v2 -- --lesson <id>     # one lesson, part by part; exit 1 unless it prints ✅
```

**A unit's LAST lesson** (the integration lesson) is a v2 lesson of another kind: its pack names the world
`mission-isle`. Its `world/` holds `index.js` (`keys: []`, `missions`, `bank`, `recap`, `sittings`, `journey`, `text`),
`sitting.js` (the bank, as it is) and `text.js`; its situations are data files of `missions/`, each with its test. No
forge, no trainer, no knowledge map, no instrument: the status script prints those parts ➖. Its Algerian model was
built on the BEM's integration situation; what the French one rests on (the brevet) is not decided (plan §5, 2G).

**Absolute rule of the owner (2026-11-29, given on the Algerian « أدمج تعلّماتي », and it holds for any integration situation built here):** every exercise is BUILT — the things its statement names (the sun, the shadow, the tower, the child with a stick…) are objects of the scene that the student manipulates to solve it; a statement on paper with a figure beside it is not a mission. **The statement stays complete, exactly as an exam gives it (owner, 2026-11-29: « the student sees the exercise exactly like the exam, with all the numbers, and support that with the world of the exercise »)**: every number of the exercise is written in its statement, readable at any moment; the world builds those same things WITH those same numbers and supports the solving — he acts to see and understand, never to fetch a datum the statement withholds.

**The teacher of a v2 lesson that has no board yet** (`features/classSession/boardLessons.js`): his page is his card
alone; `hasTeacherBank` gives him the teacher's own bank; `toolHasContent` keeps in the common header only the tools
that have content for the lesson; the memo door comes back with the board.

`apps/web/scripts/lesson-v2-status.mjs` reads files and markers and judges nothing. Its parts, for one lesson:

| Part | What it looks at |
|---|---|
| the pack | `lesson.pack.js` and its flags in the generated index |
| S2 the world | `pack.world`; the nine files of `world/` (`index`, `forges`, `practice`, `trainer`, `sitting`, `journey`, `evidence`, `knowledge`, `text`); a test for six of them |
| S2 every rule is forged | every key of `world/journey.js › KEYS` has its forge in `world/forges.js` |
| S3 knowledge, S6 exam coach | `pack.knowledge`, `pack.coach` |
| S4 the practice bank is the exam sheet | the lesson is in `content/practice/exam-style.json` (the script still labels it « BEM ») |
| S4bis the bank is served AS IT IS | the lesson's `world/sitting.js` is ONE call to `createBankSittings({ lesson })` (`kit/bankSitting.js`), and no `createSittings` |
| S8 the lesson's lab | an atelier tagged `lesson: '<id>'` in `lessonlab/workbench/tools.js` (LESSON_LAB.md §0), for every lesson |
| S1 the launch kit | every CORE tool of the learning net for the lesson has a family in `launchkit/families.js` |
| T1–T3 the board | `pack.board`, `board/script.js`, `board/memo.js`; a board test that computes every number (`board/board.test.js`) |
| T2 the class test | `content/class-tests/<grade>/<id>.json` |
| the phone | **PAUSED**: `pack.phone` stays `false`; not part of « done » |
| a walk | a walk of `apps/web/e2e/` that names the lesson and plays its world |
| the revision page (owner, 2026-11-26) | `pack.revision` and `revision.js`, checked by `features/revision/revision.test.js` (`REVISION_PAGE.md` §2) |
| published | status `available` in the catalogue |
| no module page | no `modules/`, a `lesson.pack.js` exporting `LESSON_PACK` (`isV2Lesson`, §2), no mission player in `lesson.config.js` |

**A lesson on a FLAT world** (`gameworld/worldKinds.js › isFlatWorld`: built by `lesson:build` or by hand on its model) is
judged on what that model has (2026-12-03): F1 `world/` holds `index`, `yard`, `evidence`, `knowledge`; F2 every
HAND-WRITTEN file of `world/` is imported directly by a test of the lesson's or its unit's folder (a file with the
compiler's « GENERATED » header is covered by `scripts/lesson-build.test.mjs`); F3 every learning point is in
`world/evidence.js › POINTS` or `ANSWER_POINTS`; S4bis `createBankSittings` in `world/practice.js` with `pack.training`;
S5 « Espace d'entraînement »: `pack.training`, a ladder and a journey in `world/practice.js`; the walk is its world's,
`e2e/<world id>.mjs --lesson=<id>`, counted only with the lesson's descriptor (the file that walk imports) or when the
walk names it. « Every rule is forged » prints ➖ (no forge in a flat world); the nine-file list does not apply.

**A lesson is done when**:

1. the status script prints ✅ for it;
2. its unit tests pass — in particular `world/forges.test.js`: for every forge exactly one rule holds and every other is
   refuted in front of the student;
3. its walk passes at 1366×768 — the ONE size;
4. its screenshots were looked at with the eyes, student and teacher;
5. `check:lessons`, the entry budget, lint, `check:unused`, `check:unreached` and `check:format` pass;
6. its docs are updated and it is committed;
7. **a 2D lesson game** (a flat world) answers « yes » to every line of the checklist of `GAME_WORLD.md` §0 — the
   answers written in its design page, with the stages that were looked at (owner, 2026-12-08: the prototype « Ligne
   Express » is the level; each lesson keeps its own story, places and gestures, nothing of the prototype's part C) —
   among them, since 2026-12-08: the ride is pure play (no calculation on the road, A14), the ride, the stage start and
   the parcel run are kit2d's — the prototype's exactly (A20) —, every graph is orthonormal and near-square (A19);
8. it is published in the local base (« Bientôt » is never left — the publication steps below).

NOT in the script yet: a weight budget per lesson; the content checks of `check:lessons` do not read a lesson's
`world/` and `board/` folders. The content rules a French lesson must respect: `FRENCH_LANGUAGE_CONTRACT.md` §9 and plan
§7 — not yet applied in the code.

## The lesson compiler — `npm run lesson:build` (2026-12-01)

Owner: « create the code that will generate the most possible of it so we could consume the tokens in something else ».
A lesson's rules are written ONCE, in two plain files of its folder, and a program writes the rest — no model.

| Blueprint (hand or model) | Compiled into (never edited by hand: header « GENERATED ») |
|---|---|
| `lesson.blueprint.mjs` — the notion, the recall, 1 to 4 keys (card, memo sheet, frequent mistake, example, quiz), the takeaway, and an optional `revision` part (solved examples, exercises, the « Au brevet » note) | `world/knowledge.js` (the map laid out by rule: a spine of keys, the mistake on the left and the example on the right of each), `world/knowledge.test.js`, `revision.js` (the seven steps of REVISION_PAGE.md §2; the right answer of each quiz question moved; a false equality never written with « = »), and the `coach` line of the pack (printed) |
| `bank.blueprint.mjs` — exercise FAMILIES by level: `{ title, point, cases: [numbers…], build(case) }`; every answer is computed from the case | the 50 sheets of `content/practice/<grade>/<code>/level-1…5/` (families dealt in turn, 10 a level) |

- `npm run lesson:build -- <code> [--only knowledge,revision,bank] [--check] [--force]`. `--check` writes nothing and
  exits 1 when a blueprint is incomplete or a generated file is stale. A file WITHOUT the header was written by hand
  and is left alone unless `--force`.
- The shape of a blueprint is the head of `scripts/lib/lessonBuild.mjs`; its test is `scripts/lesson-build.test.mjs`.
  A blueprint is refused with the list of what is missing (a field, a fifth key, a card title over 34 characters,
  fewer than three examples / six exercises / six quiz questions).
- After a bank: add the code to `content/practice/active.json` and `exam-style.json`, then
  `npm run validate:exercises` (it rebuilds the index) and `-- --strict`.
- **Every list of choices is DEALT ANEW ON THE SCREEN** (owner, 2026-12-02: « the correct answer … is always the second
  choice, if the student detects this he will always choose it »). The lesson's data keeps its own order (the right
  option's index is what tests and walks name); the RENDERER shuffles: the warm-up's pallets and the report's questions
  (`slabYard/engine`), the bet's tiles (`core.js`, since that day), « Teste ta mémoire » (`kit/KnowledgePage.jsx`), the
  revision page's quiz (`features/revision/RevisionQuiz.jsx`), the solved lines and the quiz of « Vers le brevet »
  (`features/versLeBrevet/After.jsx`). A new component that shows choices shuffles them too.
- **A board mounted alone (the lab, « Vers le brevet », the revision lesson, a round over the island) reads its formula
  FIRST**: the line that translates the situation is at the top, centred — never at the bottom left (owner, 2026-12-02;
  `slabYard.css › .sy-root--round`, `features/versLeBrevet/slabManip.css`).
- **Then PUBLISH, always** (owner, 2026-12-02: « the lessons are still Bientôt, always publish the lessons always »).
  « Bientôt » is the DATABASE's word (`coming_soon` / `draft`), not the catalogue's: after a backup of the local base,
  `node packages/core/curriculum/exportCurriculum.mjs`, `node packages/core/curriculum/exportContentRegistry.mjs`, then
  in `apps/api` `php8.4 artisan smarter:import-curriculum`, `smarter:import-content-registry`,
  `smarter:publish-available-content`; `smarter:lesson-inventory` must read `available | published`. A retired old
  lesson's row is archived, never deleted (LEGACY_LESSONS.md §5).
- **Compiled today**: `difference-de-deux-carres` and `prouver-avec-le-calcul-litteral` — their knowledge sheets and
  their 50 sheets each (strict validation green). Their `revision.js`, and every file of the other lessons, are still
  the hand-written ones.
- **The glue of a FLAT lesson is compiled too** (2026-12-01, `scripts/lib/lessonGlue.mjs`, target `glue`): a blueprint's
  `flat` part (world, emoji, minutes, description, one module text per key, the practice ladder's levels and names)
  gives `index.jsx`, `routes.jsx`, `lesson.pack.js`, `lesson.config.js`, `world/index.js`, `world/evidence.js` and
  `world/practice.js`. One key proves ONE learning point. Written by hand beside them: `world/yard.js` (the game),
  `world/waves.js` (the runs' questions), the walk's descriptor. The pack names `board: { script, memo }` when the
  lesson's `board/script.js` AND `board/memo.js` exist (2026-12-03), else no `board`. On the world `tunable-world`
  (« Le monde réglable », 2026-12-03) the lesson also writes `world/places.js` by hand (its road, `ROAD`, which
  `world/index.js` imports) and may keep its previous world at `?monde=<word>` (`flat.keep: { galerie:
  'number-gallery' }`, GAME_WORLD.md « Le monde réglable »). THE DESIGN OF SUCH A LESSON STARTS WITH AN INVENTORY (owner,
  2026-12-03): every definition, word and notation the lesson must teach is listed, each is given the place where the
  student LIVES it, and that place's `lesson` window states it afterwards — never before; the road opens with the
  prerequisite test as a ride (`warmup`), each skill linked to the lesson that teaches it; after a changed pack,
  `npm run generate:lesson-index` (the compiler says so). Re-running it on an unchanged lesson rewrites nothing. Compiled whole today: the four lessons of 3e unit 4
  (`calculer-avec-des-fractions`, `mettre-un-probleme-en-equation`, `equation-produit-nul`, `equation-x-carre-egal-a`
  — knowledge sheets, revision page, 50 sheets each, glue). The compiler now typesets « 4 € » and the answer format, and
  passes `policy` (`evaluationPolicy`, e.g. `requiredForm: 'irreducible'`).
- **The compiler writes the French typography itself** (2026-12-03): every TEXT it puts in `world/knowledge.js`,
  `world/practice.js` and `world/index.js` goes through `lessonBuild.mjs › jsFr` (U+00A0 before « : », U+202F before
  « ; ? ! », outside `$…$`; a memo's bare formulas `rule`, `example`, `chip` are left as they are). A generated file is
  NEVER corrected by hand: correct the blueprint (or the compiler) and rebuild — a hand fix is undone by the next build.
  `lesson.config.js` keeps the catalogue's words as they are. A key's `kind` must be one the knowledge map knows
  (`kit/text.js › know.kinds`), else the blueprint is refused. The files the compiler does not list (`world/yard.js`,
  `world/waves.js`, `world/places.js`, `world/*.test.js` other than `knowledge.test.js`, `board/`) are never read or written by it.
- **What a bank blueprint cannot say yet**: a `choice` question (`bankFiles` passes `choices` as plain text, the
  contract wants `{ id, content, isCorrect }`); a typed answer of degree 2 or in a letter other than $x$ (asked through
  its numbers); a sheet title is not typeset (no « ? » or « : » in a family title).
- **NOT generated** (a design, not a pattern): the lesson's game (`world/yard.js`), its evidence, its config and
  `world/practice.js` (the training space). `lesson:new` still writes the glue of a 3D-world lesson only.
- `check:unreached` does not count a `*.blueprint.mjs` as dead code. The name is not `*.spec.mjs`: vitest reads those
  as tests.
