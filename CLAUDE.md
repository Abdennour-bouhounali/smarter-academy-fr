# smarter-academy-fr — the French platform, being rebuilt on the DZ core

Mathematics for the French collège (6e, 5e, 4e, 3e), in French, left to right. **This repository is in the middle of a
rebuild: read `docs/FRANCE_REBUILD_PLAN.md` FIRST — it is the programme, the decisions and the progress log.**

| Where | What |
|---|---|
| `apps/web` | the React app (Vite, JSX — no TypeScript). The lesson engine: `src/lessons/common/`. A lesson will live in `src/lessons/college/<grade>/<theme>/<unit>/<lesson>/` — **FORTY-SEVEN lessons exist** (3e whole since 2026-12-15) (3e; the end-of-chapter lessons « Vers le brevet » / « Bilan » were DELETED for good by the owner on 2026-12-10, never rebuild one — a chapter ends on « La rue du chapitre »; since 2026-12-05 the chapter « Vitesses, débits et volumes » is whole; since 2026-12-05 the third of « Grandeurs composées et volumes », `grandeurs_mesures/grandeurs-et-volumes/conversions-grandeurs-composees`, NOT validated by the owner: three more rooms of the same swimming pool on its opening day — a speed between km/h and m/s, a flow in another unit, the power of ten of an area and of a volume —, on the new scene kind `convert`, GAME_WORLD.md « The kind `convert` », « Lesson Z » (since 2026-12-12 it OPENS in its own flat world `water-service` on kit2d, walk `apps/web/e2e/water-service.mjs`; the road is no longer reachable); since 2026-12-05 the second of « Grandeurs composées et volumes », `grandeurs_mesures/grandeurs-et-volumes/grandeurs-composees`, NOT validated by the owner: three more rooms of the same swimming pool the day before it opens — two measures and their quotient, a measure found by a product or a quotient, the unit of a calculation worked on a board —, on the new scene kind `rate`, GAME_WORLD.md « The kind `rate` », « Lesson Y » (since 2026-12-12 it OPENS in its own flat world `fire-cadets` on kit2d, walk `apps/web/e2e/fire-cadets.mjs`; the road is no longer reachable); since 2026-12-05 the first of « Grandeurs composées et volumes », `grandeurs_mesures/grandeurs-et-volumes/volume-boule-et-assemblages`, NOT validated by the owner: a STORY road of `tunable-world`, « Le centre aquatique » — a swimming pool's equipment rooms, where a thing is lowered into a full basin and the water it pushes out is its volume, on the new scene kind `solid`, GAME_WORLD.md « The kind `solid` », « Lesson X » (since 2026-12-12 it OPENS in its own flat world `chocolate-workshop` on kit2d, walk `apps/web/e2e/chocolate-workshop.mjs`; the road is no longer reachable); since 2026-12-05 the chapter « Trigonométrie » is whole; since 2026-12-05 the third of « Trigonométrie », `espace_geometrie/trigonometrie/resoudre-un-triangle-rectangle`, NOT validated by the owner: three more places of the same park — the rope workshop, the great mast, its two guy-wires —, GAME_WORLD.md « Lesson W » (since 2026-12-12 it OPENS in its own flat world `preau-site` on kit2d, walk `apps/web/e2e/preau-site.mjs`; the road is no longer reachable); since 2026-12-05 the second of « Trigonométrie », `espace_geometrie/trigonometrie/calculer-un-angle`, NOT validated by the owner: three more places of the same park — the children's slide, the climbing net, the safety sheet —, GAME_WORLD.md « Lesson V » (since 2026-12-12 it OPENS in its own flat world `sailing-base` on kit2d, walk `apps/web/e2e/sailing-base.mjs`; the road is no longer reachable); since 2026-12-05 the first of « Trigonométrie », `espace_geometrie/trigonometrie/cosinus-sinus-tangente`, NOT validated by the owner: a STORY road of `tunable-world`, « Le parc dans les arbres » — a treetop park whose zip-lines, cables and rope ladder are right triangles, on the new scene kind `slope` (ONE kind for the whole chapter), GAME_WORLD.md « The kind `slope` », « Lesson U » (since 2026-12-12 it OPENS in its own flat world `agility-club` on kit2d, walk `apps/web/e2e/agility-club.mjs`; the road is no longer reachable); since 2026-12-05 the chapter « Statistiques et probabilités » is whole; since 2026-12-05 the fifth of « Statistiques et probabilités », `frequence-et-probabilite`, NOT validated by the owner: three more stands of the same fair — the maths club's spreadsheet that plays a wheel, a launcher of a thousand throws, a mystery die judged against its model, on the new scene kind `trials`, GAME_WORLD.md « Lesson T » (since 2026-12-12 it OPENS in its own flat world `school-fablab` on kit2d, walk `apps/web/e2e/school-fablab.mjs`; the road is no longer reachable); since 2026-12-05 the fourth of « Statistiques et probabilités », `probabilite-deux-epreuves`, NOT validated by the owner: three more stands of the same fair — a photo booth with two wheels, the giant dice, the wheel of stars spun twice, ranged in a double-entry table, on the new scene kind `pairs`, GAME_WORLD.md « Lesson S » (since 2026-12-12 it OPENS in its own flat world `school-chime` on kit2d, walk `apps/web/e2e/school-chime.mjs`; the road is no longer reachable); since 2026-12-05 the third of « Statistiques et probabilités », `probabilite-une-epreuve`, NOT validated by the owner: three more stands of the same fair — a wheel of colours, a duck pond, a wheel of stars, whose equal parts are counted, on the new scene kind `chance`, GAME_WORLD.md « Lesson R » (since 2026-12-12 it OPENS in its own flat world `games-saturday` on kit2d, walk `apps/web/e2e/games-saturday.mjs`; the road is no longer reachable); since 2026-12-05 the second of « Statistiques et probabilités », `histogramme`, NOT validated by the owner: the same fair's throwing lawn and sack race — a lawn cut in bands whose piles of throws are the histogram, on the new scene kind `bands`, GAME_WORLD.md « Lesson Q »; since 2026-12-05 the first of « Statistiques et probabilités », `organisation_gestion_donnees_fonctions/statistiques-et-probabilites/etendue-d-une-serie`, NOT validated by the owner: a STORY road of `tunable-world`, « La fête du collège » — the basket stand of the school fair, a team's scores are columns of balls (a ribbon for the range, the columns levelled for the mean, lined up for the median), on the new scene kind `scores`, GAME_WORLD.md « Lesson P » (since 2026-12-09 it OPENS in its own flat world `orchard-day` « La journée au verger » on kit2d, GAME_WORLD.md « La journée au verger », walk `apps/web/e2e/orchard-day.mjs`; the fair's road stays at `?monde=reglable`); since 2026-12-02 the four of « La notion de fonction », `organisation_gestion_donnees_fonctions/la-notion-de-fonction/`, NOT validated by the owner, three which since 2026-12-03 open in the flat world `tunable-world` « Le monde réglable » — GAME_WORLD.md « Le monde réglable », « Lesson A » — while their first world `number-gallery` « La galerie des nombres » stays at `?monde=galerie`; since 2026-12-01 the five of « Résoudre des équations », `nombres_calculs/resoudre-des-equations/`, NOT validated by the owner, four on the FLAT world `vault` « La chambre forte » — the slab yard's engine with a skin and six locks, GAME_WORLD.md « The vault »; the vault was REFUSED by the owner as a game design on 2026-12-02 and the unit's four lessons now play in the flat world `riddle-isle` « L'île aux énigmes », its own engine, GAME_WORLD.md « The island » (since 2026-12-04 the FIRST lesson of « Fonctions linéaires et affines », `modeliser-avec-une-fonction`, is built and published locally on a STORY road of `tunable-world`, « En route pour la fête »: two taxis then Léa's kitchen scale, the scene kind `meter` (since 2026-12-09 it OPENS in its own flat world `party-road` on kit2d, GAME_WORLD.md « En route pour la fête », walk `apps/web/e2e/party-road.mjs`; the road stays at `?monde=reglable`); in a story world Zéro is drawn the way he travels — no scooter in a taxi, on a barge or indoors — and the place fills the whole screen, GAME_WORLD.md « A STORY world »; since 2026-12-04 the chapter's second lesson `fonction-lineaire` is built and published locally the same way, « La randonnée au lac » — a fountain, a trail, other walkers, a hut's kitchen, on foot, GAME_WORLD.md « Lesson F » (since 2026-12-06 it OPENS in its own new flat world `ligne-express` « Ligne Express » — an evening of deliveries on a cargo bike: a check-up of prerequisites, four places played freely then tested then written as on the brevet, the lesson's windows in « 📘 Fiche » at any moment, a last round; full width, → / ← speed on the rides; the check-up (easy questions first) and the last round are a platform run with no clock and no speed control — answer parcels he jumps to catch (owner, 2026-12-06); GAME_WORLD.md « Ligne Express », walk `apps/web/e2e/ligne-express.mjs`; since 2026-12-07 the owner's eight decisions on the council's plan `docs/reports/ligne-express-council-plan.md` are built — two typed calculations per ride, a free bike look, music in the places, a pause with tests without obstacles, « aidée » answers never sent as evidence, a score that only goes up, the convoy a relay; the same day « 🗺️ Le plan » (a teacher opens any stop, a student those he reached), a voice no step cuts, round 6 — the evening passes, designed rides with a jump and a turbo, deliveries, badges — and the station rebuilt as a pit stop (a plug he drags into a pack of 100 cells), GAME_WORLD.md « The game feel — round 6 », « The station »; the hike stays at `?monde=randonnee`; the owner played the new station once, nothing else since; the same day his word « execute the plan » started the lesson-structure plan `docs/reports/ligne-express-lesson-structure-plan.html` — an opening question proved at the end, each place in five beats (vivre, dire, prévoir, varier, écrire), mistake families and their repair, a seventh stop « Le dépôt », a last round in three parts, mastery in three bars, outings on later days; what is built and what is not: GAME_WORLD.md « The lesson's structure », not played by him); since 2026-12-05 the third, `fonction-affine`, the same way, « La tour panoramique » — the lifts of a tower, the car park under the ground, a mystery cabin, GAME_WORLD.md « Lesson G » (since 2026-12-08 it OPENS in its own flat world `panoramic-tower` on kit2d, GAME_WORLD.md « La tour panoramique », walk `apps/web/e2e/panoramic-tower.mjs`; the road stays at `?monde=reglable`); since 2026-12-05 the fourth, `pourcentage-d-evolution`, the same way, « L’atelier d’affiches » — a machine that enlarges, one that reduces, machines that lost their label, on the new scene kind `percent`, GAME_WORLD.md « Lesson H » (since 2026-12-09 it OPENS in its own flat world `affiches-du-vernissage` on kit2d, GAME_WORLD.md « Les affiches du vernissage », walk `apps/web/e2e/affiches-du-vernissage.mjs`; the road stays at `?monde=reglable`); since 2026-12-05 the chapter is whole; since 2026-12-04 `mettre-un-probleme-en-equation` opens instead a STORY road on `tunable-world`, « Du canal au marché »: a canal lock then the market's balance, GAME_WORLD.md « A STORY world »; since 2026-12-05 `equation-produit-nul` opens a story road too, « Le ciné-club » — a projection room whose image is a product, on the new scene kind `screen`, GAME_WORLD.md « Lesson I »; and `equation-x-carre-egal-a`, « La soirée photo », on the same kind's SQUARE screen (x and −x give the same area), GAME_WORLD.md « Lesson J »; and `calculer-avec-des-fractions`, « Le bar à jus » — a graduated tank of juice he serves and cuts, on the new scene kind `jug`, GAME_WORLD.md « Lesson K » —, so the chapter's four lessons were story roads — since 2026-12-12 each OPENS in its own flat world on kit2d, `reuse-workshop`, `water-jets`, `skate-park`, `island-day` (walks `apps/web/e2e/<world>.mjs`), and the roads are no longer reachable; the island stays at `?monde=ile`); since 2026-12-01 the five of « Développer et factoriser », `nombres_calculs/developper-et-factoriser/`, NOT validated by the owner: `oppose-d-une-expression`, `double-distributivite`, `difference-de-deux-carres`, `prouver-avec-le-calcul-litteral` on the FLAT world `slab-yard` — a 2D board of slabs, no three.js, GAME_WORLD.md §2ter-4 — (since 2026-12-05 `oppose-d-une-expression` opens instead a STORY road of `tunable-world`, « Le jardin partagé » — a greenhouse where a slip of movement is cancelled by its opposite, on the new scene kind `nursery`, GAME_WORLD.md « Lesson L » (since 2026-12-09 it OPENS in its own flat world `bd-festival` « Le festival de la BD » on kit2d, GAME_WORLD.md « Le festival de la BD », walk `apps/web/e2e/bd-festival.mjs`; the garden's road stays at `?monde=reglable`); and `double-distributivite` the same garden's plan — a plot (x + a) by (cx + d) that a tape measures, on the new scene kind `plot`, GAME_WORLD.md « Lesson M » (since 2026-12-09 it OPENS in its own flat world `cake-frame` « Le cadre extensible » on kit2d — a pastry shop's extensible cake frame, GAME_WORLD.md « Le cadre extensible », walk `apps/web/e2e/cake-frame.mjs`; the garden's road stays at `?monde=reglable`); and `difference-de-deux-carres` the same garden — an exchange of land, a pond, a square, on the same kind's square plot, GAME_WORLD.md « Lesson N » (since 2026-12-10 it OPENS in its own flat world `judo-tournament` « Le tournoi de judo » on kit2d — a judo club's tatamis made of mats, a strip that changes side, a post's corner dragged to its area, a square built from a rack, GAME_WORLD.md « Le tournoi de judo », walk `apps/web/e2e/judo-tournament.mjs`; the garden's road stays at `?monde=reglable`); and `prouver-avec-le-calcul-litteral` the garden's greenhouse — a programme of calculation is a planting slip played on the bench, on the new scene kind `recipe`, GAME_WORLD.md « Lesson O » (since 2026-12-10 it OPENS in its own flat world `talent-show` « La soirée des talents » on kit2d — a magician's tricks played with envelopes, cards and trays, ropes between brackets, two machines fed number cards, theatre seats, GAME_WORLD.md « La soirée des talents », walk `apps/web/e2e/talent-show.mjs`; the garden's road stays at `?monde=reglable`) —, so the chapter's four lessons are story roads; the slab yard stays at `?monde=dalles`); `triangles-semblables`, 2026-11-27, world `nile-pyramids`): `decomposer-en-facteurs-premiers`, `trouver-le-pgcd`, `fraction-irreductible` and `multiples-et-diviseurs-communs` (`nombres_calculs/multiples-et-diviseurs/`, world `divisor-isles` until 2026-12-11 — each now OPENS in its own flat world on kit2d: `honey-harvest`, `nest-boxes`, `mural-wall`, `automata-museum`; the unit's four lessons are complete, so its summary page exists), `thales-configuration-papillon` and `triangles-semblables` (`espace_geometrie/thales-et-triangles-semblables/`, world `nile-pyramids` until 2026-12-12 — each now OPENS in its own flat world on kit2d: `orienteering-race`, `giant-game` —; its code was one with Algeria; since 2026-11-27 France adds pieces of its own, the owner's decision) |
| `packages/core` | pure logic: the curriculum (`curriculum/fr/`: catalogue, programme, learning net, school calendar), number formats, progress, the practice evaluator |
| `apps/api` | the Laravel API. Tests: `cd apps/api && php8.4 artisan test` (in-memory SQLite) |
| `content/` | exercise banks, class tests, thinking-lab challenges — all EMPTY today |
| `docs/` | `FRANCE_REBUILD_PLAN.md`, the contracts (`docs/architecture/`), the official French texts (`docs/curriculum/officiel/`), the review sheet of each grade's net (`docs/curriculum/net-<grade>/`; the FR↔DZ table in `net-3e/`), the research behind the beyond-programme points (`docs/curriculum/recherche/`) |

## Where this repository comes from, and what is true today (2026-11-22)

- It was the old French site (`0ddfb98`). **Since 2026-11-23 `main` is the rebuild, deployed to smarter-academy.fr** onto the
  existing database (plan §9); every push to `main` deploys. On 2026-11-22 the branch `rebuild/dz-core` replaced
  the whole tree by the Algerian platform's (`smarter-academy-dz`, `dev` at `7f4cef1c`), which was far ahead, and
  started turning it into the French product. Commit `049380e` holds that import whole: `git show 049380e:<path>`
  reads any Algerian file that was since deleted.
- **Done**: every Algerian lesson, exercise bank, class test, textbook source and the three legacy lesson systems are
  deleted; the tree is the lesson ENGINE and the SHELL around it. The old site's 82 collège chapters, played for a while as « legacy » lessons, were deleted
  for good on 2026-12-11 (owner: « delete them too: the student will see them as coming soon »): a lesson of the net with
  no new version is « Bientôt », a check-up's topic whose lesson is not built is a name without a link, and their codes stay
  in the lock's `retired` record, never used again; the official French texts are filed; **the net of
  the four grades is live** (`packages/core/curriculum/fr/`; none validated by the owner; one review sheet per grade,
  `docs/curriculum/net-<grade>/REVIEW.md`): 3e 13 units, 47 lessons — ALL FORTY-SEVEN built and `available` (since 2026-12-15; the last four, each in its own flat world on kit2d: `effet-d-une-homothetie` in `soap-workshop`, `boucles-et-conditions` in `tennis-club`, `demontrer-en-geometrie` in `moving-day`, `scripts-en-parallele` in `game-jam`, walks `apps/web/e2e/<world>.mjs`; not played by the owner) —, 157 learning
  points, 55 items; 4e (2026-11-30) 13 units, 58 lessons, 195 points, 79 items; 5e (2026-11-30) 13 units, 64 lessons,
  213 points, 99 items; 6e (2026-11-30) 16 units, 66 lessons, 211 points, 107 items — learning-point ids locked, no
  stub left, `beyondProgramme` points (R2 / R3) always last; `npm run lesson:brief -- <code>` prints what a lesson must teach; the server side of the payment switch
  is built (plan §4ter) — payments are CLOSED by default.
- **Done in the API** (2026-11-22): names in Latin letters, every e-mail and message in French, `Europe/Paris` and a
  Monday–Friday week, euros, the books store off (`BOOKS_ENABLED`), registration closed by default, payments closed
  by default (`PaymentGate`).
- **Done in the web**: the payment switch (`context/PaymentsContext.jsx` — nothing sells and nothing locks while
  closed; the admin's panel « Paiement en ligne »), and `config/features.js`: books, daily challenge
  and the 6e diagnostic are OFF until their French content exists; the thinking lab « Le labo des énigmes » is ON since
  2026-12-15; the compass is ON since 2026-12-13 (« Ma boussole », a
  playable diagnostic that ends in « Ton plan », YEAR_COMPASS.md §2 and §10).
- **Done in the web** (2026-11-23): the whole interface is FRENCH, left to right — `i18n/locales/fr/`, `locale.js`
  (`fr-FR`, `Europe/Paris`), the kit's and the worlds' sentences, the tests, the walks' handles, names in Latin
  letters, euros (`utils/money.js`). `src/test/noArabic.test.js` refuses an Arabic character anywhere in `apps/web`
  except the books store (switched off). The routes are French words (`/parent`, `/etablissement/…`,
  `/enseignant/seance/…`, `/espace/enigmes`); the old transliterated paths have NO redirect.
- **Accounts created by a school or a teacher are CLOSED** behind an admin switch (`ManagedAccountsGate`; the admin's
  card « Comptes créés… » in Réglages › Plateforme; `hooks/useManagedAccounts.js` hides the roster import and the credential
  buttons of the teacher's and the school's spaces while closed, and fails closed).
- **NOT done yet — do not be surprised**: the FIRST lesson's screens were walked at 1366×768 (`apps/web/e2e/lessons/`);
  on 2026-11-23 the pages around it were looked at ONCE on a real local API (port 8010, SQLite, demo seed — plan §9):
  the public pages, the student's home / lessons / chapter / practice / « Moi », the teacher's home / classes / lesson
  tools, the admin dashboard. The rest of the shell (the math lab, the games, the parent's and the school's spaces, most
  admin pages) has NOT been seen, and the shell's walks have not run since the translation; the API has never run on MySQL; a local SQLite database exists for manual looks (`apps/api/database/database.sqlite`,
  demo seed) — the lesson walks need none: they double the server in the browser; the math lab's walks still open the hidden lycée
  side; a few comments in `apps/api` and `packages/core` still cite Arabic.
- **The two products are 100% separated** (owner): two repositories, two databases, two deployments, no shared runtime,
  no shared package, no country switch, no locale parameter. This repository holds ONE language.

## Start of a session

0. **`docs/TWO_PLATFORMS_PLAN.md`** — the CURRENT plan (2026-11-24): how France and Algeria are developed together, the
   lean lesson pipeline (Opus generates, two quality gates), the two tests to run (the PGCD, Thalès). Not run yet.
1. `docs/FRANCE_REBUILD_PLAN.md` — the status line at its top, §4 (what the current step must leave behind), §7 (what
   waits for the owner), §9 (the log; its first line is a working rule about commits).
2. `docs/README.md` — which document is authoritative for what, and which ones still describe unconverted code.
3. The contract of the area you touch, then the code. Language, register, vocabulary, typography, formats, content
   rules: `docs/architecture/FRENCH_LANGUAGE_CONTRACT.md`. The curriculum: `docs/curriculum/officiel/README.md`.

## The owner's rules — they hold in EVERY task

**The other platform**
- **Never write in `smarter-academy-dz`** (owner, 2026-11-22: « do not touch the dz platform »). Read it freely — it is
  the reference of the engine and the source of a lesson that teaches the same thing. Never use its databases either:
  its local API tests use MySQL `smart_academy_test`; this repository's use in-memory SQLite.

**Git and production**
- Commits and pushes are allowed in this repository (owner, 2026-11-22). Work on `rebuild/dz-core`. **Ask before the
  push that replaces `main`**: `main` deploys to French production. The deploy and publish workflows are skipped unless
  the repository variable `FR_REBUILD_CUTOVER_APPROVED` is `yes` — only the owner sets it.
- While agents share this folder, **every commit names its paths** (`git commit … -- <paths>`): a commit without a
  path list takes what another agent has staged.
- No real user and no real subscriber exists (owner, 2026-11-22): the French database is created fresh; nothing of
  the old site is preserved.

**The curriculum**
- **Programme items come from the official French texts and from nothing else** (`docs/curriculum/officiel/`): never a
  textbook, a tutoring site or the old site's catalogue. What the texts do not say is marked
  `[À VÉRIFIER DANS LE PROGRAMME OFFICIEL]`, never invented. A learning point beyond them is allowed only as
  `beyondProgramme` (always its lesson's last points), sourced in `docs/curriculum/recherche/` (owner, 2026-11-30: points
  some teachers still teach in that grade, shown apart from the official ones).
- **Every lesson is generated from scratch from the learning points of the net.** When the Algerian platform already
  has a lesson that teaches the same learning point, it is reused: brought over by a tool of THIS repository that
  reads the Algerian one and converts it (plan §8). The world, the engine and the kit are always the same.
- A learning-point id (`<grade>_<lessonCode>_P<n>`) is opaque and append-only: never reorder a lesson's points.

**Pedagogy — kept from the Algerian platform, word for word in spirit**
- **The official text says WHAT, never HOW**: own contexts, own numbers, own wording; the platform is independent
  from every textbook and never sends a student to one.
- **Discover, don't be told**: the student acts first; a rule gets its name only after he has it. In a v2 lesson no
  rule is told: each key is FORGED by the student (predict → write his rule → the world tests it on his own evidence
  → seal → use → only then its name). The verdict is what the world does, never « faux ».
- **Show your limit**: a lesson that merely works is not done.
- **A class test never changes a student's progress.** Only exam-format first tries are evidence, and the SERVER
  re-computes their verdict. A student's private answers are never read by a teacher, a school or a parent.

**Content and culture** — `FRENCH_LANGUAGE_CONTRACT.md` §9; several lines wait for the owner (plan §7). Until he
answers: neutral everyday French contexts, euros, no religion, no brand, no betting; a die or an urn is an experiment.
- **Lesson content is drawn in code, never a generated image**: inline SVG and styled DOM, text as live DOM text. It
  must react to the student, be exact, and be testable. Generated images are for marketing surfaces only.

**Screens and writing**
- **ONE screen size: 1366×768, alone** (owner, 2026-11-19, kept). A lesson is built, walked and looked at at that
  size. Phones are paused.
- Nothing scrolls in a world; no back-and-forth: what a question asks the student to look at is on its screen.
- **No number is reached press by press** (owner, 2026-12-05, after « La fontaine » asked for 150 with a « + »): a
  number a student sets is TYPED, and the screen says so (the field in focus shows a caret and « ⌨ tape le nombre »);
  every − / + repeats while it is held (`lessons/common/holdRepeat.js`); a control that would take more than a
  dozen presses from end to end must offer typing. Before a lesson is called done, count the presses of its
  longest answer.
- A typed answer is entered in its own shape; a formula never breaks across two lines. LaTeX in an ordinary JS string
  takes TWO backslashes.
- Shapes are the brand blue (`nav-accent`), never black; dark ink is for text. A card is four lines at most.

**Who does what, and the limits of this machine**
- **Fable orchestrates, Opus codes**: the main session designs, briefs the agents, reviews what they return, runs the
  checks and reports. Agents write the code — except a task judged complicated.
- Agents that write at the same time own files that do not overlap; each brief says which.
- **As many heavy jobs at once as the machine can take** (a walk, the web suite, a build, lint, the voice; owner,
  2026-12-11): `scripts/wait-heavy.sh [MB]` before each one — it reads the memory and the load only (no battery, no count of jobs) —, and
  `scripts/watch-machine.sh` while they run. Agents run only the tests of what they touched, with `--maxWorkers=2`.
- **A test is deleted only when the thing it tested is deleted.** Never weaken an assertion, never skip.
- **Report honestly**: what failed, what was not checked, what you are unsure of. An agent's report is not a fact:
  re-run its numbers before committing.

## The lesson engine

A v2 lesson is **content plus, at most once per unit, one world mechanic**:
- the kit `apps/web/src/lessons/common/gameworld/kit/` (screens, the world runtime, the rule forge, the exam sitting,
  the trainer) names no lesson and no world; a world `gameworld/<world>/` is a mechanic (`divisorIsles`, `rootCourts`,
  `missionIsle`); a lesson's content is in ITS folder and declared in ITS `lesson.pack.js` — no list elsewhere names a
  lesson. After writing a pack: `npm run generate:lesson-index`.
- a lesson's `routes.jsx` calls `buildLessonRoutes` of `lessons/common/lessonRoutes.jsx`; its `index.jsx` renders
  `lessons/common/components/LessonIndex.jsx`.
- around it: the launch kit (`launchkit/`, fifteen families since 2026-12-03 for the four compiler-built 3e chapters, `familiesAlgebra.js` / `familiesFunctions.js`; a flat world's student does not meet them yet), the lesson lab (`lessonlab/`; since 2026-12-03 « Mon labo » is a
  workbench of TWENTY-FOUR ateliers (the twenty-fourth, `series-atelier` « L’atelier des séries », 2026-12-08, the lesson `etendue-d-une-serie`; the twenty-third, `convert-atelier`, 2026-12-05, the lesson `conversions-grandeurs-composees`; the twenty-second, `rate-atelier`, 2026-12-05, the lesson `grandeurs-composees`; the twentieth, `trig-atelier`, 2026-12-05, serves the whole chapter « Trigonométrie »; the twenty-first, `volume-atelier`, 2026-12-05, the lesson `volume-boule-et-assemblages`), one per built lesson with a world of the first chapters, on the kit `workbench/tools/labKit.jsx` — a wall of real
  situations, several views, alive on arrival, `LESSON_LAB.md` §0; walk `apps/web/e2e/lab-workbench.mjs`; a new lesson's
  tool is an atelier of that level), the class session (`features/classSession/`), the practice engine and the exam sheet.
- **A 2D lesson game (a flat world) is held to the standard of `GAME_WORLD.md` §0** (owner, 2026-12-08: the prototype
  « Ligne Express » is the level; principles and shared machinery travel, its story, places, gestures and drawings never
  do; its checklist is part of « done », `LESSON_V2.md` §3).
- Contracts: `LESSON_V2.md`, `GAME_WORLD.md`, `LAUNCH_KIT.md`, `LESSON_LAB.md`, `CLASS_SESSION.md`,
  `EXERCISE_CONTRACT.md`, `LEARNING_NET.md` — imported from the Algerian platform and corrected for this tree.
- `.claude/skills/lesson-v2/` is the FRENCH skill (2026-11-23): its first stage is « Port before you build » — what
  the Algerian platform already has for the same learning points is ported and adapted, only the rest is built. Its
  table of trusted screens is empty: the first French lesson walks every screen.

## Checks

| Command | What it guards |
|---|---|
| `npm test` — or `npx vitest run` in `packages/core`, `apps/web`, `--dir scripts` at the root | unit tests |
| `cd apps/api && php8.4 artisan test` | the API, on in-memory SQLite. 8 tests need MySQL and do not pass there: `DbBackupCommandTest` ×6, `MathLabFileFlowTest::test_l_ajout_verrouille…`, `PracticeEvidenceConvergenceTest::test_there_is_no_second_mastery_table` — NOT confirmed on MySQL |
| `npm run lint` | ESLint on the tree |
| `npm run check:unreached` | no dead file. Its `KEPT` list names the files of the lesson path that no lesson mounts yet: each line leaves when the first lesson reaches it |
| `npm run check:unused` | unused exports and i18n keys; its baseline only SHRINKS |
| `npm run check:format` | Prettier on the listed areas |
| `npm run check:lessons` | the validators, the generated indexes, the net, the calendar (which passes while saying the French year is not written), the entry budget (212 KB gzip) |
| `E2E_BASE=http://localhost:<port> E2E_SIZE=1366x768 node apps/web/e2e/lesson.mjs <lesson> all <outDir>` (then `sitting`, alone) | a lesson's walks at 1366×768, on a running `vite` of this tree — green for `decomposer-en-facteurs-premiers`. The shell's walks (`node apps/web/e2e/<walk>.mjs`) were rewritten for French and NOT run; `_phase6-activation.mjs` and `access-limits.mjs` fail while payments are closed |

Generators: `generate:lesson-index`, `generate:lab-order`, `generate:learning-net`, `generate:compass-index`,
`generate:lp-lock` (after APPENDING a learning point; it refuses a reorder on a built lesson).
`check:activation-drift` needs a local database (MySQL `smart-academy-db`; it agrees with the catalogue since 2026-12-05).
A compiled bank's answers are re-computed by its oracle module `scripts/practice-oracle/<lesson>.mjs` (one function per
family, EXERCISE_CONTRACT.md « Independent oracle »): a new lesson writes its own with its bank.

## Documentation — part of every task

A change that makes a document false corrects that document in the SAME task: an architecture, a contract, a reusable
pattern, a rule of lesson generation, a convention of the interface, a new check. The CURRENT CODE is the source of
truth: never document what is not implemented; mark it `Planned`. Prefer correcting the authoritative document over
adding a file. End every task's report with which documents changed, or why none had to.
`docs/FRANCE_REBUILD_PLAN.md` §9 gets a line for every step finished.

## The brand

The mark is an open ring holding an isometric cube; every logo file is generated by
`python3 scripts/brand/build-logo.py` — never redrawn. Whether France keeps this mark or the old site's logo and
colours is an open decision (plan §7, 8). Rules: `docs/architecture/BRAND.md`.

## Sound as one system (founder, 2026-12-10)

Every effect, music and voice goes through `apps/web/src/sound/service.js` — `docs/architecture/SOUND.md` is the
authority. Real recordings only (CC0, one `SOURCES.md` per folder of `public/sounds/`, checked by
`src/sound/sources.test.js`); ONE music, « Quiet Study Groove », in the student's space and every lesson and game; three
switches of the account (Effets, Musique, Voix) read by every key; nothing before the first gesture; « Aujourd'hui »
speaks by default, other places only on their own key. Walk: `apps/web/e2e/sound.mjs`.

## La page de révision (owner, 2026-11-26)

**Every v2 lesson with a world also has its revision page** (`revision.js`): `docs/architecture/REVISION_PAGE.md` §2. A unit
gets its summary by itself as soon as ONE of its lessons is complete (owner, 2026-12-10: « show what exists »). « No rule
is told » does NOT apply to these two.

**« Résumé du chapitre » is, for the student, « La rue du chapitre »** (owner, 2026-12-10: proposition C;
`features/revision/ChapterStreet.jsx`, pure part `street.js`; REVISION_PAGE.md §5): a shop per lesson whose sign is the
lesson's TITLE (the story's name small), its ideas in windows bordered by his deck's trays, an idea opened in place with
its method to reorder and its doors, « Trouve les intrus »; a lesson to come or not his to open is a shutter down. Doors:
the chapter screen, « Je m'entraîne ». The teacher keeps the tables, and they are what
prints. Walk: `apps/web/e2e/chapter-summary.mjs`.

**Since 2026-12-09 / 2026-12-10 the lesson's home has THREE doors** — « Révision », « Mon labo », « Espace brevet » —
on the hub screen drawn, since 2026-12-17, as a console on a desk, the same for every lesson (`docs/architecture/STUDENT_HUB.md` §1quater). « Fiche de connaissances » is DELETED
(page, doors, `?outil=fiche`; the knowledge data and the teacher's board stay). The student's « Révision » is ONE mode,
THE DECK (`features/revision/RevisionDeck.jsx`, REVISION_PAGE.md §4): a lesson writes its own `deck.js` beside its pack
(with a `deck.test.js` that re-computes its numbers), else its deck is read from `revision.js`. Each of these pages
opens beside the nav bar and takes the whole screen only on its full-screen key. Walk: `apps/web/e2e/lesson-doors.mjs`.

## « Le Grand Zoom » (owner, 2026-12-02)

3e unit « Puissances et racine carrée » plays in its own flat world `grand-zoom` (`gameworld/grandZoom/`, GAME_WORLD.md
« The great zoom »): a climb on a jetpack along a ruler of powers of ten. The WHOLE unit is built and published locally
(2026-12-02), NOT committed; the owner played lesson 1 only: `puissances-d-exposant-negatif`,
`notation-scientifique-en-probleme`, `racine-carree-en-probleme` (walk: `apps/web/e2e/grand-zoom.mjs`). His rule for every machine: what he sets is what the world
shows, and it stays — a wrong answer is never replaced by the right one. The unit's three legacy lessons
(`puissances-3e`, `racines-carrees-3e`, `pythagore-3e`) were RETIRED on 2026-12-05 (their rows archived, never deleted).
SINCE 2026-12-05 (owner: « rebuild … like the notion de fonction horizontally with the world of experiments ») the
unit's three WORLD lessons play in « Le monde réglable » as the story « Le labo de sciences » (kinds `lens`, `sci`,
`root`; GAME_WORLD.md « Le labo de sciences »; walks `apps/web/e2e/lessons/<id>.tunable.mjs`); the climb stays at
`?monde=zoom`. Since 2026-12-12 the three lessons have left that road for their own flat worlds on kit2d: `racine-carree-en-probleme`
in `science-stand`, `notation-scientifique-en-probleme` in `aquarium-backstage`, `puissances-d-exposant-negatif` in
`paper-mill` (walks `apps/web/e2e/<world>.mjs`). Not played by him, not committed. The game pages of four chapters he judges before a build: `docs/reports/mockups/*-jeu.html`
(sources in `docs/reports/mockups/jeux-src/`).

## « La notion de fonction »: « Le monde réglable », and the gallery behind it (2026-12-02, corrected 2026-12-06)

The three world lessons of the 3e unit « La notion de fonction » — `notion-de-fonction`, `lire-une-fonction`,
`antecedent-par-le-calcul` — open since 2026-12-03 in the flat world `tunable-world` « Le monde réglable »
(`gameworld/tunable/`, GAME_WORLD.md « Le monde réglable »): a road of places, each a scene of a registered KIND
(`tunable/kinds.js`). Walk: `apps/web/e2e/tunable-world.mjs <outDir> --lesson=<id>`, which plays each place through
`apps/web/e2e/lessons/<id>.tunable.mjs`. Built and published locally, NOT committed.

- `notion-de-fonction` was rebuilt on 2026-12-06 on the rule **one unknown per place** (the owner's remark after his
  play: « all the manipulations are the same just subject is different »; a council's verdict he has NOT confirmed):
  Léa's take-away — the OUTPUT (kind `flow`), the bowling — the hidden MACHINE (`mystery`), the kiosk — the WRITING
  (`notate`), the car park — the INPUT (`park`). GAME_WORLD.md « Lesson A ». NOT played by him since. Since 2026-12-09 it OPENS in its own flat world `food-truck` « Le food-truck de Léa » on kit2d (GAME_WORLD.md « Le food-truck de Léa », walk `apps/web/e2e/food-truck.mjs`); this road stays at `?monde=reglable`.
- `lire-une-fonction` was rebuilt the same day on the same rule: « À vélo » — the IMAGE (kind `ride`), « Les poteaux »
  — the POINT a column is (`stakes`), « Le sentier » — the ANTECEDENTS (`level`), « Le thermographe » — the MEANING of
  a reading (`units`). GAME_WORLD.md « Lesson B ». NOT played by him. Since 2026-12-09 it OPENS in its own flat world
  `rocket-club` « Le club fusée » on kit2d (GAME_WORLD.md « Le club fusée », walk `apps/web/e2e/rocket-club.mjs`); this
  road stays at `?monde=reglable`.
- `antecedent-par-le-calcul`, the same day, the same rule: the arcade — the WAY BACK (undo pieces, kind `blackbox`),
  the climbing wall — the EQUATION he writes and solves line by line (new kind `solve`), the two stops — the
  antecedents of 0 (`gate`), the bike — is a reading or a result EXACT (`reading`); `gate` and `reading` are names over
  blackbox's own scenes. GAME_WORLD.md « Lesson C ». NOT played by him. Since 2026-12-09 it OPENS in its own flat world
  `snow-week` « Une semaine à la neige » on kit2d (GAME_WORLD.md « Une semaine à la neige », walk
  `apps/web/e2e/snow-week.mjs`); this road stays at `?monde=reglable`.
- Their FIRST world, `number-gallery` « La galerie des nombres » (`gameworld/numberGallery/`, GAME_WORLD.md « The
  gallery »: a mall of three floors, Zéro on a scooter), is kept at `?monde=galerie` (walk
  `apps/web/e2e/number-gallery.mjs`, through `apps/web/e2e/lessons/<id>.gallery.mjs`).

The rule of every place: after a wrong answer the world says what is wrong with HIS choice, never the right one. The
unit's three legacy lessons (`fonctions-3e`, `representation-graphique-3e`, `lecture-graphique-3e`) are RETIRED since
2026-12-05 (their rows archived, never deleted).
