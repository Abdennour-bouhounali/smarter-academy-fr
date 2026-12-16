# The student's hub — the screens outside a lesson, in the lesson's look

**Status: built 2026-12-09 in `apps/web/src/features/hub/`, NOT played by the owner, not committed.** His words:
« build it in the app », after the mockup `docs/reports/mockups/accueil-jeu.html` (its colours are the lesson's title
screen, kit2d's first hour — his choice of the same day, after a council); then, of the pages behind « Je m'entraîne »
and « Moi », the level and the lives the first build had left out: « continue the not done » (§1bis, §2bis).

## 1. What it is

The screens a student meets around his lessons — the way to a lesson (this section) and the pages behind
« Je m'entraîne » and « Moi » (§1bis) —, drawn like a game and wired to the real catalogue and his real progress.
Each one REPLACES the plain page at the same address on a window wide enough. **Since 2026-12-10 the student has no way
back to a plain page** (owner: « the student do not need the old style anymore, it will be used for the teacher only »):
the keys « Liste », « Plus » and « Détails » are deleted, and `?vue=liste` / `?vue=classique` no longer open a plain page
for him. The plain pages stay whole for the teacher and for a narrower window.

| Screen | Address | Component | The plain page (teacher, narrow window) |
|---|---|---|---|
| Home — one thing to do, « Continuer » | `/espace` | `HubHome` (from `pages/student/StudentHome.jsx`) | `StudentHome`'s own page |
| Map of his class — a place per chapter, one road | `/espace/cours` | `HubMap` (from `MesCours.jsx`) | the catalogue |
| Islands of the classes | `/espace/explorer` | `HubIsles` (from `Explorer.jsx`) | the explorer |
| Map of another class | `/espace/explorer?classe=<id>` | `HubMap` | the explorer on that class |
| A chapter — its lessons are levels on a garland | `/courses/:level/:grade/:theme/units/:unit` | `HubChapter` (from `pages/UnitPage.jsx`, student only) | the chapter page (goals, challenge, savoir-faire, prerequisites) — the teacher's |
| A lesson's home — « Le quartier »: the way in and three doors (§1quater) | the lesson's address | `HubLesson` (from `features/lessonHome/LessonHome.jsx`) | none: same doors, same facts |

Who sees the hub: `HubStage › useHubScreen()` — a window at least 1100 × 560 px. A narrower one (a phone, a tablet
upright), a test with no `matchMedia`, and a teacher on the chapter page
keep the plain pages. Since 2026-12-13 « Ma boussole » is on and the hub's home opens on the departures board of « Ton plan »
(`features/plan/HomeBoard.jsx`, YEAR_COMPASS.md §10: a session day, done, missed, a day with nothing planned, compass not
done; « Cette semaine » under it; the lesson's poster second) — the home falls back to the lesson's poster when `/plan` fails. On a hub screen the line of pages under a door (« Mes cours », « Explorer ») steps aside
(`hub.css`, `main:has(.hub) > [data-door-tabs]`): the map's boat and the islands' way back do its work.

## 1bis. The pages behind « Je m'entraîne » and « Moi » (2026-12-09)

The mockup's screens 6 to 13, each on the data its plain page already had. **The page keeps everything it knew** — its
state, its services, its handlers — and, on a hub screen, hands them to a component of `features/hub/` that only DRAWS:
no rule, no request and no consent sentence exists twice. Where a card had its logic inside it, the logic became a hook
both looks call (`features/progression/useProgressionData`, `features/family/useParentLink`,
`features/settings/useStudentSettings`, `features/hub/useGamesState`).

| Screen | Address | Component (from) | What it shows | What keeps its own page |
|---|---|---|---|---|
| « Je m'entraîne » | `/espace/entrainement` | `HubTrain` (`pages/student/TrainHome.jsx`), drawings `gymArt.js` | THE GYM OF ZÉRO'S BRAIN (owner, 2026-12-15: « each machine represents a space », the gym « of the brain of Zéro »; « le labo des énigmes has the same weight as the game space and the math lab »): three machines of one size, each a link with its placard — the treadmill before a game (« Espace jeux », muscle: calculer; lives, games counted, record), the rack whose discs are maths tools and whose bar draws a curve (« L'atelier », représenter; tools counted), the climbing wall and its route to the lamp (« Le labo des énigmes », raisonner). Zéro jumps to the machine pointed at (mouse or keyboard) and trains on it; that part of his brain lights in his head of glass. Yellow board: « Résumé du chapitre » (`[data-hub-stand="summary"]`), the chapter of the lesson he played last (REVISION_PAGE.md §5). « Défi du jour »: a tag, « Bientôt » and no link while its feature is off (`config/features.js`). No real gym's name or colours. SIMPLER AT EACH LOOK (owner, same day; pieces marked `hb-s1` … `hb-s4`, `build-hub-themes.mjs › SIMPLER`): « Jeu » the whole gym; « Adouci » without window, weights and spare holds; « Doux » without wires, mats and outlines; « Encre » in ink and one yellow, no facts line; « Verre clair » only the brain, the three machines (the two he is not on in the mist), their names | a narrow window is sent to the door's first plain page |
| « Espace jeux » | `/espace/jeux` | `HubGames` (`pages/student/madar/GamesHub.jsx`) | the six games on two shelves (maths first), lives, today's games, the refuelling station, the week's ranking, the hangar | a game: `/espace/jeux/:game`, its own page (MADAR_GAME.md) |
| « L'atelier » | `/espace/atelier` | `HubAtelier` (`features/mathlab/home/MathLabHome.jsx › HubLanding`) | the whiteboard, the tools of the collège (each a link to its tool page, its description on hover or focus), his three latest saved works | the plain landing; the teacher's space keeps the plain page. Behind the landing, the tool pages, « Mes travaux » and the lab view (`?lab=<cycle>`) are in the same look since 2026-12-09, with three « défis de Zéro » per tool rewarded by golden gears — MATH_LAB.md §2.2 |
| « Moi » | `/espace/moi` | `HubMe` (`pages/student/MeHome.jsx`) | the player card — level and experience points, lessons finished, savoir-faire mastered, a medal per lesson, the days worked this week — and a door per page | a narrow window is sent to the door's first plain page |
| « Ma progression » | `/espace/progression` | `HubProgress` (`pages/student/Progression.jsx`) | four counters, « à travailler maintenant », then the programme: the themes as tabs, the chapters of a theme, the lessons of a chapter a page at a time; a lesson's savoir-faire in a window | the plain page's toolbar (search, filters) and its mastery drawer |
| « Mon cahier » | `/espace/cahier` | `HubNotebook` (`features/practice/notebook/space/NotebookSpace.jsx`, student only) | six tabs with their counts, a book: four notes a page on the left (search, sort, origin and type filters), the open note on the right with pin / à revoir / archive / delete | the lesson filter (behind « Liste »); writing a note and the review session are game screens of their own (§1ter); the teacher's reading of a notebook is never the game screen |
| « Ma classe » | `/espace/classe` | `HubClass` (`pages/student/Qism.jsx`) | joined: the class, its open line, the teacher's advice two at a time, what the teacher sees, leaving (asked twice); alone: the code, TYPED (six characters, the button waits for them), what a class changes; a consent asked by the server, in the page's own sentences | — |
| « Mon compte » | `/espace/profil` | `HubAccount` (`pages/student/Profil.jsx`) | identity (the name is changed by typing), his class among the four, his plan; the parent link (create, QR code, copy, share, renew, revoke); the settings (sound, practice levels — locked when a teacher manages them) | « Ce que voit ton parent » (`/espace/profil/parent`) |

Every plain page stays at the same address for the teacher and a narrow window; the student on a wide one never meets
it (no « Liste » key since 2026-12-10). Nothing scrolls: a list longer than its card turns pages (`hb-pager`), a text longer than its line is cut with its
whole in `title`.

**The level** is the hub's own rule (`hubData › levelOf`, NOT decided by the owner): level n starts at 10·n·(n − 1)
experience points (20, 60, 120, 200…). The points themselves are the lesson engine's (`smarter_global_xp`, in the
student's scoped storage); nothing else is computed from the level.

## 1ter. The notebook he writes in (2026-12-09)

Owner, of the note's page and of the floating notebook: « this part also need to be redesigned and integrated for the
student »; then, of the floating one: « this must be the small version, he could extend it to cover the main space, no
need for the smaller version; when the student opens the form the background must become a bit shade ».

| What | Where | How |
|---|---|---|
| One note | `/espace/cahier/:noteId` | `HubNote` (from `features/practice/notebook/space/NoteDetail.jsx`): the same book, open on the page he writes — title typed, the lined paper with the notebook's own editor and tools, « Enregistrer » and its state; on the facing page its type, the kind of mistake, where it comes from, « important », « à revoir », print, archive, delete. The page mounts the paper and the tools ONCE and hands them over (`sheet`, `toolbar`). The paper is the one thing that scrolls, under a long note. `HubNoteWait`: the book while the note arrives, or when there is none |
| The review | `/espace/cahier/revision` | `HubReview` (from `space/ReviewSession.jsx`): Zéro asks, he answers from memory, then his own note is turned over beside his answer — « Je la connais », « À revoir plus tard » |
| The floating notebook (lessons, exercises, « Nouvelle note ») | everywhere | NOT a hub screen: `NotebookWindow` keeps its code and takes the game's LOOK — `features/practice/notebook/notebookGame.css`, hung on `data-nb-look="game"`, which `notebookLook.js › useNotebookLook()` gives a STUDENT only. Same attribute on the key that opens it (`LessonNotebookAnchor`, `NotebookButton`) and on the notebook's two small windows (print, delete) |

The student's floating notebook has TWO sizes: the page he opens (`data-size="large"`), and `full` — the whole main
space, the nav bar left visible (`--nb-main-left`, the bar's right edge measured by `NotebookWindow`); its key is
`data-nb-size-toggle`. The corner size (`small`) is the plain look's only. While it is open the page behind takes a
light shade (`.sa-nb-shade`) that never takes a click: the notebook stays a companion, the lesson behind stays usable
(`NotebookWindow`'s own contract). A teacher's notebook is unchanged: plain look, small / large, no shade.

Both pages keep their plain version on a narrow window, behind `?vue=classique`, and in the teacher's space.


## 1quater. The lesson's home and its three doors (owner, 2026-12-09; built 2026-12-10)

His decisions: the lesson home keeps THREE doors — « Révision », « Mon labo », « Espace brevet »; « Fiche de
connaissances » is DELETED (its door on the home and on a world's title screen, its page `kit/KnowledgePage.jsx` with
its trainer `kit/Trainer.jsx`, its address `?outil=fiche`; the knowledge DATA stays — it feeds the revision page and
the chapter's summary — and so does a 2D world's own « 📘 Fiche »; the teacher's knowledge board
`features/classSession/KnowledgeBoard.jsx` is NOT touched: his to decide); « Résumé du chapitre » left the lesson home
and lives on the chapter screen (`HubChapter › summaryTo`) — since 2026-12-10 also in « Je m'entraîne » (§1bis), as the hub screen « La rue du chapitre » (`features/revision/ChapterStreet.jsx`,
REVISION_PAGE.md §5); none of these pages opens over the window.

- **The home is « Le quartier »** (his choice among three, 2026-12-10; `HubLesson.jsx`, art in `doorArt.js`, styles
  `hubDoors.css`): an isometric block. The DEPOT is the lesson's game and the main building (the biggest, its lit sign
  « LA LEÇON », a play disc on its roof — his note of 2026-12-10), with « Jouer la leçon » in huge above it; three
  smaller buildings are the doors, each tied to a billboard that shows something ALIVE of this lesson with his
  progress: a card of its deck and the cards he knows (`SlidePreview`), its ateliers (`LabPreview`), a brevet copy being
  written and his level (`CopyPreview`). One street lamp per step of the lesson, lit when done. Zéro rides his cargo
  bike on the two roads in FRONT of the buildings, there and back, slanted like the road and wheels on it
  (`doorArt › quartierLoop`; behind the buildings he came out over the roofs). A door a lesson has not is a wood.
- **Beside the nav bar, the whole screen on his click** — exactly like « Espace jeux »: `useGameFull` and `SideFrame`
  (`components/student/GameSpaceFrame.jsx`). « Révision » is a hub screen with the key in its bar (REVISION_PAGE.md
  §4). « Mon labo » (`?outil=labo`) lies in a `SideFrame`: the workbench takes `frame`, is drawn in it instead of over
  the window, wears the home's look (`data-wb-look="hub"`, workbench.css) and its full-screen key is the frame's.
  « Espace brevet » (`?outil=entrainement`) lies in a `SideFrame` too: `kit/LessonTools.jsx` no longer portals to the
  body. The chapter's summary (« La rue du chapitre ») has the same key in its head.
- **The countdown and the mini brevet blanc (2026-12-13, not validated by the owner).** The staircase's left column
  carries a tear-off calendar (`features/brevet/Countdown.jsx`: « Le brevet de maths · lundi 28 juin · dans 28
  semaines », days in the last fortnight; the date is the server's, `GET /student/parents/readiness` → `exam`; no date,
  no calendar; 3e only) and the door « Faire un brevet blanc » to `/espace/brevet-blanc`: a MINI paper in the 2027
  shape — part 1, four automatisms without a calculator (bank level 1, `brevet: 1`, 6 points); part 2, four problems
  from different chapters (levels 4–5, `brevet: 2`, 14 points); about 45 min, on 20 — drawn by a seeded pure function
  (`features/brevet/assemble.js`) from the chapters his class has seen, else all, never two sheets of one lesson, a
  sheet already sat only when the bank has nothing else. No verdict during the sitting; a clock he may hide that ends
  nothing; « Je reviens plus tard » keeps the copy ON THE DEVICE (`store.js`); result per exercise and part, the
  chapters to take back, one door to `/espace/plan`; corrections only after the hand-in. Each answered step goes to the
  practice engine as a lesson's sitting sends it (`kit/bankEvidence.js › sendSitting`). Walk:
  `apps/web/e2e/brevet-blanc.mjs`.
- **« Espace brevet » opens on a staircase** (`HubBrevet.jsx`): one step per level of the lesson's brevets blancs, its
  sheet standing on it (minutes, points, stars, best mark), Zéro on the step to sit next, one yellow key « Commencer le
  palier n ». Only the entry is new: what is open, a sitting and what it changes are the kit's (`journey.js`,
  `bankSitting.js`, `ExamSitting.jsx`). « Espace jeu » is one key away (the kit's map, `PracticeHub gameOnly`), and
  closes back on the staircase. « Entraîne-toi d'abord » (two fails) and « tout est fait » of « Ma progression » now
  lead to the lesson's deck (`lessonEntry.js › goToRevision`).
- **A hub key keeps the pointer** (`hub.css › .hb-btn::after`): a key hovered on its bottom edge lifted, lost the
  pointer and flickered (seen 2026-12-10).
- Handles: `data-lesson-home-door="revision|labo|entrainement"`, `data-lesson-home-enter`, `data-brevet-stairs`,
  `data-brevet-go`, `data-di-exam-level`, `data-deck-*`, `data-game-full-toggle`, `data-side-frame`. Walk:
  `apps/web/e2e/lesson-doors.mjs <outDir> [--lesson=<id>] [--chapter=<unit>]` (38 checks green for `fonction-lineaire`).
- NOT validated by the owner: he chose the mockups and saw the first build of the home (his two notes are applied); the
  deck, the staircase and the lab's frame he has not seen. `Planned`: the content of the nine other lessons' decks.

## 2. How a screen is made

- **One stage, 1366 × 732**, absolute positions taken from the mockup. `HubStage` fills what the shell leaves of the
  window, scales the stage to fit and centres it; a scene draws past the stage (`hubArt › bands`) so the bands above and
  below are never empty. Nothing scrolls.
- **`hub.css`** is the mockup's stylesheet with every class and keyframe prefixed `hb-`, under the root `.hub`; its resets
  weigh nothing (`:where`). It was generated once from the mockup and is now maintained by hand.
- **`hubArt.js`** — every drawing is an SVG string drawn in code (Zéro on his cargo bike, the lesson's street at its first
  hour, the island, the garland, the depot's door, the medals). Pure; no image. Zéro on his bike is in `zeroBike.js`
  (re-exported here), because the lesson's loading screen draws him too.
- **`hubData.js`** — pure: the chapters of a class in the order of the year, the layout of a map (`mapLayout`, up to 18
  places in three rows) and of a chapter (`chapterLayout`, one garland up to seven levels, two beyond), a chapter's
  summary, the size of a title. Tested in `hubData.test.js` on every class of the catalogue.
- **`useLessonState`** — the state of a lesson (`soon` / `todo` / `now` / `done`), read where the catalogue pages read
  it: published and not hidden by the teacher (server), how far he is (his storage).
- **`useStoryName`** — a lesson's story name (« Ligne Express ») is in ITS world content (`text.subtitle`); the hub asks
  the lesson for it (`worldPreload › loadWorldContent`) and shows the title meanwhile. In a chapter the story names are
  used only when each lesson has its own.
- **`useLaunch` + `LaunchCard`** — « Continuer » on the home and the map, and the door of a lesson, launch the world:
  the door opens, the screen closes like an iris on a card with the lesson's name, the world is preloaded meanwhile and
  opens after 3.3 s (if the world is not there yet, the loading screen goes on with the same look, §2bis). The hub
  draws the way IN only; the student lands on the lesson's own first screen. Less motion asked
  (`prefers-reduced-motion`), or a modified click: the plain link.

## 2ter. The student's skin and his waiting screens (owner, 2026-12-10)

His words: « fix the remaining pages and windows that are still on the old style … », then « the student must never see
the white style in loading or the nav bar appear while the main space is white at any point of navigation ».

- **The skin** — `features/hub/studentSkin.css`, switched on by `useStudentSkin()` (`body[data-student-skin]`; the
  student's shell, « Choisis ton niveau », the name step of a student). Colours only, classes `sk-`: the ground of his
  space is the lesson's sky at its first hour (the whole `<main>`, page or no page), a plain page's cards and headings take
  the game's face and blue lines, and EVERY window over his pages is dressed the same — a component marks its window with
  `data-skin-window` (`dialog`: the shared `Modal`, so « Réglages » and every confirmation; `panel`: the notifications;
  `menu`: the account's menu; `tour`: the page's visit), its veil `data-skin-veil`, its head and foot, its main key
  `data-skin-go`. Outside his space the marks do nothing: the teacher's, school's, parent's and admin's look is unchanged.
- **The empty states** — « Mes leçons » with no class (or a class the catalogue does not hold) is a card with Zéro's head
  and one key to « Mon compte »; « Choisis ton niveau » is Zéro, « Bienvenue, Prénom ! » and the four classes as keys.
- **No white wait** — `StudentWaiting` (Zéro bobbing over a running road on the sky) is the fallback of the shell's own
  boundary (beside the bar), of the router's and of the route guard's while the account is read; a lesson's own long load
  keeps `WorldLoading`. The boundaries that run before the account is known follow the LAST space this device opened
  (`features/hub/skinMemory.js`, `localStorage` `sa_student_skin`: a colour, never a right — set by the skin, forgotten at
  sign-out and when another role opens its space). The page's first screen is no longer one of them: since 2026-12-15 it is
  the opening screen (§2quater), the same for every visitor.
- Checked 2026-12-10 at 1366 × 768 on a doubled API: the settings, the bell, the account's menu, the page's visit, the
  catalogue, the empty « Mes leçons », « Choisis ton niveau », the boot splash with the app's code held back; nine
  addresses with `?vue=liste` / `?vue=classique` land on their game screen with no key to a plain page. NOT seen: a
  confirmation dialog of the class page, the parent's view in detail, a phone.

## 2quater. The opening screen and the looks of his space (owner, 2026-12-15)

**The opening screen** is the ANIMATED LOGO (owner, 2026-12-15: « update completely the current loading page using the
new animations »; it replaces the first living version — « Les maths, ça se vit. », Zéro on a road, a² − b² —, validated
earlier the same day). The film is « La main devient le logo » (his choice the same day, over the film that ends on a
pale sky with Zéro beside the name). The same for EVERY visitor (pupil, parent, teacher, visitor): Zéro cuts b², the
pieces and a² fill c²; the three squares fold into the cube, it falls into his hand; the camera goes into the hand, a
blue light opens in his palm and covers everything: the logo alone and the name, in white.

- **On a load, the film is there only while the site loads** (owner, 2026-12-16: « it is used only on loading, if the
  website is loaded skipped directly »; it replaces « the full video at every load » of the day before): it leaves as
  soon as the page is ready, wherever it is. After a SIGN-IN the full film (7 s) plays: `AuthContext.login` calls
  `window.saOpening()`, which does nothing while the film is already on screen. « Passer », a click, Enter, Space or
  Escape passes it. If the page is slower than the film, the logo waits, alive. Reduced motion and test browsers
  (`navigator.webdriver`) get the finished logo and never wait.
- Upright screens have their own composition (`tall`), the others `wide`. No sound: a browser refuses it before a click.
- It stays while a `[data-boot-wait]` screen is up (the router's, the guard's, `StudentWaiting`), then fades; it gives up
  after 15 s. No scroll bar while it shows (`html.sa-booting`).
- GENERATED into `apps/web/index.html` (markers `boot-splash` in `#root`, `boot-exit` after it) by
  `node scripts/brand/build-boot-splash.mjs` from `scripts/brand/smarter-logo-dive.js` (the animation, a copy of the
  brand folder's `logo-animation/code/smarter-logo-dive.js`: change it there, copy, run) and `scripts/brand/boot-screen.js` (the
  rules above). Never edited by hand. Inline on purpose: it is drawn before any request. The page weighs 19 KB gzip
  (9 before); the first JS download does not change.
- To look at it: `?ouverture`, which stays until a click; without the app,
  `docs/reports/mockups/ouverture.html` (a click plays it again).

**The looks (themes)** — he chose the candidate « 0,20 » of `docs/reports/mockups/hors-lecons/` and its versions B, C,
D, then « build the three themes … in addition to the current one, with a random start ». FIVE looks of the same
screens, only the dress differs (frames, block shadows, the fill of the main keys): `jeu` (today's), `adouci` (« Jeu
adouci », 0,20: thinner frames, lower shadows), `doux` (no frames, soft shadows, pills, white board header), `encre`
(navy ink frames and shadows, sun-yellow main keys and board header), `verre` (« Verre clair »: frosted white panels,
the bar a floating capsule).
- **Beyond the dress, the four looks share the 0,20 mockup's structure** (owner, 2026-12-15: « not only 0.2, 0.2 b c d »):
  the bar shows each door's plain line icon (`GameRail` › `.gr-ico`, hidden in « jeu ») instead of its picture, on a white
  bar with no road and no Zéro; the type is Nunito on every page of his space — the hub, the plain pages (`.sa-page`),
  the compass ride, the riddle player — loaded ONLY while one of the four is worn (`hubThemeId.js` › `wearLook` adds the
  `<link id="sa-look-font">` and takes it away in « jeu » and when the skin leaves), so « jeu » keeps the type it always
  showed, Ubuntu or Segoe UI; the home board has no posts, no compass and no capitals; a chapter's signs hang
  straight (no cord, no swing), and every level of a row is ONE size at ONE height, on wider plates, with no number
  badge, no tick badge, no glow and a white ring (`hubData.js` › `chapterLayout(n, now, calm)`, `useCalmLook.js`), Zéro's
  bubble a short pill; a chapter to come is faded, not fogged; the lesson's quarter has no dotted ropes (a
  `g.hb-ropes`) and no rider, and its previews keep still (`hubThemeId.js` › `calmLook`).
- Their CSS, `features/hub/hubThemes.css`, is GENERATED by `node scripts/brand/build-hub-themes.mjs` from EVERY style
  file of `apps/web/src` that draws in the brand blue (`var(--line)` or a page's own copy `var(--xx-line)`: `gr` the bar,
  `sk` the skin, `ml` the lab, `mg` the games, `gl` the notebook) — FOUND, not listed (owner, 2026-12-15: « the other pages
  also must be updated for each theme »): today 29 files, among them the pages behind « Je m'entraîne » and « Moi », the
  games and each game's page, the lab and its nine tools, the notebook, the riddle player, the compass, the plan, the
  brevet space, the revision deck and the chapter street. In « doux » and « verre » a thin frame (a chip, a row, a key)
  fades to a trace of blue, or goes on a blue fill; what the four looks did by hand to the hub's own pieces is computed
  for every page (owner, 2026-12-15, after « Je m'entraîne » in « Verre »: « apply to other pages … the transformation
  you applied »): a key or a chip (its last class ends in `btn`, `button`, `chip`, `pill`, `tag`, `go`, `play`, `enter`,
  `cta`) is a pill in « doux » and « verre »; a white card or panel is frosted glass in « verre » — never a key, never a
  surface one draws on (a plane, a stage, a chart, a paper), never a piece another rule paints in another colour (a
  state, a variant: the frost would outweigh it); a main key painted as a blue gradient under white text turns sun
  yellow with ink text in « encre »; what a rule cannot reach is written by hand (`LAB`: the lab keys'
  tokens; `KEY`: the games' full-screen key; `EXTRA`). Run it again after changing a page's style. Never dressed: the
  lesson worlds (`src/lessons/`) and the riddles' puzzle drawings (`thinkingLab/player/scenes/`).
- On `<body>` as `data-hub-theme` only while the student's skin is held (`useStudentSkin`), so no other space wears it.
  The device keeps a copy (`sa_hub_theme`, `features/hub/hubThemeId.js` — the only part in the first download; forgotten
  at sign-out with the skin), the student's layout asks the server once per load (`hubThemes.js`, loaded on demand).
- **Random start, his choice, the owner's data** — the API (`app/Domain/HubTheme/HubThemeService.php`, tables
  `hub_themes` and `hub_theme_events`): the first `GET /me/hub-theme` of a student draws one of the five at random and
  logs it; `PUT /me/hub-theme` is his choice, logged with the one he left. He changes it in « Mon compte » › Réglages and in
  the « Réglages » window (`ThemePicker`, « L’allure de ton espace »). The admin reads « Les allures de l’espace élève »
  under Statistiques › Apprentissage (`GET /admin/analytics/hub-themes`): per look, how many received it, KEPT it (never
  left — the fair comparison, since the start is random), chose it, left it, have it now, and the minutes of study and
  lessons finished per student of those who have it now.
- Checked 2026-12-15 at 1366 × 768 on a local API (copy of the demo database): « Aujourd'hui », « Mes leçons », a chapter
  and « Moi » in the five looks (no scroll bar, no page error), a choice in « Mon compte » shown at once and kept by the
  server, the admin table. NOT seen: a lesson's home (« Le quartier ») and its three doors, the pages behind « Je
  m'entraîne », the games, the thinking lab, the revision deck and the chapter street in each look; a phone. Looked at
  again after the structure above was added: the five screens (lesson home included) in the four looks and in « jeu »,
  which did not change. Looked at again after « the other pages »: twenty-seven pages of his space in the five looks (the
  list is in plan §9), a script counting on each the pieces still framed or shadowed in the brand blue in « doux », and
  the type drawn (Nunito present in the four, absent in « jeu », gone again when « jeu » is chosen back). NOT seen: a
  game being PLAYED, a riddle past its opening, a practice session and its summary, a teacher's correction, « Mon labo »
  and « Espace brevet » inside a lesson; a phone.
- The « Réglages » window, opened from the account menu, stays open while he clicks in it: the menu no longer takes a click
  in a window drawn on `<body>` for a click away (`WorkspaceNav` › `AccountMenu`); a look clicked there changes the page
  behind at once.

## 2bis. The game bar and the loading screen (2026-12-09)

- **The student's rail is a part of the game** (owner: « integrate the left navbar and gamify it »; of the plain white
  rail, once the mockup was accepted: « this one still exists »). `components/common/GameRail.jsx` + `gameRail.css`
  (classes `gr-`), mounted by `WorkspaceNav` when `look="game"` — the student's only; the teacher keeps the plain rail,
  and so does the phone's top and bottom bars. A road, ONE STOP PER DOOR (the doors are still the data of
  `data/studentNavigation.js`): a picture drawn in code, the door's name, the lit stop ringed, Zéro's head at the stop
  the student is in (it slides to the next). Pinned on « Mes leçons »: his class. « Moi » carries his letter. At the
  foot: the bell, the page's visit, the account (a gear: settings, sign out — the same menu). Same width (`RAIL_WIDTH`,
  96 px) and same hooks as the plain rail (`aside.sa-workspace-sidebar`, `data-workspace-rail`, `data-tour`,
  `data-door`), plus `data-rail-look="game"`. Test: `components/common/gameRail.test.jsx`.
- **A stop sends a wide window to the door's game screen**: a door of `data/studentNavigation.js` may carry `hub`
  (`/espace/entrainement`, `/espace/moi`); the plain rail and a narrow window keep the door's first page.
- **Two chips are live** (`features/hub/useRailChips`, read by `StudentNavbar`): on « Moi » his LEVEL (« Niv. 4 », from
  the experience points, read again when a lesson syncs its progress, on focus and on a change of page); on
  « Je m'entraîne » his LIVES (« ♥ 3 », `GET /madar › hearts`, asked once per shell and again when he leaves a game) —
  absent while the games are closed or the server has not answered. A chip says itself in words to a screen reader
  (« niveau 4 », « 3 vies »). The mockup's third chip, the stars' total, is NOT drawn (§4).
- **The games open beside the bar** (owner, the same day: « the gaming space must not open directly in full screen, the
  nav bar must still be visible, only if the student clicks in full screen »): `/espace/jeux` and `/espace/jeux/:game`
  are routes of the student's shell, under `components/student/GameSpaceFrame.jsx` + `gameSpace.css`. A game page was
  written to fill the window (`fixed inset-0`); the frame is the box those layers are held in, so no game changed. Its
  key « Plein écran » (bottom right of the frame, `data-game-full-toggle`; in the room, a key of the HUD) hides the
  shell's bars (`body[data-game-full]`) and asks the browser for its real full screen; Escape, or the same key, comes
  back. The teacher's own play (`/enseignant/classes/:classId/jeux`) is not framed.
- **On a hub screen the bar lies ON the scene**: beside the game rail `.hub` starts at the window's edge (hub.css, a
  negative margin of `--sa-sidebar-w`) and `HubStage` places its stage in what the rail leaves; the rail has no
  background there, only a veil of light. Beside a plain page the rail carries the lesson's sky itself.
- **A launch takes the window**: `HubStage` marks the body (`data-hub-launching`), the rail rides off, and the launch
  card's burst fills the window (`.hub` clips it, not the stage).
- **The lesson's loading screen is the launch card going on** (owner: « the old loading lesson must be replaced by the
  new one, robot on the vélo »): `lessons/common/gameworld/WorldLoading.jsx` — the ONE screen of `GAME_WORLD.md` §1bis —
  now draws the pale burst, the lesson's name in the card's letters, Zéro pedalling his cargo bike on a road that runs,
  « C'est parti ! », and its bar and sentence where the card's pill was. `useLaunch` hands it the name the card showed
  (the story's, `nameWorldLoading`), so the title does not change between the two. It is in the ENTRY bundle: it takes
  Zéro's drawing and the title's size from two small files of the hub (`zeroBike.js`, `titleSize.js`), never
  `hubArt.js` nor `hub.css`.

Nothing in the hub names a lesson. Two small tables choose a medal: by CHAPTER (`hubData › UNIT_ICON`, else its theme's)
and by WORLD (`WORLD_ICON`, else the chapter's). (« Vers le brevet » had a flag, its pips on the map and its legend
line; all deleted with the lesson kind by the founder on 2026-12-10.)

## 3. Handles kept, handles added

Kept for the walks and the page tours: `data-student-home`, `data-home-today`, `data-home-lesson`, `data-home-more`,
`data-home-hero`, `data-home-where`, `data-lesson-home`, `data-lesson-home-back`, `-world`, `-enter`, `-status`,
`-doors`, `-door=<id>`, `-skills`, `data-unit`, `data-unit-lesson`, `data-unit-continue`, `data-unit-summary-link`,
`data-lesson-soon`, `data-tour="catalogue.search|list|grades|mygrade"`, `data-tour="unit.progress"`.
Added: `data-hub=<screen>`, `data-hub-stage`, `data-hub-place=<unit>`, `data-hub-place-state`, `data-hub-continue`,
`data-hub-isle=<grade>`, `data-hub-list`, `data-hub-search`, `data-unit-details`.

The pages of §1bis keep their plain page's handles on the same things, so a walk or a page tour finds them in either
look: `data-games-hub`, `data-games-category`, `data-madar-adjustments`; `data-ml-home`, `data-ml-tool-card`,
`data-ml-lab-tools`, `data-ml-tool-locked`; `data-progression-page`, `data-progression-cta`; `data-nb-space`,
`data-nb-view`, `data-nb-search`, `data-nb-sort`, `data-nb-filters`, `data-nb-results`, `data-nb-empty`,
`data-note-card`, `data-nb-new`, `data-nb-review-start`; `data-qism-page`, `data-qism-current`, `data-qism-one-class`,
`data-qism-join`, `data-qism-consent-join`, `data-qism-consent-required`, `data-qism-consent-accept`,
`data-qism-joined`, `data-qism-leave`, `data-qism-leave-confirm`, `data-qism-recommendations`, `data-qism-sharing`;
`data-profile-page`, `data-parent-link-card`, `data-parent-link-create`, `-renew`, `-revoke`, `data-settings-panel`,
`data-setting=<name>`, `data-settings-managed`, `data-settings-validation`; `data-tour="qism.join"`,
`data-tour="profile.identity"`. Added: `data-hub-stand`, `data-hub-door`, `data-hub-back`, `data-hub-game`,
`data-hub-lives`, `data-hub-refuel`, `data-hub-board`, `data-hub-hangar`, `data-hub-player`, `data-hub-level`,
`data-hub-xp`, `data-hub-medals`, `data-hub-week`, `data-hub-worknow`, `data-hub-field`, `data-hub-unit`,
`data-hub-lesson`, `data-hub-points`, `data-hub-pager`, `data-hub-works`, `data-hub-work`, `data-hub-tool-desc`,
`data-hub-code-hint`, `data-hub-name`, `data-hub-grade`, `data-hub-parent-view`, `data-hub-logout`, `data-nb-open`,
`data-nb-edit`, `data-nb-pin`, `data-nb-toreview`, `data-nb-archive`, `data-nb-delete`, `data-nb-filters-open`,
`data-game-space`, `data-game-full-toggle`. The notebook's pages keep `data-nb-detail`, `data-nb-title`, `data-nb-type`,
`data-nb-save`, `data-nb-pin`, `data-nb-review-toggle`, `data-nb-delete`, `data-nb-source`, `data-nb-back`,
`data-nb-review`, `data-nb-review-answer`, `-reveal`, `-note`, `-known`, `-again`, `-progress`, `-empty`, `-done`;
added: `data-nb-mistake`, `data-nb-print`, `data-nb-archive`, `data-nb-missing`, `data-nb-review-skip`,
`data-nb-look`, `data-nb-size-toggle`.

## 3bis. The sound of the space (2026-12-10)

`docs/architecture/SOUND.md` is the authority. The shell (`StudentLayout`) claims « Quiet Study Groove », softer, under
every page, so it never restarts from page to page and a lesson or a game takes the same player louder; the brevet blanc
sitting silences it. The rail's tools hold the sound key (`[data-sound-key]`, three switches `[data-sound-switch]`:
Effets, Musique, Voix). A stop of the rail sounds « press »; a page in `SideFrame` opens with « open » and goes with
« close ». « Aujourd'hui » speaks one sentence (`sound/hubVoice.js`) after his first gesture. Walk: `apps/web/e2e/sound.mjs`.

## 4. Known limits

- **No stars.** The mockup shows stars per lesson; nothing in the app awards any (`pages/unit/unitStars.js` has a reader
  and no writer). The hub shows steps, « finie », and mastered savoir-faire. `Planned`: stars once a world gives them.
- **Medals repeat** in 6e, 5e, 4e (one picture per theme). A chapter has its own picture when its id holds one of the
  twelve words of `hubData › UNIT_ICON` (the 3e chapters of the mockup; and, by the same words, nine chapters of the
  other classes: equations, powers, Thalès, functions, volumes). A word, never the whole id: two chapters' ids hold a
  lesson's id, which shared code may not write (`lessons/lessonPack.test.js`).
- **No walk** of the hub yet (`Planned`: `apps/web/e2e/student-hub.mjs`). It was looked at once, at 1366 × 768, on a
  doubled API: home (started, new), map (3e, 6e), hover card, islands, two chapters (5 and 8 levels), a lesson's door,
  the launch into the world. The game bar and the loading screen were looked at the same way on 2026-12-09: the bar on
  the home, the map, a lesson's door, beside « Ma progression » with the account menu open, in a 1100 × 600 window, and
  through a launch; the loading screen with the world's code held back (2.5 s, the slow note at 10 s, « Réessaie » at
  31 s) and with a failed load. NOT looked at: the bar beside every plain page, the page's visit pointing at a stop.
- **A wider window than 1366 : 732** shows plain bands at the sides of a street or meadow scene.
- **The pages of §1bis were looked at once**, at 1366 × 768 on a doubled API, each as a still picture: the two landings,
  the games' room, the atelier, the progression, the notebook, the class (joined, alone, a consent asked), the account
  (no parent link, a link), a narrow window sent to the plain page. NOT played in a
  browser: typing the class code, changing the name, turning a page, the notebook's filters, the two « are you sure »
  windows, the real full screen of the games. Their tests render each state (`features/hub/hubPages.test.jsx`,
  `hubAccountPages.test.jsx`).
- **The notebook's pages of §1ter** were looked at the same way (the note, typing in its paper, its colour row, its
  delete window; the review asked and turned over; the floating notebook in its two sizes, opened from « Nouvelle
  note »). NOT seen: the floating notebook over a lesson and over an exercise, its key in a lesson, printing, a phone.
- **No stars' total on the bar** — the same absence as the first line of this section. `Planned`, with the stars.
- **The lives cost one `GET /madar` per opening of the student's shell**, even for a student who never opens the games.
- **In the atelier a tool's picture is its icon in a coloured disc**, not the mockup's drawing of each tool.
- **The atelier's golden gears are not stars and are not on the bar.** A tool's three défis give « rouages d'or », kept
  on the device per account (`sa_ml_defis`), never sent to the server; the landing does not show them (`Planned`).
- **The atelier's tool pages were played once**, at 1366 × 768 on a doubled API (MATH_LAB.md §2.2 « What was seen »);
  its walks, which need a real API, were NOT run in the new look.
