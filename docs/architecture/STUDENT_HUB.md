# The student's hub — the screens outside a lesson, in the lesson's look

**Status: built 2026-12-09 in `apps/web/src/features/hub/`, NOT played by the owner, not committed.** His words:
« build it in the app », after the mockup `docs/reports/mockups/accueil-jeu.html` (its colours are the lesson's title
screen, kit2d's first hour — his choice of the same day, after a council); then, of the pages behind « Je m'entraîne »
and « Moi », the level and the lives the first build had left out: « continue the not done » (§1bis, §2bis).

## 0. « Le port »: the six first screens and the bar (founder, 2026-12-17)

**Status: built on `dev` 2026-12-17, NOT played by him.** His choice on playable mockups, word for word: « Today: A,
Lessons: A, Chapter: A, Lesson home: D, Practice: A, Me: D, Colours: Petit monde, Lettering: Round », bar 2
(`docs/reports/mockups/espace-eleve-final.html`). Where another section describes the older drawing of one of these
screens, THIS section is right.

**The look before it is KEPT** (founder, 2026-12-17: « i want to save the old view somewhere maybe i will return to it
later »): the branch `ancien-espace-eleve` (`a90eaed2`) holds the whole app as it was the commit before. Never delete it
without his word. To see it: `git worktree add ../ancien-espace-eleve ancien-espace-eleve`. To return to it: undo the
commit « the student space's six first screens » on `dev` (`git revert`), which keeps what was built since.

| Screen | Component | What it is |
|---|---|---|
| « Aujourd'hui » | `HubHome` + `features/plan/HomeBoard.jsx` | « Salut ! », one thing to do, the lesson of the moment as ONE house on the quay, a lamp per step, his boat; the plan's days are buoys. No plan: the lesson |
| « Mes leçons » | `HubMap` | an archipelago: an island per chapter, a plant per lesson (a seed, a sprout, a tree when finished), NO object on it (his word). The sea is dragged, a number or ‹ › sails there, « Débarquer » opens the chapter; search dims the rest |
| A chapter | `HubChapter` | a port: a house per lesson, windows lit as it advances, flag on the next one, pale with a shut door when « Bientôt » or hidden; the lighthouse is « Résumé du chapitre » |
| A lesson's home | `HubLesson` | a console on a desk: cartridge = the lesson's number, a lamp per step, the big key plays; « Révision », « Mon labo », « Espace brevet » lie on the desk (§1quater for the doors) |
| « Je m'entraîne » | `HubTrain` | « Tu as combien de temps ? »: a slider of minutes and a wheel of the activities OPEN to him. The wheel goes to the longest that holds (`bestFor`); he may turn it by hand. Minutes per activity are written in `TrainHome.jsx` (games 5, atelier and compass 10, riddles and « Contrôle demain » 15, brevet blanc 45): MY estimates, not his |
| « Moi » | `HubMe` | Zéro in the ring of the year, five hats (kept on the device per account, `useHat.js`; he wears it on every one of these screens), his week day by day, mastered / to work (both open « Ma progression »), three wide doors: « Mon cahier », « Ma classe », « Mon compte » |

- **Universal scenes** (his word: « no need to use images from inside the chapter or lesson »): nothing drawn here names
  or shows a lesson's game; the same builders serve the four classes.
- **Files**: `PortStage.jsx` (the stage, 1258 × 712, scaled by `useStageFit.js`; the launch
  of §2 unchanged), `portArt.js` and `portZero.js` (pure SVG strings), `port.css` (classes `pt-`; the colours « Petit
  monde » and the letters Baloo / Nunito, `fonts/`, SIL OFL, under names of their own: `SA Baloo`, `SA Nunito`). A title
  is cut by `portArt › wrapText` / `fitText`: never a line that starts with « : » or « ? ».
- **One look only.** The five looks of 2026-12-15 were withdrawn on 2026-12-17 (§2quater).
- Tests: `portPages.test.jsx`, `gameRail.test.jsx`. Walks: `study-plan`, `test-eve`, `chapter-summary`, `lesson-doors`,
  `sound`. The gestures (dragging the sea, the slider, the wheel, the hats, the launch) and the fit of every chapter of
  the four classes were checked once by a script that is not in the repository, at 1366 × 768, 1280 × 600, 1440 × 900 and
  1920 × 1080. `Planned`: that script as a walk.

## 0bis. The pages behind the doors, in the same look (founder, 2026-12-17)

**Status: built on `dev` 2026-12-17 on his word « redesign all the remning pages », NOT played by him.** Same stage, colours
and letters as §0; every page is one drawn PLACE, not cards on a ground. The pages keep their state, services, handlers and
`data-*` handles: only the drawing changed. Where §1bis, §1ter or §1quater describes an older drawing, this table is right.

| Page | Component | The place |
|---|---|---|
| « Espace jeux » | `HubGames` (`arcadeArt.js`, `portGames.css`) | an arcade: a machine per game, the cup opens the week's ranking, the rocket opens the hangar, lives as hearts |
| « L'atelier » and its tools | `HubAtelier`, `features/mathlab/gameLook.css` | MATH_LAB.md §2.2 |
| « Le labo des énigmes » | `features/thinkingLab/space/` (`portLab.css`), the player's frame (`player.css`, `coverArt.js`) | a lighthouse whose floors are S M A R T, an archipelago, a street of methods, a wall of posters; THINKING_LAB.md §8ter.3. The puzzles' own drawings are unchanged |
| « Ton plan » | `features/plan/PlanScene.jsx`, `PlanSheets.jsx` (`planArt.js`, `portPlan.css`) | today's session as crates under a crane, the week as buoys, the lighthouse « Le brevet » opens what is ahead |
| « Contrôle demain » | `TestEvePage` (`eveArt.js`, `portEve.css`) | the chapters as numbered stops, then when, then a school bag that is packed |
| « Ma boussole » | `features/compass/journey/` | the ride along the quay, questions on a kiosk's board; YEAR_COMPASS.md. The engine is unchanged |
| « Ma progression » | `HubProgress` (`gardenArt.js`, `portProgress.css`) | a garden: a bed per chapter, a plant per lesson (seed, sprout, young plant, tree), a water drop on what is to work again; a sign names the ONE lesson to do now |
| « Autres classes » | `HubIsles` (`islesArt.js`, `portIsles.css`) | four islands, his boat at his class |
| « Mon cahier », a note, the review | `HubNotebook`, `HubNote`, `HubReview` (`cahierArt.js`, `portCahier.css`) | a ring notebook with index tabs, five notes a page; the review is a card that flips. The floating notebook wears the same paper (`notebookGame.css`) |
| « Ma classe » | `HubClass` (`classArt.js`, `portClasse.css`) | a school: what is shared is written whole on its wall, the code is typed on its door; then the class's sign and the teacher's advice pinned |
| « Mon compte » | `HubAccount` (`accountArt.js`, `portCompte.css`) | a student card on a desk; the parent's phone and the switches each open a sheet |
| « Révision » | `features/revision/RevisionDeck.jsx` (`deckArt.js`) | a pile of cards and two baskets; REVISION_PAGE.md §4 |
| « Résumé du chapitre » | `features/revision/ChapterStreet.jsx` (`streetArt.js`) | the shops on the quay; REVISION_PAGE.md §5. A shop no longer shows the story's name |
| « Espace brevet » | `HubBrevet` (`brevetArt.js`, `portBrevet.css`) | a staircase on the quay, a step per palier, the flag at the top |
| « Brevet blanc » | `features/brevet/BrevetBlancPage.jsx` (`examDeskArt.js`, `brevet.css`) | an exam paper on a desk |
| « Exercices » of a lesson | `features/practice/PortPracticeHub.jsx` (`practiceArt.js`, `portPractice.css`) | a harbour, a boat per level: the advised one carries a flag, a locked one says why on its sail; medals and « Ce que tu as montré » on the quay |
| A session, a corrected answer, « Ce que voit ton parent » | `PortDoc.jsx` (`portPlain.css`) around the page's own content | a document on the port's ground — the ONE shell whose page scrolls; an exam paper keeps its serif letters |
| The end of a session | `PortPracticeSummary.jsx` | his numbers, his medals, one key; what resisted beside |
| « Bienvenue », « Prénom et nom », the subscription, the activation | `PortWelcome.jsx` (`welcomeArt.js`, `portWelcome.css`), `portPlain.css` | four islands, a desk, a ticket. The name page is drawn for a STUDENT only: a parent keeps his plain one |
| A closed feature, the larger-screen notice, the waiting screen | `PortNotices.jsx`, `StudentWaiting.jsx` | Zéro in his boat |
| Settings, notifications, account menu, page visit, dialogs | `studentSkin.css` | §2ter |

- **The kit** — `PortKit.jsx` + `portKit.css`: `PortHead` (way back, title, keys), `usePages` / `Pager`, `Sheet` (a window that
  keeps the focus and gives it back), `Ask` (a question before a gesture that cannot be undone), `Toggle`. A page's own
  rules are scoped under its own class and live in its own `port<Page>.css`; its drawings in its own `<page>Art.js`.
- **Not redrawn**: « Mon labo » inside a lesson and the lesson worlds (founder: « do not touch the lessons yet »).

## 1. What it is

The screens a student meets around his lessons — the way to a lesson (this section) and the pages behind
« Je m'entraîne » and « Moi » (§1bis) —, drawn like a game and wired to the real catalogue and his real progress.
Each one REPLACES the plain page at the same address on a window wide enough. **Since 2026-12-10 the student has no way
back to a plain page** (owner: « the student do not need the old style anymore, it will be used for the teacher only »):
the keys « Liste », « Plus » and « Détails » are deleted, and `?vue=liste` / `?vue=classique` no longer open a plain page
for him. The plain pages stay whole for the teacher and for a narrower window.

| Screen | Address | Component | The plain page (teacher, narrow window) |
|---|---|---|---|
| Home (§0) | `/espace` | `HubHome` (from `pages/student/StudentHome.jsx`) | `StudentHome`'s own page |
| Map of his class (§0) | `/espace/cours` | `HubMap` (from `MesCours.jsx`) | the catalogue |
| Islands of the classes | `/espace/explorer` | `HubIsles` (from `Explorer.jsx`) | the explorer |
| Map of another class | `/espace/explorer?classe=<id>` | `HubMap` | the explorer on that class |
| A chapter (§0) | `/courses/:level/:grade/:theme/units/:unit` | `HubChapter` (from `pages/UnitPage.jsx`, student only) | the chapter page (goals, challenge, savoir-faire, prerequisites) — the teacher's |
| A lesson's home (§0): the way in and three doors (§1quater) | the lesson's address | `HubLesson` (from `features/lessonHome/LessonHome.jsx`) | none: same doors, same facts |

Who sees the hub: `HubStage › useHubScreen()` — a window at least 1100 × 560 px. A narrower one (a phone, a tablet
upright), a test with no `matchMedia`, and a teacher on the chapter page
keep the plain pages. Since 2026-12-13 « Ma boussole » is on and the hub's home opens on « Ton plan »
(`features/plan/HomeBoard.jsx`, YEAR_COMPASS.md §10: a session day, done, missed, a day with nothing planned, compass not
done) — the home falls back to the lesson alone when `/plan` fails. On a hub screen the line of pages under a door (« Mes cours », « Explorer ») steps aside
(`hub.css` and `port.css`, `main:has(…) > [data-door-tabs]`): « Autres classes » and the islands' way back do its work.

## 1bis. The pages behind « Je m'entraîne » and « Moi » (2026-12-09)

The mockup's screens 6 to 13, each on the data its plain page already had. **The page keeps everything it knew** — its
state, its services, its handlers — and, on a hub screen, hands them to a component of `features/hub/` that only DRAWS:
no rule, no request and no consent sentence exists twice. Where a card had its logic inside it, the logic became a hook
both looks call (`features/progression/useProgressionData`, `features/family/useParentLink`,
`features/settings/useStudentSettings`, `features/hub/useGamesState`).

| Screen | Address | Component (from) | What it shows | What keeps its own page |
|---|---|---|---|---|
| « Je m'entraîne » | `/espace/entrainement` | `HubTrain` (`pages/student/TrainHome.jsx`) | the time he has and the wheel (§0) | a narrow window is sent to the door's first plain page |
| « Espace jeux » | `/espace/jeux` | `HubGames` (`pages/student/madar/GamesHub.jsx`) | the six games on two shelves (maths first), lives, today's games, the refuelling station, the week's ranking, the hangar | a game: `/espace/jeux/:game`, its own page (MADAR_GAME.md) |
| « L'atelier » | `/espace/atelier` | `HubAtelier` (`features/mathlab/home/MathLabHome.jsx › HubLanding`) | the whiteboard, the tools of the collège (each a link to its tool page, its description on hover or focus), his three latest saved works | the plain landing; the teacher's space keeps the plain page. Behind the landing, the tool pages, « Mes travaux » and the lab view (`?lab=<cycle>`) are in the same look since 2026-12-09, with three « défis de Zéro » per tool rewarded by golden gears — MATH_LAB.md §2.2 |
| « Moi » | `/espace/moi` | `HubMe` (`pages/student/MeHome.jsx`) | his year, his week, his pages (§0) | a narrow window is sent to the door's first plain page |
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

- **The home** was « Le quartier », an isometric block (2026-12-10); since 2026-12-17 it is the console of §0. Same three
  doors, same handles; each door says what the app knows (cards to turn, ateliers, last mark or level).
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
- Handles: `data-lesson-home-door="revision|labo|entrainement"`, `data-lesson-home-enter`, `data-brevet-stairs`,
  `data-brevet-go`, `data-di-exam-level`, `data-deck-*`, `data-game-full-toggle`, `data-side-frame`. Walk:
  `apps/web/e2e/lesson-doors.mjs <outDir> [--lesson=<id>] [--chapter=<unit>]` (38 checks green for `fonction-lineaire`).
- NOT validated by the owner: he chose the mockups and saw the first build of the home (his two notes are applied); the
  deck, the staircase and the lab's frame he has not seen. `Planned`: the content of the nine other lessons' decks.

## 2. How a screen is made

- **One stage, 1258 × 712** (`PortStage.jsx`), scaled to what the shell leaves of the window and centred; a scene draws
  past the stage so no band is empty. Nothing scrolls, except a document (`PortDoc.jsx`, §0bis).
- **The drawings** are SVG strings built in code, pure, no image: `portArt.js` and `portZero.js` shared, one `<page>Art.js`
  per page.
- **`HubStage.jsx`** keeps what every screen shares: `useHubScreen`, `prefersLessMotion`, the launch card; **`hub.css`**
  dresses that card only, in the LESSON's colours because the loading screen goes on with it; its Zéro on a bike is
  `zeroBike.js`. `hubArt.js`, `hubArtPages.js`, `doorArt.js`, `hubPages.css` and `hubDoors.css` were deleted on 2026-12-17.
- **`hubData.js`** — pure: the chapters of a class in the order of the year, a chapter's summary, the size of a title, the
  level. Tested in `hubData.test.js` on every class of the catalogue.
- **`useLessonState`** — the state of a lesson (`soon` / `todo` / `now` / `done`), read where the catalogue pages read
  it: published and not hidden by the teacher (server), how far he is (his storage).
- **`useStoryName`** — a lesson's story name (« Ligne Express ») is in ITS world content (`text.subtitle`); the hub asks
  the lesson for it (`worldPreload › loadWorldContent`) and shows the title meanwhile.
- **`useLaunch` + `LaunchCard`** — « Continuer » on the home and the map, and the door of a lesson, launch the world:
  the screen closes like an iris on a card with the lesson's name, the world is preloaded meanwhile and
  opens after 3.3 s (if the world is not there yet, the loading screen goes on with the same look, §2bis). The hub
  draws the way IN only; the student lands on the lesson's own first screen. Less motion asked
  (`prefers-reduced-motion`), or a modified click: the plain link.

## 2ter. The student's skin and his waiting screens (owner, 2026-12-10)

His words: « fix the remaining pages and windows that are still on the old style … », then « the student must never see
the white style in loading or the nav bar appear while the main space is white at any point of navigation ».

- **The skin** — `features/hub/studentSkin.css`, switched on by `useStudentSkin()` (`body[data-student-skin]`; the
  student's shell, « Choisis ton niveau », the name step of a student). Dress only, classes `sk-`, in the port's
  colours and letters since 2026-12-17: the ground of his space is the port's sky (the whole `<main>`, page or no page), a
  plain page's cards and headings take the round letters and the ink line, and EVERY window over his pages is dressed the same — a component marks its window with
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

**The five looks: WITHDRAWN on 2026-12-17.** From 2026-12-15 the student's space had five looks (`jeu`, `adouci`, `doux`,
`encre`, `verre`), one drawn at random on his first visit, then his to change. They dressed the older drawing; every page
they dressed is redrawn in one look (§0, §0bis), so the picker, the generated style sheet and its script
(`build-hub-themes.mjs`) are deleted from `apps/web`. The branch `ancien-espace-eleve` keeps them working. What stays: the
API (`GET` / `PUT /me/hub-theme`, tables `hub_themes` and `hub_theme_events`), which the web no longer calls, and the
admin's table « Allures » (`GET /admin/analytics/hub-themes`), the record of what the students had kept.

## 2bis. The game bar and the loading screen (2026-12-09)

- **The student's rail** (owner, 2026-12-09: « integrate the left navbar and gamify it »; founder, 2026-12-17: « keep the
  structure of the left nav bar … but update the nav bar design », « Bar: 2 »): `components/common/GameRail.jsx` +
  `gameRail.css` (classes `gr-`, the colours and letters of `port.css`), mounted by `WorkspaceNav` when `look="game"` — the
  student's only; the teacher keeps the plain rail, and so do the phone's bars. ONE ROUND STOP PER DOOR (the data of
  `data/studentNavigation.js`) with its line icon and its name, the stop he is in green and larger. Pinned on « Mes
  leçons »: his class. At the foot: the sound, the bell, the page's visit, the account (a gear). Same width (`RAIL_WIDTH`,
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
- **On a hub screen the bar lies ON the scene**: beside the game rail `.pt` starts at the window's edge (port.css, a
  negative margin of `--sa-sidebar-w`) and `PortStage` places its stage in what the rail leaves; the rail has no
  background there, only a veil of light. Beside a plain page the rail carries the lesson's sky itself.
- **A launch takes the window**: `PortStage` marks the body (`data-hub-launching`), the rail rides off, and the launch
  card's burst fills the window (`.hub` clips it, not the stage).
- **The lesson's loading screen is the launch card going on** (owner: « the old loading lesson must be replaced by the
  new one, robot on the vélo »): `lessons/common/gameworld/WorldLoading.jsx` — the ONE screen of `GAME_WORLD.md` §1bis —
  now draws the pale burst, the lesson's name in the card's letters, Zéro pedalling his cargo bike on a road that runs,
  « C'est parti ! », and its bar and sentence where the card's pill was. `useLaunch` hands it the name the card showed
  (the story's, `nameWorldLoading`), so the title does not change between the two. It is in the ENTRY bundle: it takes
  Zéro's drawing and the title's size from two small files of the hub (`zeroBike.js`, `titleSize.js`), never
  `hub.css`.

Nothing in the hub names a lesson, and no picture is chosen by chapter: the same builders serve every class.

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
`data-hub-lives`, `data-hub-refuel`, `data-hub-board`, `data-hub-hangar`, `data-hub-player`, `data-hub-hat`,
`data-hub-lab-cards`, `data-hub-week`, `data-hub-worknow`, `data-hub-field`, `data-hub-unit`,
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
- **The pages of §0bis (2026-12-17)** were looked at in their main states at 1366 × 768, and once each at 1280 × 600 and
  1920 × 1080. NOT seen: a real class, parent link or payment (the answers were doubled), a won level of « L'explorateur »,
  the 6e–4e gardens (their classes still get the plain page), a phone; the walks `mathlab*.mjs` were not run.
- **Before the redraw, the pages of §1bis were looked at once**, at 1366 × 768 on a doubled API, each as a still picture: the two landings,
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
- **The atelier's golden gears are not stars and are not on the bar.** A tool's three défis give « rouages d'or », kept
  on the device per account (`sa_ml_defis`), never sent to the server; the landing does not show them (`Planned`).
- **The atelier's tool pages were played once**, at 1366 × 768 on a doubled API (MATH_LAB.md §2.2 « What was seen »);
  its walks, which need a real API, were NOT run in the new look.
