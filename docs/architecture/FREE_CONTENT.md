# The free content

What a family can use without an account: the pages Google brings people to. Built 2026-12-16 from the mockup
`docs/reports/mockups/contenu-gratuit.html`; the research on what people type is `docs/reports/seo-contenu-gratuit-3e.html`.
The rules of every visitor page (one list, real HTML, 404) are in `VISITOR_SITE.md`.

**The rule of the owner**: give what others sell, with no login and no nagging. An account is the natural next step,
offered once, at the end. One link in the bar (« Brevet 2027 »), which opens the page that leads to all the others.

## 1. The pages

| Address                                                                                                      | Page (`pages/free/`)      | What one does there                                                                                                            |
| ------------------------------------------------------------------------------------------------------------ | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `/brevet-maths`                                                                                              | `BrevetMaths`             | says how much time one has, gets what fits                                                                                     |
| `/sujets-de-reference-brevet-maths`, `/…/n1`, `/…/n2`                                                        | `References`, `Reference` | chooses one of the ministry's two papers of the 2027 format, then does what one does on ours (same page, `PaperPage`)          |
| `/brevet-blanc-maths`                                                                                        | `BrevetsBlancs`           | chooses one of the five papers, the ministry's two then our three, sees the mark got on each                                   |
| `/brevet-blanc-maths/n1`, `n2`, `n3`                                                                         | `BrevetBlanc`             | sits the paper with the clock, marks it line by line, gets a mark and the lost points by chapter                               |
| `/automatismes-brevet-maths`                                                                                 | `Automatismes`            | nine questions, 20 minutes; a new series opens every Monday, `?serie=` opens one of those before                               |
| `/3e`                                                                                                        | `Chapitres`               | the five chapters to play, each with the first picture of its scene                                                            |
| `/3e/theoreme-de-thales`, `/theoreme-de-pythagore`, `/trigonometrie`, `/calcul-litteral`, `/fonction-affine` | `Chapitre`                | the scene, the rule, the model answer in pieces, « which one? », six exercises, a test to print                                |
| `/exercices-brevet-maths`, `/…/<chapter>`                                                                    | `Exercices`               | two problems for each of the 13 chapters, a hint and a correction for each question, the model answer of the chapter, its test |
| `/controles-maths-3e`                                                                                        | `Controles`               | « contrôle demain »: a test on 20 for each chapter and for Pythagoras, to print with its correction                            |
| `/formules-maths-brevet`                                                                                     | `Formules`                | the sheet, covered then turned over one formula at a time                                                                      |
| `/planning-revision-brevet`                                                                                  | `Planning`                | one's own plan, week by week, to print                                                                                         |
| `/calcul-note-brevet`                                                                                        | `CalculNote`              | the mark, and what is needed in maths                                                                                          |
| `/brevet-2027-parents`                                                                                       | `BrevetParents`           | the paper explained to parents                                                                                                 |

**From one page to another** (`features/free/FreeTabs.jsx`, put by `FreePage`): the same row of names at the top of
every free page, the current one lit; at the end, « Et après ? » proposes ONE page (`NEXT`), never a second list. While a
copy is being sat, neither is drawn: nothing leads away from it before the mark. « Brevet 2027 » stays lit in the bar on
all these pages (`opens`, `data/navigation.js`).

**Five papers, one system** (owner, 2026-12-16): the ministry's two (« officiel-1 ») and our three (« exam-1 ») have the same
page (`PaperPage.jsx`), card (`PaperCard.jsx`), sitting, red pen, mark and correction; the name of the copy is the only
difference (`paperOf`, `content/papers.js`; `paperLinks`, `links.js`). On the ministry's papers the statement, the two
frames of rules and the figures (`public/pdf/officiel/`, cut from its file) are its own and are never reworded; it gives
6 points to part 1 and 4 to an exercise, the split inside is ours and the page says it.

## 1bis. The model: the ministry's two reference papers (owner, 2026-12-16)

The ministry's papers are on Éduscol (`REFERENCES`, `EDUSCOL` in `content/reference.js`); the two files in `public/pdf/`
(`sujet-de-reference-…`) are its own, byte for byte, and no script touches them. Everything we write has their shape,
built by `content/shape.js`:

- **part 1**: nine bare questions, 6 points, 20 minutes, no calculator, no justification;
- **part 2**: three exercises of 4 points, one domain each, short linked questions (« Montrer que », « En déduire »), a
  definition to state, at least one question in bold (its French counts), 2 points for the writing;
- a test by chapter is a small one: six short questions (6), two exercises (6 + 6), the writing (2);
- a series is nine short questions in the manner of part 1; a problem has four questions or more, one in bold.

**A mock exam is printed like theirs** (`Sheets.jsx`, `.sheet.exam`): a cover, the rules in a frame, « Question 1 », framed
documents (`{ box, lines }`), paragraphs between two questions (`lead`), the annex to give with the copy (`annex`), page
numbers. The cover says « Sujet écrit par Smarter Academy. Ce n’est pas un sujet officiel »: never « Diplôme national du
brevet », never the ministry's name as author. The correction says each question again, then its points and skills.

## 2. Where things are

- `features/free/content/`: the mathematics, in code files, formulas between `$…$`. Written by us: no official question is
  copied. `problems.js` holds the 26 problems, two by chapter; `reference.js` the ministry's two papers with our correction
  (each question named in a few words, never copied: the official PDF is read beside).
  `papers.js` is the list of what can be sat (« exam-2 », « serie-14 ») and the calendar of the series; `automatismes.js`
  makes series 2 to 28 from kinds of questions with chosen numbers (the same for everybody, never at random);
  `tests.js`, `models.js` hold one test and one model answer by chapter; `pages.js` the five chapter pages.
- A figure is a name of `figures.js`, a geometric figure, or a `kind` of `Drawings.jsx`: script, graph (the same unit on
  both axes), table, parcels, solid, cubes, globe.
- `i18n/locales/fr/free.json`: the words of the pages, and their titles and descriptions (`seo`). On demand.
- `answer.js` reads a typed answer, `marking.js` gives the mark, `weeks.js` the plan, `brevetMark.js` the final mark.
- `features/free/free.css`: every rule under `.vs.fr`. Printing: `.fr-print`.
- The scenes: `features/free/scenes/<key>/` (`scene.js` the drawing and its steps, `voice.js` what Zéro says), one pencil
  for all (`pencil.js`), on the engine of the Pythagoras scene (`VISITOR_SITE.md` §3); `scenes/index.js` gives each its
  first picture. `SceneBox` loads a scene when it is seen, `SceneFrame` is its frame. Voice: `public/sounds/<key>/`
  (`SOURCES.md`). On a phone a card holds four lines and a formula the width of the screen: `st.P` says it is one.

## 3. What must stay true

- The copy, the mark and the step stay on the device (`localStorage`, `sa:libre:…`): nothing is sent to the server, and an
  account does not recover them.
- The half points of part 2 are OUR scale. The ministry publishes the points of an exercise, not of a line.
- The date (`EXAM_DAY`, `links.js`), the coefficients (`brevetMark.js`) and the format are those of the **2027** session:
  look at all three again every September, and set the first Monday of the series again (`FIRST`, `papers.js`). The sheets to print carry them too. The last series is the one of the Monday before the exam; after it, all are open.
- Not read again in an official text: the marks that give a mention (12, 14, 16, 18), and that the brevet is not needed to
  enter seconde. The sites of the ministry refused the automatic reading.

## 4. Changing something

- A sheet changed → make the PDFs again, the application running:
  `node scripts/free-content/make-pdf.mjs http://localhost:5173 [part of a name]` (writes `public/pdf/`, the picture
  included; a mock exam has a second picture, `…-page-2.webp`: 51 sheets, two minutes). Look at the number of pages it
  prints: a series is 2, a test 2 or 3, a mock exam 4 to 6.
- A new page: its address in `PATHS` (`links.js`), its entry in `publicPages.js`, its name in `tabs` and its line in
  `hub.items` (`free.json`), its following page in `NEXT`.
- A new mock exam: `content/mockExam4.js` in the shape of the second, its line in `EXAMS` (`papers.js`), `EXAM_COUNT`
  (`links.js`), its number in `publicPages.js`, its title in `seo.papers`, its sheets.
- A new chapter page: its address in `CHAPTER_PAGES` (`links.js`), its content in `pages.js`, its scene and first picture in
  `scenes/`, its name in `scene` and its title in `seo.page` (`free.json`), its voice. The address and the rest follow.
- Checks: `features/free/content.test.js` (points, answers accepted and refused, arithmetic, plan, mark, typography), and
  the build, which draws every page.
