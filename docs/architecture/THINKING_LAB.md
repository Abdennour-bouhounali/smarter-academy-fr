# « Le labo des énigmes » — The thinking space contract

> **Status (2026-11-22).** Covers the thinking space: content model, answer checks, server gate, student screens.
> Imported from the Algerian platform (DZ dev 7f4cef1c) on 2026-11-22. True here: the ENGINE (schema, validator,
> `packages/core/thinkingLab/`, `Domain/ThinkingLab`, the screens, the figure components). Not true here: no challenge
> exists — the 46 Algerian challenges, their oracle batches `scripts/thinking-lab-oracle/` and the bank list were deleted
> (the generated index has `count: 0`). The screens are French and left to right since 2026-11-22 (namespace `thinking`,
> « Le labo des énigmes »); the routes are `/espace/enigmes` and `/enseignant/enigmes`. The feature is **OFF**
> (`config/features.js › thinkingLab`, `FeatureOutlet`): the routes and the nav entries are closed until French content
> exists (plan §7 row 3). Still Arabic in the code: the validator's forbidden-word list (`scripts/validate-thinking-lab.mjs
> › FORBIDDEN_AR`, Arabic phrases) — it has no French list yet —, the schema's field descriptions (« Arabic text »), and the
> input normaliser still accepts Arabic-Indic digits and signs. French content rules: `FRENCH_LANGUAGE_CONTRACT.md`. No
> walk has checked these screens in French.
>
> **Since 2026-12-14 (France only):** one French challenge exists, « L’escargot et le puits » (number 124), and it is a
> **voiced challenge** — §8ter. Since 2026-12-15 the lab is ON for students (`config/features.js`, owner: « why … a
> separate thing from the platform »): no build setting shows or hides it.
> The order of work for the rest is `docs/reports/THINKING_LAB_INTEGRATION_PLAN.md` (validated by the owner 2026-12-14).
>
> **Status in DZ.**
>
> - **Phase 0 (« Foundations »), 2026-10-30, implemented:**
>   - the content model;
>   - the answer check, including the `expression` evaluator in JS and PHP with one shared fixture;
>   - per-student numbers;
>   - the content pipeline: schema → validator → oracle → generated index, in `check:lessons`.
> - **Phase 1 (« Ladder core »), 2026-11-01, implemented:**
>   - the two tables;
>   - the server (repository, presenter, honest attempts, keys, the gate, postpone, twin credit, ceiling and parts);
>   - the student API;
>   - screens 1–3 with the replay player and sounds;
>   - the access key;
>   - the deploy step;
>   - (in DZ) the seed bank, 46 challenges, all published — not in this repository.
> - **Planned, not yet implemented:** everything marked *Planned* below, which is phases 2–7 of
>   [`reports/THINKING_LAB_PLAN_2026-10-30.md`](../reports/THINKING_LAB_PLAN_2026-10-30.md). The plan stays the authority for
>   what is not built yet, and its §2 owner decisions D1–D10 are binding. This contract is the authority for what exists.

## 1. What it is

A student space that trains problem solving and critical thinking. The student tries first, then watches a
replay of a mathematician's thinking. The method is SMART (Scan, Math translate, Aim, Relate, Test) plus
« 👁 J’observe » (phase `O`), observation used as a lens in every phase.

| Path | Content | Status |
|---|---|---|
| 1 · « L’archipel des énigmes » (was « L’échelle », renamed 2026-12-15) | numbered puzzles outside the curriculum, primary → university, band hidden | **implemented** (phase 1) for independent students; the teacher request flow is *Planned* (phase 2) |
| 2 · the curriculum path | problems tied to each grade's lessons | *Planned* (phase 6) |

## 2. Where the code lives

```
content/thinking-lab/
  _schema/challenge.schema.json        the challenge schema (§3)
  _fixtures/expressions.json           JS ↔ PHP fixture of the expression evaluator (§4.2)
  _fixtures/answers.json               JS ↔ PHP fixture of the answer checker (§4.1)
  _fixtures/params.json                JS ↔ PHP fixture of per-student numbers (§3.3)
  challenges/<NNNN>-<id>.json          one file per challenge (none today; the folder does not exist)
  index.generated.json                 GENERATED, checked in, SERVER-ONLY (§5.3)
packages/core/thinkingLab/             pure logic, imported BY PATH, never through the core barrel
  expression.js  checkAnswer.js  params.js
apps/api/
  config/thinking_lab.php              content path, edition, every gate threshold (§6)
  app/Domain/ThinkingLab/
    ExpressionEvaluator.php  AnswerChecker.php  Params.php      mirrors of the core JS (shared fixtures)
    ChallengeRepository.php            reads the generated index
    ChallengePresenter.php             the ONLY door to the client (§6.5)
    GateService.php                    the state machine, honest attempts, keys, replay, extras (§6)
    LadderService.php                  reach, open places (§6.1)
    ThinkingLabException.php           closed refusal reasons
  app/Http/Controllers/ThinkingLabController.php
  app/Models/ThinkingLabProgress.php  ThinkingLabAttempt.php
  database/migrations/2026_11_01_000001_create_thinking_lab_tables.php
apps/web/src/
  services/thinkingLabService.js
  pages/student/thinking/{ThinkingLadderPage,ThinkingChallengePage,ThinkingNumberPage}.jsx   lazy routes
  features/thinkingLab/
    thinkingModel.js                   pure helpers: state in words, phases, LTR math islands, the school's time (`locale.js › TIME_ZONE` = Europe/Paris)
    ThinkingParts.jsx                  MathRun, ChallengeFigure, AnswerInput, PhaseChip, SoundToggle, prettyMath
    ladder/LadderHome.jsx              screen 1
    workspace/Workspace.jsx            screen 2
    replay/ReplayPlayer.jsx  replay/AfterSolve.jsx   screen 3
    figures/                           one SVG component per figure + index.js (lazy glob) + palette.js (§7.2)
  i18n/locales/fr/thinking.json        on-demand namespace
scripts/
  build-thinking-lab-index.mjs  validate-thinking-lab.mjs  thinking-lab-oracle.test.mjs
  thinking-lab-oracle/<batch>.mjs      one oracle batch per band (deleted with the challenges; recreated with the first one)
  lib/jsonSchemaSubset.mjs
```

**Bundle rule** ([`BUNDLE_BOUNDARIES.md`](./BUNDLE_BOUNDARIES.md) §3–§4):

- `packages/core/thinkingLab/*` is imported by path.
- The three pages are `lazy()`, the namespace `thinking` is on demand, and every figure is its own lazy chunk.
- The entry carries only the nav labels and `common.apiErrors.thinkingLab`. Measured on 2026-11-01: 237.8 KB gzip
  (budget 245); the `--chain features/thinkingLab` probe finds no path into the entry.
- `content/thinking-lab/` holds the answers. **No web module may import it**; `features/thinkingLab/serverOnly.test.js`
  scans the sources to enforce this.

## 3. Content model

### 3.1 A challenge

Every field is required, and `null` is written when a field does not apply. The exception is `whiteboard`,
which may be left out. The schema is `content/thinking-lab/_schema/challenge.schema.json`.

| Field | Meaning |
|---|---|
| `id` | stable slug. It never changes; links and progress use it. |
| `number` | position in the current edition. The file name is `String(number).padStart(4,'0')-<id>.json`. |
| `title` | title for authors and teachers (written in French; the schema's description still says Arabic). The student sees the number only (the presenter never sends it). |
| `status` | `draft` or `published`. In `--strict` mode nothing stays `draft` (owner rule). |
| `family` | `logic`, `numbers`, `patterns`, `algebra`, `geometry`, `counting`, `probability`, `functions`, `analysis`, `invariants` or `critical`. |
| `band` | **hidden**; it must match the number (§3.2). |
| `summit` | `true` exactly for multiples of 25. |
| `licence`, `source` | `PD`, `FOLK` or `TYPE`, plus what inspired it (challenge bank §1). Never a copied statement. |
| `examTag` | `bem`, `bac` or `null` (the enum keeps the Algerian code `bem`); shown as « Une idée qui revient souvent au brevet » / « … au bac » (`thinking.json › examTag.*`). |
| `rating` | the author's initial estimate (Elo scale, 400–3000). |
| `statement` | text (French) with maths in plain Unicode (no LaTeX). `{name}` placeholders are filled from `params`. Line breaks are kept on screen. |
| `figure` | `{kind: "svg", component, props}` or `null` (§7.2). |
| `whiteboard` | optional `{seed, observe[]}`: the observation targets. Unused until phase 3. |
| `params` | `{vars: {name: [values…]}}` or `null` (§3.3). |
| `answer` | §4. |
| `parts` | summits: 1 or more follow-ups `[{prompt, answer}]`, shown once the main answer is solved or the gate is open. The statement asks only the main question, and only `answer` drives the gate. |
| `mistakes` | frequent wrong answers and their « Pas encore » reply (§4.3). |
| `keys` | 1–3 entries; a published challenge has exactly **3** (S → 👁 → R). Each key is a question and never gives the answer. |
| `example` | the primary band's worked example `{statement, steps[], answer}`, shown BEFORE trying. It is required for that band and `null` for the others. |
| `replay` | steps `{phase, think, layers?, math?, ask?}`. The phases are `S M A R T O B` (O = 👁 observation, B = ↩ dead end). |
| `keyMoves` | 1–3 sentences: the short replay for a student who solved alone. |
| `move` | `{id, title}`: the thinking move. Two challenges may share a move id; the card levels up in phase 4. |
| `twin` | the id of the twin challenge, or `null`. |
| `ceiling` | « Plus haut » `{statement, answer}`, or `null`. |

### 3.2 Hidden bands

| Numbers | Band | Mode (enforced by the gate, §6) |
|---|---|---|
| 1–120 | `primary` | example first (`example` required); the replay opens after 3 attempts **with no day of waiting** (`gate.primary_think_hours` = 0) |
| 121–260 | `middle` | try first: 3 attempts + 24 h |
| 261–420 | `secondary` | try first: 3 attempts + 24 h |
| 421+ | `university` | try first: 3 attempts + 24 h |

### 3.3 Per-student numbers (`params`)

- **Tuple choice:** a student's tuple is `fnv1a32("${userId}:${challengeId}:${edition}") mod tupleCount`.
  - The hash is FNV-1a, 32 bits, over UTF-8 bytes.
  - Variables are sorted by name, and the last one varies fastest.
- **Mirrors:** `params.js` and `Params.php` both pass `_fixtures/params.json`.
- **Storage:** the tuple index is stored in `thinking_lab_progress.params_index` when progress is created, so a change of
  edition never changes a student's numbers in the middle of a challenge.
- **Filling:** `{name}` is replaced in every string.
  - `answer.value`, `mistakes[].value` and `scaleWith` are filled **between parentheses** (`{a}^2` with a = −3 reads `(-3)^2`).
  - An `integer` or `rational` answer may therefore be a constant expression after filling (`{n}*({n}-1)/2`). It is read
    **exactly**: + − × ÷ and integer powers, through `exactValue` in JS and `AnswerChecker::exactValue` in PHP. √ and π are
    not allowed there; use `number`.
  - The screen shows the computed value (« 21 », never the filled template).

## 4. Checking an answer

### 4.1 Checks

| `answer.check` | How it is checked |
|---|---|
| `integer`, `rational` | the expected value is read exactly (§3.3), then the check is delegated to the practice evaluator (`answerEvaluator.js` / `AnswerEvaluator.php`) as `answerType: "rational"`. `tolerance` is a rational. The student types a number, fraction, decimal or %. |
| `choice` | delegated as `answerType: "choice"`. `value` is the id of the correct choice, and `choices` is `[{id, text}]`. |
| `number` | the answer is read as a rational, falling back to an expression with no variable (`π/4`, `e-2`), and compared with `relTol` (default 1e-6) and `absTol` (default 1e-9). With **`percent: true`**, « −4 % » (or −4 followed by the Arabic percent sign U+066A, still accepted) is read as −4. |
| `expression` | equivalence by evaluation (§4.2). |

The outcomes are the practice outcomes: `correct`, `equivalent_correct`, `incorrect` and `syntax_error`.

- An unreadable or empty answer is a `syntax_error`, never an `incorrect`, and it is never counted (§6.2).
- Both `checkAnswer.js` and `AnswerChecker.php` return `{outcome, correct, normalized, mistakeIndex}`. They pass the same
  59 cases in `_fixtures/answers.json`.
- An unreadable expected answer throws, because it is a content error.
- **The server grades** (`AnswerChecker.php`). The client never receives what it would need to grade.

### 4.2 The `expression` evaluator

**Grammar.** A recursive-descent parser, written twice with one grammar. Neither copy uses `eval`, and a test checks this on both sides.

```
expr    := term (('+' | '-') term)*
term    := unary (('*' | '/') unary | <implicit product> power)*
unary   := ('-' | '+') unary | power
power   := primary ('^' unary)?              right-associative; -x^2 = -(x^2); 2^-1 allowed
primary := number | pi | e | variable | '(' expr ')' | '|' expr '|'
         | fn '(' expr ')' | fn unary        fn ∈ sqrt sin cos tan ln exp abs
```

**Reading conventions:**

- An implicit product has the precedence of a written product and reads left to right. `1/2x` is `(1/2)·x`.
- A function written without parentheses takes the next unary operand. `√3x` is `√3·x`, and `sin x^2` is `sin(x²)`.
- `e` is always the constant. Variables are single letters declared in `answer.vars`; any other letter, including a
  non-Latin letter, is `unknown_symbol`.
- `|…|` cannot nest; use `abs()` for nested absolute values.

**Input normalisation**, identical on both sides:

- Arabic-Indic and Persian digits (U+0660–0669, U+06F0–06F9) become Latin, and the Arabic decimal separator (U+066B) becomes `.` — kept from the import.
- Whitespace is removed.
- **`-:` becomes `/`** (MathLive writes `÷` as `-:` in ascii-math). This happens before the dashes are normalised.
- `− – —` become `-`, `× · ⋅` become `*`, `÷ ∕` become `/`, and `**` becomes `^`.
- `π` becomes `pi`, and `√` becomes `sqrt`.
- `\cdot \times \div \sqrt \pi \left \right` are rewritten or removed.
- `{ } [ ]` are read as parentheses.
- Superscripts `⁰…⁹` become `^n`.
- A comma between two digits is a decimal point.

MathLive's ascii-math (`(3+pi-3sqrt(3))/(3)x^2`, `3 * 4`, `12 -: 4`) is read as written. The fixture holds cases taken from
its real output.

**Errors and values:**

- Error codes are `empty`, `too_long` (more than 300 code points), `unknown_symbol`, `bad_number`, `unexpected_token`,
  `unbalanced` and `too_deep` (depth above 60).
- An undefined value is NaN. That covers ÷0, √ of a negative, ln ≤ 0, a negative base with a non-integer exponent,
  `0^negative`, and any non-finite result.
- **Canonical writing** (`normalized`) is fully parenthesised (`((x^2)*((1+(pi/3))-sqrt(3)))`). It is stored as
  `answer_norm` and used by the repeat rule.

**Equivalence:**

- Points are drawn by Park–Miller (×48271 mod 2³¹−1, seed `20261030`) in `domain[v] = {min, max, exclude[]}`, default
  [−4, 4], skipping points within 1e-3 of an excluded value, at most 8 × `samples` draws.
- At each point:
  - both values undefined: the point is skipped;
  - exactly one undefined: refused (`domain`);
  - values farther apart than `relTol` 1e-6 or `absTol` 1e-9: refused (`differs`).
- `samples` (default 6) agreeing points are needed; fewer than half defined is refused (`undefined`). A geometric challenge declares a positive domain.
- **Shared fixture** `_fixtures/expressions.json`: 226 cases (120 parse, 106 equivalence). Verdicts are authored, values
  come from independent formulas, and when PHP diverges, PHP is fixed.

The client-side `compareMathExpressions` (compute-engine) and the nerdamer facade are **not** used for grading.

### 4.3 Declared mistakes

`mistakes[]`: the first match gives `mistakeIndex`. Matches by value come first, then matches by range.

- **`{value, scaleWith?, reply}`** matches an answer equal to `value`. For an `expression` the comparison is with
  `(value)*(scaleWith)`.
- **`{value, outside: [lo, hi], at?, reply}`** matches any answer whose value at `at` is ≤ lo or ≥ hi. Here `value` is an
  example the validator refuses.

The reply is shown under « Pas encore ». An undeclared wrong answer gets an order-of-magnitude sentence when the value is more
than ×10 away (`reply.kind = magnitude`, with no direction given). Otherwise it gets a generic sanity sentence
(`generic`). Both sentences live in `thinking.json`.

## 5. The content pipeline

### 5.1 `scripts/validate-thinking-lab.mjs [--strict] [--json]`

**Every run checks:**

- **Schema:** the file follows the schema, with `jsonSchemaSubset.mjs`. A schema keyword the subset does not handle is an error.
- **Identity:**
  - the file name is `NNNN-<id>.json`, and ids and numbers are unique;
  - the band follows the number, and `summit` is set exactly for multiples of 25;
  - `example` is present for the primary band only;
  - a published challenge has 3 keys;
  - a challenge is not its own twin;
  - `figure.component` exists as `apps/web/src/features/thinkingLab/figures/<Name>.jsx`.
- **Replay:** a replay of 6 steps or more has an `ask`, and `ask.correct` is one of the option indexes.
- **For every params tuple:**
  - no `{name}` is left unfilled in the statement, keys or replay;
  - the answer accepts itself, as the number a student would type (the exact value for `integer` and `rational`);
  - every mistake is readable, refused, and recognised as itself;
  - `parts` and `ceiling` answers are readable;
  - **nothing before the gate leaks the answer**. That covers the keys, the mistake replies and the example, whether
    the answer appears as text or as an equivalent value.
- **Forbidden words** (rule « Cultural and religious respect »): the list is still the imported one — Arabic whole
  words (only the Arabic article allowed as a prefix) and Arabic phrases (`FORBIDDEN_AR`, `FORBIDDEN_PHRASES_AR`), plus
  English words (`FORBIDDEN_EN`) and emoji. **No French word list exists yet**: a French statement is checked only by
  the English words and the emoji. The French rules are `FRENCH_LANGUAGE_CONTRACT.md` §9.
- **Warning only:** a `twin` that does not exist yet.

**`--strict`** (the mode `check:lessons` runs) also requires: no `draft`, a fresh index, and at least one challenge in five
with a dead end (`B`).

### 5.2 The oracle

- `scripts/thinking-lab-oracle/<batch>.mjs` (one batch per band) exports `ORACLE[id] = { answer, ceiling?, parts?, tolerance? }`,
  each `(params, point) => value`. Every value is recomputed by an INDEPENDENT path, for example:
  - simulation: the snail day by day, Josephus on an array;
  - enumeration: coin combinations, permutations, draws;
  - search: BFS over the river crossing;
  - numerical integration: the #318 area, the lens;
  - BigInt arithmetic: 100!, 2¹⁰⁰ mod 7.
- `scripts/thinking-lab-oracle.test.mjs` checks, for every published challenge and every tuple:
  - expression answers against 12 points of the domain;
  - other checks by submitting the oracle's value to `checkAnswer`;
  - that every mistake is readable and refused;
  - that no published challenge lacks an oracle;
  - the phase-0 acceptance on #318.

### 5.3 The index and its deployment

- **The index:** `npm run build:thinking-lab-index` writes `content/thinking-lab/index.generated.json` as
  `{ $comment, count, challenges[] }`: the published challenges, complete, sorted by number. `--check` and `--strict` fail
  on a stale index.
- **Who reads it:** it is the only content file the server reads, through `ChallengeRepository` and
  `config('thinking_lab.content_path')` (default `base_path('../../content/thinking-lab')`).
- **Deployment:** `.github/workflows/deploy.yml › Deploy the thinking-lab content` ships that file and the voice
  clips of §8ter (`content/thinking-lab/voice/`), outside the web root, beside `content/practice/`; never the challenge
  sources.

### 5.4 How to add a challenge

1. Write `content/thinking-lab/challenges/<NNNN>-<id>.json`, in our own words with our own numbers.
2. If it has a figure, add `apps/web/src/features/thinkingLab/figures/<Name>.jsx` (§7.2).
3. Add its oracle to the batch of its band in `scripts/thinking-lab-oracle/`.
4. Run `npm run build:thinking-lab-index`, `npm run validate:thinking-lab -- --strict`,
   `npx vitest run --dir scripts thinking-lab` and `cd apps/web && npx vitest run src/features/thinkingLab`.
5. Look at the figure: render it and view the PNG.
6. Set `status: "published"`; nothing generated stays `draft`.

## 6. The ladder and the gate (implemented, phase 1)

**Tables:**

- `thinking_lab_progress` holds one row per (student, challenge): `state` (`trying`, `solved` or `learned`),
  `attempts_counted`, `keys_opened`, `first_attempt_at`, `last_counted_at`, `solved_at`, `learned_at`, `outcome`
  (`alone`, `keys`, `learned` or `twin`), `params_index`, `edition`, `postponed_at` and `extras` (solved parts and ceiling).
- `thinking_lab_attempts` holds every submission, counted or not, with `answer_raw`, `answer_norm`, `correct`,
  `counted`, `reason`, `mistake_index`, `draft` and `created_at`.
- Both have `user_id` foreign keys with cascade delete, so account deletion removes them. `challenge_id` is the content
  slug, never a foreign key.

**Config:** every threshold below is in `config/thinking_lab.php`, never in the code.

### 6.1 The ladder (`LadderService`)

**2026-12-15, the owner's decision** (« make all levels all enigmes open »; it replaces the rule « number *n* opens
after one counted attempt on the number before it » and the cap of 3 open challenges):

- **Every ladder challenge is open.** An untouched challenge is `open`, none is ever `locked`. A student's status per
  number is `solved`, `learned`, `trying`, `postponed` or `open` (`locked` is no longer produced; `isReachable` stays
  for an unknown id). The twin is still proposed after the replay, but no longer matters for reachability.
- **No cap on challenges in progress.** `max_open` defaults to **0, meaning « no limit »**; `GateService::attempt` then
  skips the check. A non-zero `max_open` in `config/thinking_lab.php` brings the old cap back (`too_many_open`, 409,
  carrying `maxOpen`); that path is kept and tested (`ThinkingLabFlowTest::test_a_non_zero_max_open_still_limits_and_postpone_frees_one`).
- **« Mettre de côté »** (`postpone`) keeps the state (and frees a place when a cap is configured).
- **Levels — the archipelago.** The ladder is ordered by difficulty: a LEVEL is a band of 100 points of the challenge's
  `rating` (level 1 under 1100, level 2 = 1100–1199, level 3 = 1200–1299…; `ChallengePresenter::levelOf`), so new
  content makes new islands by itself. The home sends each trail stone its `level` and its `rank` (its place from the
  easiest, 1, to the hardest: rating then number) — never the `rating` itself (`ThinkingLabLeakTest` keeps it hidden).
  The client groups them (`space/spaceModel.js › levels`). On 2026-12-15: level 1 = 124 (1000), 121, 122, 126, 129
  (1050); level 2 = 131 (1100), 123, 127, 128, 132, 133 (1150); level 3 = 130 (1200).
- The gate of EACH challenge (three counted attempts + a day before the session, the keys) is unchanged.

### 6.2 An attempt (`GateService::attempt`)

The check runs inside a transaction locked on the `users` row.

- A **correct** answer is always counted and solves the challenge. The outcome is `alone`, or `keys` if any key was opened.
- A **wrong** answer is counted only if it is honest (plan §6.1). The refusal reasons are checked in this order:

  | Reason | When |
  |---|---|
  | `syntax` | the answer is unreadable |
  | `repeat` | it equals a previously counted answer: the same canonical writing, or for an expression, an equivalent one |
  | `too_soon` | less than `honest.min_seconds_between` = 120 s since the last counted attempt |
  | `no_draft` | from the 2nd attempt, the draft « Qu’as-tu changé cette fois ? » is shorter than `honest.min_draft_chars` = 12 |

- An answer that is not counted is still stored, with its reason.

### 6.3 Keys

Key *k* is unlocked after counted attempt *k*. Keys open **in order** (`k ≤ keys_opened + 1`). A key is refused with
`key_locked` before it is unlocked, and with `closed` once the gate is passed. Each key is stored with its phase. The key
stake belongs to phase 4.

### 6.4 The gate and the replay

- **When it opens:** `unlockAt = first_attempt_at + think_hours` once `attempts_counted ≥ attempts_to_unlock`.
  - The defaults are 3 attempts and 24 h; the primary band waits 0 h.
  - Time is the server's clock and stored in UTC; the screen shows it in the school's time zone (`locale.js › TIME_ZONE` = Europe/Paris, `thinkingModel.js`). `config/thinking_lab.php` says the thinking days follow `config('app.school_timezone')`, but `Domain/ThinkingLab` reads no time zone: the gate is `first_attempt_at + think_hours` [NOT CHECKED 2026-11-22: whether any day boundary is computed server-side].
- **Before it opens:** `GET …/replay` answers `gate_closed` (403).
- **Opening it:** the first read after it opens turns `trying` into `learned` (outcome `learned`).
- **Twin credit:** solving the twin **alone** afterwards turns the original's outcome into `twin` (plan §6).
- **Afterwards:**
  - attempts and keys answer `closed` (409);
  - the summit `parts` and « Plus haut » become checkable through `POST …/extra`, with no attempt limit and nothing
    revealed.
- **Who follows this rule (phase 1):** every student, independent or in a class. The teacher request is phase 2, and the
  plan's 48 h fallback already returns a request to this rule.

### 6.5 What reaches the client (`ChallengePresenter`)

**Before the gate the client receives:**

- the number, `summit`, `examTag`, the filled statement and figure, and the example;
- the **answer format** only: `check`, `vars`, `percent`, and the choices without the correct id;
- each key's phase and state, with the text of **opened** keys only;
- the state, and the student's own attempts with their replies.

**It never receives** the answer, its domain or tolerances, the mistake values, a closed key's text, the replay,
`keyMoves`, `move`, the ceiling and parts answers, `band`, `family`, `rating`, `title` or `source`.

**After the gate**, `GET …/replay` adds: the replay, `keyMoves`, `move`, every key, the parts and ceiling (prompts and
formats), the twin with its status, and the answer value for display.

`ThinkingLabLeakTest` plays every pre-gate endpoint and searches the raw JSON for each secret (933 assertions).

### 6.6 API (student: `learner` middleware, then `FeatureRegistry::THINKING_LAB_LADDER`)

```
GET  /thinking-lab                                 home: trail, open challenges with state, next, totals
GET  /thinking-lab/n/{number}                      number → stable id (shared links cite the number)
GET  /thinking-lab/challenges/{id}                 the presented challenge (403 locked)
POST /thinking-lab/challenges/{id}/attempts        {answer, draft} → {attempt: {counted, correct, outcome, reason, reply}, challenge}
POST /thinking-lab/challenges/{id}/keys/{k}        → {challenge}
POST /thinking-lab/challenges/{id}/postpone        → {home}
GET  /thinking-lab/challenges/{id}/replay          → {replay}  (403 gate_closed)
POST /thinking-lab/challenges/{id}/extra           {kind: ceiling|part, index?, answer} → {correct, outcome}
```

The refusal reasons are `not_found` (404), `locked`, `gate_closed` and `key_locked` (403), `too_many_open` and `closed`
(409), and `not_started` (422).

**Access:**

- **Feature key:** `thinking_lab.ladder` (group `thinking_lab`, no quota). It is open to both tiers until the admin closes
  it in « Gratuit ou payant » (§17 n° 4, proposed). Since 2026-12-16 each challenge and each method lesson also has its own
  key, asked after this one. `ACCESS_AND_LIMITS.md` §3 lists them.
- **Not open to teachers for PLAYING:** the routes are student-only (`learner`); a teacher gets a 403. A teacher uses the read-only preview (§8bis).

## 7. Screens (implemented, phase 1)

### 7.1 Routes, layout and rules

- **Routes:** `/espace/enigmes` (screen 1), `/espace/enigmes/:challengeId` (screens 2 and 3) and `/espace/enigmes/n/:number`
  (redirect). They sit inside `StudentLayout`, behind `RequireLargeScreen` (≥ 768 px) and `FeatureOutlet feature="thinkingLab"` (closed today), as `lazy()` pages.
- **Navigation:** `data/studentNavigation.js` (lucide `Brain`, `nav.thinkingLab` / `nav.thinkingLabShort`).
- **Screen 1, the ladder (`LadderHome`):**
  - the next number, in a large card, with its start button. When 3 challenges are open it says why it cannot start.
  - the open challenges (at most 3), each with its **state in words** (`stateLines`: « Essai 2 sur 3 · La solution s’ouvre demain à 9 h 40 »);
  - while a challenge waits for its day, light activities: a maths game, or another challenge;
  - the trail of numbered stones (« Le chemin »), coloured by status, summits larger, locked stones with a padlock.
- **Screen 2, the workspace (`Workspace`):**
  - the example card (primary band), the statement and the figure;
  - the draft, which is highlighted until it is long enough;
  - the answer, in `AnswerInput`: MathLive with the **thinking keyboard** `thinkingKeyboard(vars)` (π, √, x², xⁿ, a/b, |x|,
    and the challenge's variables), or choice cards;
  - **one primary action « Vérifier »**, plus « Mettre de côté »;
  - the verdict in a live region: « Pas encore » in **amber, never red**, followed by the mistake reply or the generic or
    magnitude sentence, and the reason when the attempt was not counted;
  - the keys (locked, available or open), each with its phase chip;
  - the student's attempts;
  - « Regarde comment un mathématicien a raisonné » once `canReplay`.
- **Screen 3, after the gate (`AfterSolve`):**
  - the statement and the answer;
  - **solved alone:** the key moves first, with « Voir tout le raisonnement » for the full replay. **Otherwise:** the replay;
  - then « Ce que tu emportes » (the move card « L’outil du mathématicien »), the summit parts, the twin and « Plus haut ».
- **Mathematics:**
  - `MathRun` renders the text with its math islands (`mathRuns`) in `<bdi dir="ltr">` **inline-block**, so a formula
    that wraps stays in one block. `( |` start an island only when maths follows.
  - Plain Unicode is the content format: `½`, `…`, `°`, `²`.
  - `prettyMath` prints an ascii answer for the eye (`x²×(1+π/3−√3)`).
- **Sound and motion:** sound is off by default, through the platform's single sound switch (« Son activé » / « Son coupé ») (`EffectsToggle` +
  `useEffectsPreference`), and reduced motion is respected (`MotionConfig reducedMotion="user"`).

### 7.2 Figures (`features/thinkingLab/figures/`)

**One file per figure**, found by a lazy `import.meta.glob`, so no list needs maintaining. Each figure exports:

- `LAYERS`: every layer it can draw;
- `BASE_LAYERS`: the layers of the statement;
- a default `({ layers, props, ariaLabel }) => <svg>` drawn in code from `props` (the student's numbers), using
  `palette.js` colours (never red), LTR letters and numbers (`ltrText`), and **computed** geometry. No raster image.

**A replay step's `layers` are ADDED to `BASE_LAYERS`.** The square and its arcs stay on screen when the triangle is lit.
A step without `layers` keeps the last ones shown.

`figures.test.jsx` checks the contract and renders every figure with its base layers and with all its layers: an `<svg>`,
no raster, no NaN. It also checks that every replay layer of every challenge exists in its figure.

There are 15 figures on 2026-11-01:

- FourArcs, Lens, IncircleRight and GridPaths;
- HandshakeCircle, SnailWell, FencePosts, RiverCrossing and BalanceNine;
- TiltedSquare, SlidingLadder, OddGnomons and TreeShadow;
- ChocolateBar and JosephusCircle.

The river (#33) and the balance (#47) are static in phase 1. Playing them is not in V1.

### 7.3 The replay player (`ReplayPlayer`)

- **Cursor:** it runs on the Math Lab step player (`useStepReveal` / `stepPlayerModel`): manual or auto, back, restart.
  The cursor is interface state and is never serialised.
- **Layout:** the current step leads, and earlier steps sit in a collapsed « Les pas précédents (n) ». Below `lg`, the step column
  comes first.
- **The `math` lines** accumulate in a dark notebook « Les calculs ».
- **An `ask` step (« Explique-toi »)** pauses auto-play and blocks « Suivant » until the student chooses. The choice is shown
  as right or « Pas encore », followed by `why`.

### 7.4 Sounds

These names are added to `playSfx`:

| Sound | When |
|---|---|
| `lock` | a key opens |
| `spark` | an O step |
| `slide` | a B step |
| `notyet` | two soft falling notes, never a buzzer |
| `stepTick` | each replay step |

A solved challenge plays `playMedal('gold')`. All of them are silent unless the sound switch is on (the sound contract was `MANIPULATION_CONTRACT.md` « Sound effects »,
deleted on 2026-11-22 with the legacy lab system; `git show 049380e:docs/architecture/MANIPULATION_CONTRACT.md`).

## 8. Open decisions in effect (plan §17)

Phase 1 met these decisions and applies the **proposed** values, all in config:

| § | Value in effect | Where |
|---|---|---|
| 1 | not reached yet: the 48 h fallback is phase 2 | — |
| 4 | the ladder is free and open to all students | `FeatureRegistry` default (no row) |
| 5 | the edition is a school term; edition 1 is current | `thinking_lab.edition` |
| 6 | a summit counts as an attempt like any number; its `parts` are follow-ups | `GateService` |
| — | the honest-attempt thresholds: 120 s, 12 characters | `thinking_lab.honest.*` |
| — | open challenges at once: 0 = no limit (2026-12-15) | `thinking_lab.max_open` |
| — | the primary band has no day lock | `thinking_lab.gate.primary_think_hours` = 0 |

## 8bis. The teacher's read-only preview (implemented, 2026-10-31)

Owner decision, 2026-10-31: a teacher sees « Le labo des énigmes » as a **read-only preview**, the same rule as lessons and
practice (everything open, nothing written). Plan §17 n° 3 ("who can use the ladder") is therefore answered for teachers:
they preview, they do not play.

- **Server** (`TeacherPreview`, `TeacherThinkingLabController`, routes under `/teacher/thinking-lab`, `can:teacher`):
  - `GET …/challenges` lists the published challenges (none today) with what a teacher may know: `band`, `family`, `title`, `summit`, `examTag`.
  - `GET …/challenges/{id}?tuple=n` returns the whole challenge with no gate: the answer, the declared mistakes
    with their replies, all keys, the replay, `keyMoves`, `move`, the parts and ceiling with their answers, and the twin.
    `n` walks through the student's possible number sets (`params`).
  - `POST …/challenges/{id}/check` `{answer, kind: answer|part|ceiling, index, tuple}` tests an answer with the **student's judge**
    (`AnswerChecker`, the same declared mistakes) and returns `{outcome, correct, normalized, reply}`.
- **Nothing is written.** There is no progress row, no attempt row, no quota and no feature check.
  `TeacherThinkingLabTest` asserts that both tables stay empty after a full tour.
- **The student's routes stay student-only** (`learner`): a teacher still gets a 403 on `/thinking-lab`, and a student gets
  a 403 on `/teacher/thinking-lab/*`. This preview is the **only** place where an answer leaves the server before a gate.
- **Closing the ladder** (`thinking_lab.ladder`) hides it from students. It does **not** hide the preview.
- **Web:** `/enseignant/enigmes` (list, filter by band) and `/enseignant/enigmes/:challengeId`, inside `TeacherLayout`,
  `RequireLargeScreen` and `FeatureOutlet feature="thinkingLab"` (closed today). The nav entry « Le labo des énigmes » sits after « L’atelier » (`data/teacherNavigation.js`).
  The view reuses the student's pieces: `MathRun`, `ChallengeFigure`, `AnswerInput` with the thinking keyboard, `PhaseChip`,
  `ReplayPlayer` and `answerText`. A banner says « Aperçu professeur — lecture seule ».
- **The script** (2026-12-14, phase 5 of the integration plan): for a voiced challenge the preview also returns
  `script` — the three moments as the student meets them, each sentence resolved, for the chosen set of numbers
  (`TeacherScript::challenge`); `GET …/lessons` and `GET …/lessons/{id}` serve the six lessons of method the same way
  (`TeacherScript::lesson`). Web: `features/thinkingLab/teacher/` (`scriptRows.js` turns beats into readable rows),
  `/enseignant/enigmes/methode/:lessonId`. It is TEXT ONLY: the clip routes stay the student's.
- **Not in the preview:** the student's own flow (attempts, keys, gate). The teacher's *class* tools (requests, queue,
  explaining it in class) are phase 2 and will sit beside the preview.

## 8ter. Voiced challenges (implemented, 2026-12-14 — phase 1 of the integration plan)

A challenge may carry a `voiced` block. It is then played in three moments on a living scene: **Zéro tells the problem**
(voice Puck), **the student searches alone** (the same server gate as every challenge, §6), then **a guided session**
where Sophie, a mathematician, thinks aloud (voice Aoede) and Zéro makes the student act. A challenge without `voiced`
plays on the text screens of §7, unchanged. The model is `content/thinking-lab/challenges/0124-snail-in-well.json`;
since 2026-12-14 every challenge of the content is voiced: twelve stones of the ladder (0121–0133) and the problems of
the programme (9001…, §8quater.1). None has been played by the owner; walked so far: the snail and 9001.

### 8ter.1 The format (`_schema/challenge.schema.json › voiced`)

| Field | What it is | Served |
|---|---|---|
| `scene` | `{ family, props }` — the family names a scene file of the player (`player/scenes/<family>.jsx`) | always |
| `lines` | the sentences heard before the gate: `id → { who: "z" \| "s", text, say? }` (`say` = what the voice reads when it differs from the text) | always |
| `presentation` | the beats of Zéro's telling | always |
| `search` | `prompt`, an optional `sandbox`, and `replies` (line ids for `generic`, `repeat`, `soon`, `draft`, `tomorrow`) | always |
| `after` | `lines`, `solved`, `thoughts` (the session's labels — thoughts, NOT the SMART letters: owner, 2026-12-14), `session` (beats), `card` | **only when the gate is open** |

Everything under `after` holds the answer. `VoicedChallenge::before()` never returns it; it travels in the replay
(`GET …/replay`), which the gate already protects. The validator counts `voiced` minus `after` among the texts that
must not contain the answer.

**A beat has exactly one verb**: `say` (+ `mood`, `with`), `scene` (+ `args`), `wait`, `next`, `press`, `statement`,
`search` everywhere; `thought`, `jot` (+ `as`, `tone`), `strike`, `choose`, `type`, `act` (+ `args`), `card` in the
session only; `statement` and `search` in the presentation only. A session ends on `card`. `choose` lists are dealt
anew at display; a wrong choice gets its own line and never shows the right one; a number is typed.

**Computed numbers.** A template may write `{=h-2}`: an integer expression of the student's params, filled before the
names (`packages/core/thinkingLab/params.js › computed`, mirrored by `Domain/ThinkingLab/Params.php`, one shared
fixture `content/thinking-lab/_fixtures/params.json › computed`). So one script serves the three variants of a
challenge (owner's decision: three voiced variants).

### 8ter.2 The voice

- `node scripts/thinking-lab-voice.mjs [--count]` fills every line for every variant and generates the clips with the
  platform's generator (`scripts/voice/generate-voice.mjs`, Google Cloud TTS Chirp 3 HD), also for the keys (`key-1…`)
  and the declared mistakes (`mistake-<i>`).
- A clip lives at `content/thinking-lab/voice/<challengeId>/<z|s>/<hash>.mp3`, `hash` = first 16 hex of
  `sha1(who + "\n" + spoken sentence)` — the same rule in Node (`clipHash`) and PHP (`VoicedChallenge::clipHash`).
  Never in the web's public folder.
- `GET /thinking-lab/challenges/{id}/voice/{line}` serves a clip **only when its sentence may be heard by this
  student**: a line of `lines` when the challenge is open to him, a key when he opened it, a mistake's reply when he
  made that mistake, a line of `after` when the gate is open (else `403 gate_closed`). Private cache, one day.
- The validator in `--strict` refuses a line with no clip.
- **Deployment:** since 2026-12-14 `deploy.yml` (step « Deploy the thinking-lab content ») ships
  `content/thinking-lab/voice/` beside the index (§5.3), outside the web root. The clips reach production only once
  they are COMMITTED (about 80 MB of mp3 for the six lessons and seventeen challenges — not committed yet; the owner
  decides), and the lab stays off there until `thinkingLab` is switched on.

### 8ter.3 The player (`apps/web/src/features/thinkingLab/player/`)

| File | Role |
|---|---|
| `director.js` | pure interpreter of beats: `createDirector({ ui, scene, random })` → `run(beats)`, `cut()`; tested alone |
| `clips.js` | fetches a clip with the student's token as a blob, plays it through the sound service; a sentence with no voice lasts its reading time |
| `scenes/index.js`, `scenes/<family>.jsx` | the scene families (list in §8quater.4); a scene answers `do(action)`, `act(name)`, `settle(act)`, `stop()`. A family is registered in `scenes/index.js` by hand: the validator checks only that its file exists |
| `VoicedChallenge.jsx`, `player.css`, `art.js`, `coverArt.js` | the screen (stage 1366 × 732, scaled): cover, presentation, search, session, card. Since 2026-12-17 in the port's look (`STUDENT_HUB.md`): the colours and letters of `features/hub/port.css` (`--on`, `--card`, `--acc`, `--c1`…), ink lines, no block shadow, the green key; the cover and the card won are a sign in front of the lighthouse (`Cover` in `core.jsx`). A scene keeps its own inks (`--line`, `--sun`, `--coral`…); `player.css` only gives its frame the port's edge and its wall the port's sky |

`ThinkingChallengePage` renders it when the served challenge has `voiced`. Rules it keeps: a sentence is never cut by
a step, only by the student's gesture; the voice obeys the account's « Voix » switch (`SOUND.md`); the answer is
judged by the server, exactly as on the text screen (draft, tries, keys, the wait, §6); a finished challenge offers
its session again.

### 8ter.4 Local preview and the walk

- Web: the lab is ON in every build since 2026-12-15 (`config/features.js`, `thinkingLab: true`); `npm run dev:all`
  shows it. `VITE_THINKING_LAB` no longer exists.
- API, for a look or a walk only (`config/thinking_lab.php`): `THINKING_LAB_THINK_HOURS` (default 24; 0 opens the
  gate after the third counted try) and `THINKING_LAB_MIN_SECONDS` (default 120, the honest time between tries).
- Walk of ANY voiced challenge or lesson: `apps/web/e2e/thinking-play.mjs <outDir> --challenge=<id> | --lesson=<id>`
  (it plays the copy, the search with a declared mistake, a key and the answer, then the session, and the lesson with
  a reload in its middle; each scene family's gestures are in its table `ACTS`, a wrong one first when it exists; it
  fails when a text leaves its box, a clip is missing, a wrong choice lights the right one). A new family adds its
  gestures there. The first walk, the snail's alone: `apps/web/e2e/thinking-voiced.mjs <outDir> [--gate]`, at 1366 × 768 on a REAL local API (the gate, the
  numbers and the clips are the server's). It runs at the voice's speed: about ten minutes.
  Walk a BUILT copy (`vite build --outDir <dir>` then `vite preview --outDir <dir> --port 4173`), not the dev server:
  while other sessions edit lessons in this folder, the dev server reloads the page in the middle of the walk.
- Tests: `apps/api/tests/Feature/ThinkingLabVoicedTest.php`, `player/director.test.js`, `player/clips.test.js`, the
  `computed` cases of the params fixture on both sides.

## 8quater. The space around the challenges (implemented, 2026-12-14 — phase 2 of the integration plan)

« Le labo des énigmes » is a hall with three places: **the lessons of method**, **the ladder**, **the problems of the
programme**. A world puzzle is a stone of the ladder that says its country — not a place of its own
(owner, 2026-12-14).

### 8quater.1 A problem of the programme (`track`)

- A challenge with `track: { kind: "programme", grade, unit, title, tagline }` lives **off the ladder**: numbered
  9001–9999, band `programme` (the middle band's gate: 3 counted tries + 24 h), always voiced.
- It is always reachable, takes no place among the open challenges (`max_open`), and opens no number
  (`LadderService`, `ChallengeRepository::isProgramme`). The student reads its **title** (a ladder stone shows a number only).
- **The copy** — a problem in several questions (`voiced.search.copy`): an array of `{ title, beats, keep }`. The
  questions before the last are asked one after the other in his copy and judged on the screen (verbs: say, scene,
  wait, choose, type, act); `keep` is the line that stays once a question is done. The LAST question is the
  challenge's `answer`, judged by the server with the tries, the keys and the gate; `voiced.search.last` names it.
  The copy's answers are not the gate's secret, but the validator still refuses the main answer's value anywhere
  before the gate.
- A `type` beat may name likely wrong values: `wrongs: [{ is, say }]` (an array: per-student numbers fill values, never keys).
- `world: { country, label }` on a ladder challenge writes where it comes from (« Japon »): Singapore (0123 `singapore-bars`), Japan (0127
  `cranes-and-turtles`), China (0130 `magic-square`).

### 8quater.2 Lessons of method

- One file per lesson, `content/thinking-lab/lessons/<order>-<id>.json` (schema `_schema/lesson.schema.json`):
  `letter`, `title`, `tagline`, `source` (where in the owner's book « Protocole SMART » the step comes from), a
  `scene`, `lines`, `stages` (each `{ title, beats }`, self-contained: it sets its scene first), a `card`. The method
  is the book's five steps S M A R T, plus « J'observe » as a sixth lesson (owner, 2026-12-14).
- A lesson has **no gate and no secret**: served whole. Verbs: say, scene, wait, jot, strike, next, press, choose,
  type, act, card, and the rule window — `{ rule: { title, items } }` opens it, `{ reveal: n }` (0-based) shows a
  line as Zéro says it, `{ rule: null }` closes it. The rule is stated only AFTER the stage that made him live it.
- The index carries them (`index.generated.json › lessons`); the validator checks them (`validateLessons`: schema,
  scene file, content rules, every line said somewhere, the card won once at the very end, and in `--strict` a clip
  per sentence); their clips are made by the same voice script under `voice/lesson-<id>/`.
- Server: table `thinking_lab_lessons` (the highest stage reached, `done_at`); it never goes back, and a lesson is
  finished only from its last stage.

### 8quater.3 He comes back where he left

`director.run(beats, { from })` replays the beats before `from` at once and unheard: the scene's moves with
`instant: true`, the notebook, the rule window, the last sentence shown without its voice; what he had to do is not
asked again (`scene.settle(act, args)` puts the scene in the state his gesture left). `ui.at(i)` names each beat that
starts to wait for him, and `ui.at(i + 1)` the one after it once his gesture is done (he never redoes a gesture
he finished); the screens keep it on the device (`core.jsx › place`): the session's beat, the copy's
question, a lesson's stage and beat. The server keeps what must not depend on a device: the challenge's state, the
lesson's stage. A scene family therefore accepts `instant` on every action and offers `settle`.

### 8quater.4 API and screens

```
GET  /thinking-lab                              home — now also: programme[], lessons[], cards[]; a trail stone has `voiced`, `world`, `level`, `rank` (2026-12-15)
GET  /thinking-lab/lessons/{id}                 → { lesson, progress: { stage, done } }
POST /thinking-lab/lessons/{id}/progress        { stage, done? } → { progress }
GET  /thinking-lab/lessons/{id}/voice/{line}    a clip (no gate; never a public file)
```

Every throttled route of the lab keeps its OWN counter (`throttle:N,1,tl-…`): Laravel's default key is the user
alone, so the sixty-odd clips a lesson preloads used to exhaust the progress save (429, the server kept stage 0) and
could exhaust the answer attempts. Test: `ThinkingLabSpaceTest::test_preloading_a_lesson_s_clips_never_blocks_its_progress_or_an_attempt`.

| Route | Screen |
|---|---|
| `/espace/enigmes` | the hall (`space/Hall.jsx`): one scene, three places (`data-tl-place`) — the lighthouse whose floors are S M A R T and whose lamp is the eye, the islands, the column of posters —, each with its true count; « Comment on joue » and the cards won open in a sheet |
| `/espace/enigmes/echelle` | « L'archipel des énigmes »: the sea of « Mes leçons » (`hub/portArt`), one island a level, easiest left; a tree per challenge behind him, a sprout per challenge to play. The sea moves sideways (drag, wheel, arrows, a stop per island); an island (`data-tl-level`) or « Débarquer » (`data-tl-land`) opens its page (`space/Ladder.jsx`) |
| `/espace/enigmes/echelle/niveau/:level` | one island close: its challenges as numbered stones along a path, easiest first, ten a page (`data-tl-stone`, `data-tl-state`, `data-tl-voiced`; `space/LadderLevel.jsx`), Zéro at the one to open now; a level with no challenge goes back to the archipelago |
| `/espace/enigmes/methode`, `/espace/enigmes/methode/:lessonId` | six buildings on the quay, S M A R T and the eye (`space/Lessons.jsx`) · a lesson (`player/VoicedLesson.jsx`) |
| `/espace/enigmes/programme` | the problems of the programme, posters on a wall under their chapter, eight a page (`space/Programme.jsx`) |
| `/espace/enigmes/:challengeId` | a challenge (`player/VoicedChallenge.jsx` when voiced) |

The five screens of `space/` (2026-12-17) are drawn on `hub/PortStage` like the rest of the student space: the frame is
`SpaceFrame.jsx`, the drawings `spaceArt.js`, the sheet `portLab.css`, what they compute `spaceModel.js`.

`player/core.jsx` holds what a challenge and a lesson share: the scaled stage, the voice, Zéro's bubble, the notebook,
the zone where he acts, the rule window, the bar on top, and `typo()` — French spacing at display (no « ? », « ! »,
« : », « ; », « » », « € » or « % » alone at the start of a line; formulas left as written). Sophie's notebook
turns its page when full (the newest lines stay in view, `pageStart`, `notebook.test.js`) and writes a line wider than
the page smaller, never below 14 px; a jot is still written short (a fraction as `\tfrac`). Scene families
(`player/scenes/`, each with its pure engine, its view, its `.css` and its `.test.jsx`):

| Family | Where |
|---|---|
| `sheet`, `board`, `target`, `phrasebook`, `pattern`, `testbench` | the six lessons of method |
| `well` | 0124 the snail |
| `fence` · `circle` · `bars` · `pond` · `shore` · `scale` · `ferry` · `square` · `stairs` · `streets` · `chocolate` | 0121 fence posts · 0122 handshakes · 0123 Singapore bars · 0126 lily pond · 0127 cranes and turtles · 0128 heavier ball · 0129 river crossing · 0130 magic square · 0131 staircase sum · 0132 grid paths · 0133 chocolate bar |
| `tariffs` · `shadow` · `ladder` · `marks` · `hall` · `tags` | 9001 the climbing gym · 9002 the tree's shadow · 9003 the painter's ladder · 9004 the missing mark · 9005 the school concert · 9006 the two discounts |

## 9. Planned (phases 2–7, plan §8–§15)

- **Phase 2 · Class flow:**
  - the request to the teacher and the grouped queue with its badge;
  - accept, key or in-class, and the 48 h job;
  - notifications, `ClassroomAccess`, the Classroom Mode replay and the teacher settings.
- **Phase 3 · Writing:**
  - the whiteboard seed and observation detection;
  - frozen board snapshots with a red layer;
  - photos through a shared `ImageEncoder`, with a quota.
- **Phase 4 · Motivation:**
  - points and the key stake;
  - the streak of thinking days, move cards and summits;
  - the pseudonymous weekly league;
  - the cooperative class challenge;
  - the morning reminder.
- **Phase 5:** content to 150 challenges.
- **Phase 6:** path 2.
- **Phase 7:** ratings and the edition renumbering.

## 10. Tests

| Suite | File | What it proves |
|---|---|---|
| Vitest (core) | `packages/core/thinkingLab/{expression,checkAnswer,params}.test.js` | the three shared fixtures, no `eval`, the #318 acceptance |
| PHPUnit (unit) | `tests/Unit/ThinkingLab/{ExpressionEvaluatorFixtureTest,AnswerCheckerFixtureTest}.php` | the same fixtures, PHP side |
| PHPUnit (feature) | `tests/Feature/ThinkingLabFlowTest.php` | the plan's phase-1 acceptance (1 → 2 → 3 attempts → +24 h, time travelled), honest-attempt refusals, keys, reach, open places, postpone, the primary band, twin credit, extras, access |
| PHPUnit (feature) | `tests/Feature/ThinkingLabLeakTest.php` | no answer, closed key or replay in any pre-gate response |
| Vitest (scripts) | `scripts/validate-thinking-lab.test.mjs`, `scripts/thinking-lab-oracle.test.mjs` | each validator rule; the oracle for every published challenge (none today) |
| Vitest (web) | `features/thinkingLab/{thinkingModel,serverOnly}.test.js`, `figures/figures.test.jsx` | state in words, math islands, the school's time (Europe/Paris); the server-only content; every figure and every replay layer |
| PHPUnit (feature) | `tests/Feature/TeacherThinkingLabTest.php` | the teacher preview: everything open, a tested answer judged like the student's, nothing written, a student refused (§8bis) |
| Gate | `npm run validate:thinking-lab -- --strict` (in `check:lessons`) | §5.1 |

The feature tests use a fixed content (`tests/Support/ThinkingLabFixtures.php`): the real #318 plus synthetic challenges
with marker strings, so the tests do not move when the bank grows.
