# Prompt — the look of the game of a chapter, as one playable HTML file

Paste everything below the line into a NEW session opened in `smarter-academy-fr-next` (branch `rebuild/dz-core`).
Replace nothing: the four chapters are named in it. Written 2026-12-02 from what the founder accepted and refused while
unit 4 « Résoudre des équations » was built.

---

You are designing the GAME of four chapters of 3e maths for Smarter Academy (French platform, collège). You do not write
platform code in this task. For each chapter you produce ONE self-contained, playable HTML file that shows the founder
the whole package of that chapter's game, so he can play it and say yes, no or change this — before anything is built in
the app. He judges by PLAYING a path, not by reading a description.

## The four chapters and their lessons

The lesson codes, titles and learning points are in `packages/core/curriculum/fr/lessons_3e_2026_2027.json` (filter by
`unitId`). Read each lesson's learning points and prerequisites there, and the official programme notes in
`docs/curriculum/` before designing. All these lessons are `coming_soon`: nothing exists for them yet.

1. **Puissances et racine carrée** (`puissances-et-racines`) → `docs/reports/mockups/puissances-et-racines-jeu.html`
   - Les puissances d’exposant négatif
   - Très grand, très petit : la notation scientifique
   - Utiliser la racine carrée pour calculer une longueur
   - Vers le brevet
2. **La notion de fonction** (`la-notion-de-fonction`) → `docs/reports/mockups/la-notion-de-fonction-jeu.html`
   - Qu’est-ce qu’une fonction ? Image et antécédent
   - Lire une fonction dans un tableau ou sur une courbe
   - Trouver un antécédent par le calcul
   - Vers le brevet
3. **Fonctions linéaires et affines** (`fonctions-lineaires-et-affines`) →
   `docs/reports/mockups/fonctions-lineaires-et-affines-jeu.html`
   - Fonction linéaire et proportionnalité
   - Fonction affine et sa droite
   - Augmenter ou baisser d’un pourcentage
   - Choisir une fonction pour résoudre un problème
   - Vers le brevet
4. **Statistiques et probabilités** (`statistiques-et-probabilites`) →
   `docs/reports/mockups/statistiques-et-probabilites-jeu.html`
   - Comparer des séries : moyenne, médiane, étendue
   - Lire et tracer un histogramme
   - Calculer une probabilité en comptant les issues
   - Deux tirages : le tableau à double entrée
   - Simuler le hasard : fréquences et probabilité
   - Vers le brevet

## Read these first (they are the level to reach, and the mistakes not to repeat)

- `docs/reports/mockups/resoudre-des-equations-jeu.html` — the playable page the founder ACCEPTED for unit 4. Open it,
  play it, read its code: this is the minimum quality of one station.
- `docs/architecture/GAME_WORLD.md`, section « The island » — what unit 4 became in the platform and every rule he gave.
- `apps/web/src/lessons/common/gameworld/riddleIsle/` (`engine.js`, `rules.js`, `riddleIsle.css`) — the island's engine:
  the walk, the warm-up road, the stations, Coco's road. Take ideas and drawing technique from it; do NOT reuse its place.
- `docs/reports/mockups/resoudre-des-equations-form.html` — how three propositions were shown before he chose a mix.
- Your memory files for this project (loaded automatically): especially « A learning game is a journey », « Formula line
  on top », « Choices shuffled on screen », « 2D lessons: his four global notes », « Integration lesson: every exercise
  is built », « River game = speed calculations », « Rejected sighting step ».

## What « the look of the game » of a chapter is — the package each HTML file must show

Each chapter gets ITS OWN game design: its own place, its own way of moving, its own machines. Not the island again, not
the slab yard again, and not one chapter's design repainted for the next (he refused exactly that: « you used simply the
same game design … every chapter has his own game design, but the beauty of games are the same »). What stays the same
across chapters is the level of beauty and the platform's signs: Zéro the robot as the ACTOR (he moves, his chest screen
shows the number in play, he is happy or sad, he speaks in a bubble), the hanging sign for the formula, stars, keys,
gems, sound, light look by default with a night look.

One file = one chapter, and it must contain, playable and in this order:

1. **The one image of the game.** One world, full window, used from the first screen to the last. No step may replace it
   by another scenery or a blank screen; a sheet may be laid OVER it. No band left or right on a wide screen.
2. **The journey.** The player keeps moving through the world (→, ↑, or the chapter's own controls). The whole chapter is
   one road: say what the road is, where each lesson stands on it, and what the door at the end of each stretch is.
3. **The prerequisite test as a road**, not a quiz on a screen: the questions stand at fixed places ahead of him; he
   answers by what he does while moving; the next door appears only after the last question, after real distance.
4. **One machine per lesson, different in each lesson** (« be creative in each lesson »). A machine is a real situation
   turned into something he operates with his hands (drag, cut, pour, aim, turn, weigh, launch, sort…) where THE MATHS
   DECIDES WHAT HAPPENS IN THE WORLD: set right, he gets through; set wrong, he SEES what goes wrong. Build at least the
   first lesson's machine fully playable with real numbers, and the others playable enough to judge (one full level
   each). Each machine opens with the situation as the level itself — never a story panel with a « Continuer » button.
5. **The fun maths between the steps.** On the way from one step to the next, something to play that practises the
   chapter's quick calculations (the kind of thing Coco the parrot does on the island) — invented for THIS chapter's
   world. Fixed things on the road, the robot moves.
6. **The lab inside the world.** Where in this world the student opens « Mon labo », and what the chapter's free tool is
   (the lesson's machine with his own numbers, nothing scored). Show it playable. Its formula sits at the top, centred.
7. **The written moment and the landmarks.** Where the answers that count are written (paper format, a sheet over the
   world), where the exam sheet (« Défi brevet ») and the revision sheet live in this world, and what « Vers le
   brevet » looks like here.
8. **The rewards and the map.** Stars, keys (three per lesson), gems, what the map of the chapter looks like, what the
   end of a lesson looks like.
9. **« Comment ça marche »** — after the playable part, a readable section in the same file: annotated pictures (inline
   SVG) of every piece above; a table lesson → learning points → machine → the gesture → the known mistake it makes
   visible → the real situation; what is new to build and what can be reused from the platform; an honest cost guess.
10. **Two other designs you considered and why you did not choose them** (one picture and five lines each), so he can
    say « mix this with that » as he did for unit 4.

## The founder's rules — every one was given after a refusal; break none

- **A learning game is a journey.** « the user must always click the right arrow, always walking and choosing the right
  answer; the door of the next step does not appear until all the questions are answered (after a long distance of
  walking) ». If the player stands still, reads and clicks, it is not a game yet. Before each part ask: what do his
  hands do, second by second, and does the maths decide what happens in the world?
- **Nothing moves but the robot.** « the questions along the way must always have a fixed position and the robot is the
  one who moves … the birds must be fixed … the door must be at the end of the journey ». No answer that flies to him, no
  road that shifts. He never walks back for a missed answer.
- **One image.** « the image of the game must cover all the screen … must be used from the start to the end ».
- **Clear at a glance.** « this one is not clear, the student could not understand » (a rectangle with signed sides for
  a product). Show each quantity on its own simple gauge and WRITE the operation as it is; no clever metaphor that needs
  explaining. A 14-year-old must understand a machine in five seconds, with no text.
- **The formula first.** The maths that translates the situation is at the top, centred — never in a bottom corner.
- **Every formula inside its box**, at every question (check the longest answer, not the first).
- **Nothing sudden.** Things fade, drop in, slide; the previous question leaves smoothly.
- **No two windows over each other.** A panel never covers a drawing, a formula or the way out.
- **Choices are shuffled** at every showing; the place of the right answer says nothing.
- **Every lesson starts from a real situation**, and in an exercise the statement's things are OBJECTS he manipulates —
  never paper plus a figure.
- **Sound** like the other worlds (effects and soft music, one « Son » switch); it must start at the first key or click.
- **French, « tu »**; never the word « faux »; the unknown is always $x$; a false equality is never written with « = »;
  numbers under 1 000 unless the lesson is about large numbers (notation scientifique is); every symbol and letter in
  KaTeX (`../../../node_modules/katex/dist/katex.min.{css,js}`, with a plain fallback); no text under 12 px.
- **Every number shown is computed** in the page's code from the level's data, never typed twice.
- **Screens:** 1366 × 768 without scroll in the game part, and a wide window (about 1855 × 868) filled edge to edge.

## How to work

- Work in the main conversation, yourself. For each chapter, before drawing, hold a council in your own head and write
  its result in the « Comment ça marche » section: the best game designer (what is the loop, why is it fun for ten
  minutes), the best maths teacher of 3e (what must be SEEN, what is the known mistake, what the brevet asks), a
  14-year-old player (when am I bored, what do I not understand), the best UI/UX designer (one thing to look at, one
  thing to do), a sound designer, and a severe critic who checks every rule above. Then decide. Do not ask him questions:
  decide, show, and say what you decided.
- Be bold. The four worlds must not look like each other or like the island. A chapter about powers of ten can travel
  across scales; a chapter about functions can be a machine you feed; chance can be a fair you walk through — these are
  examples of the KIND of idea, not instructions. Find the idea where the chapter's maths is the physics of the world.
- One file at a time: design, build, play it, fix it, then the next. Each file is standalone (inline CSS, JS and SVG; no
  generated image; no network except the local KaTeX path), and has a « Démo ▸ » button that plays the current step.
- **Verify by playing**, with Playwright from `apps/web` (real keyboard and mouse, not only the demo): the whole path at
  1366 × 768 and at 1855 × 868, deliberate mistakes included; no console error; nothing scrolls or is cut; nothing moves
  but the robot (measure it); no formula outside its box at any question; no panel over another. Look at the screenshots
  yourself. Report what you did not check.
- Do not write in `smarter-academy-dz`. Do not touch `apps/` (except running Playwright), the database or the catalogue.
  Do not commit or push. Do not delete or weaken a test.

## What to hand back

The four file paths, and for each chapter in five lines: the world and its one-sentence idea; the machine of each
lesson; the game between the steps; what you are unsure about; what failed or was not checked. Then stop: he will play
the four files and answer.
