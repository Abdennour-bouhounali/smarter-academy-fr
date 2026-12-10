# Night report — 2026-12-11

One section per task, in the order they were done. Each ends with the battery level.

## Task A — the old versions are deleted (commit `793df83b`, pushed to `dev`)

**What was deleted**

- **The way in.** `?monde=<word>` opens no world any more. Only `?monde=1` is read (`lessonEntry.js › opensWorldNow`).
  The `keep` map left the lessons, their blueprints, `scripts/lib/lessonGlue.mjs` and `scripts/world2d-new.mjs`.
- **The road of the thirteen lessons already in the new look** (ch. 2 all 4, ch. 5 all 3, ch. 6
  `racine-carree-en-probleme`, ch. 8 all 4, ch. 9 `etendue-d-une-serie`): `world/places.js` and its test, in each.
  These lessons now stand on a new small function, `kit2d/lesson.js › storyLesson`.
- **Five worlds**, after a grep showed no lesson opened them: `slab-yard`, `vault`, `riddle-isle`, `grand-zoom`,
  `number-gallery`. Their engines, components, stylesheets and their lines in `worlds.js` and `worldKinds.js` are gone.
- **Seventeen scene kinds of `tunable-world`** that no remaining lesson mounts, with their stylesheets.
- **Their walks and tests:** 32 walk files, two walk libraries, and the test cases that named deleted things.
- The commit removes 60 784 lines and adds 750, in 348 files.

**What was kept, and why**

- `tunable-world` still runs the unconverted lessons. It goes with its last one.
- `divisor-isles` and `nile-pyramids` (3D) stay until their chapters' 2D lessons are walked green.
- The folders `slabYard/`, `vault/`, `numberGallery/`, `grandZoom/` and `riddleIsle/` still exist, much smaller. They
  hold pure code that unconverted lessons, the lab and kit2d import. `slabYard/SlabYard.jsx` is the shell of every flat
  world. The head comment of each file says what is left.

**Checks**

| Check | Result |
|---|---|
| road walk, `tunable-world.mjs --lesson=mettre-un-probleme-en-equation` | 1227 ok, 0 FAIL |
| `talent-show.mjs`, whole | 962 ok, 2 FAIL (see below) |
| `talent-show.mjs` from its teacher section, after the fix | 77 ok, 0 FAIL |
| a training level, `?monde=1&jouer=1:1`, in the judo world | opens and is styled (looked at in a screenshot) |
| web tests, `src/lessons` and `src/features/classSession` | 4821 passed, 1 failed (not mine, see below) |
| web tests, the rest | 4985 passed |
| `check:lessons` | green, entry 211.3 KB gzip (budget 212) |
| `check:unused`, `check:unreached`, `check:format` | green |
| ESLint on my 167 files | clean |
| script tests `world2d-new`, `lesson-build` | 14 passed |

The 2 FAIL of the whole talent-show walk came from my own new check: it ran the world's 12 px text rule on the lesson's
home. I replaced it with a plain screenshot in the fourteen walks. Only the talent show's end section was walked again;
the other thirteen kit2d walks were not re-run after this edit.

**Voice:** no characters sent.

**Decisions I took alone**

1. `mission-isle` and `root-courts` are not removed. Tests of the 3D kit, the validators and the class session use
   them as fixtures. They can leave with the 3D kit.
2. The slab yard's own journey (`slabYard/engine/core.js › mountYard`) is still in the engine. No lesson opens it. It
   shares its file with the rounds that training levels play, so I did not cut it.
3. The atelier's mission mode is kept whole. Its host was the gallery world, now deleted, but
   `MachineAtelier.jsx` still carries the mode and its tests play it. Four lines in `scripts/check-unused.mjs` name
   its exports as kept. Whether missions come back or leave is yours to say.
4. Old yard data of the converted lessons (machine levels, locks, written answers) stays where the platform or the
   mission tests still read it.
5. `CLAUDE.md`, `GAME_WORLD.md` and `FRANCE_REBUILD_PLAN.md` were not updated, as the brief says. They still describe
   the deleted worlds.

**Not checked, or unsure**

- **Two tests fail that are not mine:**
  - `src/lessons/common/unbreakableCounters.test.js` names `features/madar/components/Results.jsx:75` (the other
    session's uncommitted file);
  - `scripts/legacy/legacy-scripts.test.mjs › planRetire` says « thales-3e is already retired » since commit
    `b578e601`.
- The lesson's home shows text under 12 px on the hub's signs (« RÉVISION » 8.6 px, « BREVET » 10.4 px, « LABO »
  11.2 px) and cuts the title « La soirée des tale… ». I did not touch the hub.
- The market's scale scene lost a stylesheet that used to override three of its rules by a name collision. I looked at
  it in the walk's screenshots: awning, beam and pans are drawn correctly.
- Not run: the full ESLint, a production build beyond the entry-budget one, the walks of the unconverted lessons other
  than `mettre-un-probleme-en-equation`.

**Battery:** 78 %, charging.
