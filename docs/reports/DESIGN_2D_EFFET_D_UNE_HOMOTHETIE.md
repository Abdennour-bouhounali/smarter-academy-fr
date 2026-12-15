# 2D design — `effet-d-une-homothetie` on its own world « La savonnerie » (`soap-workshop`)

**Status:** designed on 2026-12-12 by a design agent, with the chapter's three other lessons. Not validated by the
founder. Not built. Every number was recomputed the same day by a scratch script with its own oracle
(`/tmp/claude-1000/s/455746684049/scratchpad/design-new/effet-d-une-homothetie-check.mjs`: areas by the shoelace
formula on the enlarged polygons, volumes as products of the enlarged edges and by counting the pieces, angles measured
on the computed image — never by the rule $k^2$, $k^3$ itself; it ends on « effet-d-une-homothetie: every line ok »).
Its 61 groups of numbers: 0 collide (« Collisions »).

**Standard:** GAME_WORLD.md §0 and « The lesson's structure »; models `giantGame/`, `fireCadets/` (three keys, three
benches). **Skeleton:** `npm run lesson:new -- effet-d-une-homothetie --world soap-workshop`, then
`npm run world2d:new -- --lesson effet-d-une-homothetie --world soap-workshop --name "La savonnerie"`. CSS prefix `sv`.

## The brief — each skill and where it is taught

| Learning point                                                           | Key (new id)                             | Place               | As               |
| ------------------------------------------------------------------------ | ---------------------------------------- | ------------------- | ---------------- |
| P1 — lengths multiplied by $|k|$                                         | `aires` (a beat: the ribbon)             | 1. L'étiquette      | BEAT             |
| P2 — areas multiplied by $k^2$                                           | `aires` « Les aires : $\times k^2$ »     | 1. L'étiquette      | STAGE (module 1) |
| P3 — volumes multiplied by $k^3$                                         | `volumes` « Les volumes : $\times k^3$ » | 2. Les moules       | STAGE (module 2) |
| P4 — the nature of the image: angles, parallelism, the figure's kind kept | `nature` « Ce que l'homothétie garde »  | 3. L'enseigne       | STAGE (module 3) |
| check-up: the square of a decimal, area of a rectangle, volume of a pavé, similar triangles | the parcel run | before place 1 | kit2d `createParcelRun` |

P1 is a beat (A4bis, `stages-fit-the-lesson`): lengths ×k were lived in `homothetie`; here the ribbon of the label is
measured once, beside the area, so the contrast « length ×1,5, area ×2,25 » is the place's discovery. Three keys.
`teachingScope.exclude`: the proof of $k^3$ for any solid (only pavés and their pieces are built), the sphere.

**New texts of `lesson.config.js`:**

- description: « Une matinée à la savonnerie de Mme Perrin : agrandir une étiquette et compter le papier, agrandir un
  moule et compter la pâte, agrandir l'enseigne sans la déformer. »
- module 0 « Échauffement » — « Ce qu'il faut avant : un carré de décimal, l'aire d'un rectangle, le volume d'un pavé,
  les triangles semblables. »
- module 1 « L'étiquette » — « L'étiquette est 1,5 fois plus grande : combien de fois plus de papier ? » — action
  « Je pave l'étiquette ».
- module 2 « Les moules » — « Le moule est 2 fois plus grand : combien de savons dedans ? » — action « Je remplis ».
- module 3 « L'enseigne » — « Le logiciel agrandit l'enseigne : qu'est-ce qui reste pareil ? » — action « Je pose les étiquettes ».

**Definitions — lived, then stated:**

| Rule                                                                  | Lived in                                         | Stated in |
| --------------------------------------------------------------------- | ------------------------------------------------ | --------- |
| lengths $\times |k|$, areas $\times k^2$                               | place 1, goals 1–2 (the label tiled by copies)   | window 1  |
| volumes $\times |k|^3$                                                | place 2, goals 1–2 (8 bricks; the paste poured)  | window 2  |
| angles, parallelism, perpendicularity, the figure's kind are kept; an enlargement does not deform | place 3 (tags laid on the sign) | window 3 |
| $k < 0$: the same effect with $|k|$ (areas $\times k^2$ stays positive) | place 3, the rhombus at $k = -2{,}4$           | window 3  |

**Words.** Before window 1: « étiquette », « ruban », « gabarit », « papier ». Born in window 1: « coefficient
d'agrandissement » is NOT used: the lesson says « rapport $k$ » as in `homothetie`. Born in window 3: « nature de la
figure », « conserve ». Word guard: « $k^2$ » not spoken before window 1, « $k^3$ » before window 2.

**The no-copy table (A4)** — the lesson, then against the chapter:

| Place          | Unknown                               | Gesture (library verb)                                                     | Object                                       |
| -------------- | ------------------------------------- | -------------------------------------------------------------------------- | -------------------------------------------- |
| 1. L'étiquette | the AREA of the image ($\times k^2$)  | `assemble` — cover the enlarged label with copies of the small one and cut pieces (`cut`); `ask` the area | the labels, a paper roll, the cutter |
| 2. Les moules  | the VOLUME of the image ($\times k^3$) | `cubes` — fill the big mould with small soaps; `level` — pour paste from small moulds | the moulds, the bricks, the paste jug   |
| 3. L'enseigne  | the NATURE of the image (what is kept) | `labelDrop` — drag property tags onto the image (« même angle », « parallèles », « ×2,4 »); `tap` to run the software | the sign-maker's screen, the sign |
| `rotation`     | position / figure / measure by rotation | `turn`, `rigid`, `link`                                                  | a fun fair                                   |
| `homothetie`   | image $k > 0$ / $k < 0$ / the ratio   | `slideOn`, `point`, `rulerTool`                                            | a shadow workshop                            |
| `frises-pavages-rosaces` | which transformation / angle / build | `fold`, `centre`, `turn`, `repeat`                              | a tile workshop                              |

`labelDrop` here (properties on a figure) vs `link` in `rotation` place 3 (a measure on a homologous part): different
unknowns (what is kept by ANY homothety vs a number on one image).

## The story — its own, logical

A Wednesday morning at the soap workshop of Mme Perrin, a savonnière in the old town (cold-process soap, sold at her
counter; no price is ever said). Two pupils of 3e, Inaya and Gabin, are there for a « mini-stage »; Arthur, a friend,
makes the mistakes discussed. Zéro is on foot, indoors (A2). Three rooms: the packing table (labels), the moulding room
(moulds and paste), the office where the sign is drawn on a computer. The ride crosses the courtyard and the street of
the old town between places.

- No brand (no real soap name), no money, no religion. Decor pale (cream, lavender); shapes brand blue.

## The opening question

**At the start, nothing judged:** Mme Perrin shows a soap of 168 cm³ and its little guest soap, « le même en deux fois
plus petit dans chaque sens ». « Combien de pâte pour le petit savon ? » Answers: « 21 cm³ », « 84 cm³ » (half),
« 42 cm³ » (a quarter). **Proved at the end** (last round, part 3): the small soap is the image by a homothety of
ratio 0,5 (from a corner), volumes $\times 0{,}5^3 = 0{,}125$: $168 \times 0{,}125 = 21$ cm³ (the soap is
$8 \times 7 \times 3$ cm, the small one $4 \times 3{,}5 \times 1{,}5$ cm). `hook.proved`: « 21 cm³ ».

## Rules shared by the three places

- Scene 960 × 712, console 380 px; one screen; formula line on top, KaTeX, cut at « = »; card ≤ 4 lines.
- **Exact:** a label or a mould is enlarged by `geom/transform.js › scale` from a marked corner (the centre of the
  homothety is the corner where the gabarits are aligned, drawn as a pin); areas and volumes are those of the drawn
  pieces, so a tiling is really a tiling and a count really a count.
- The world judges by covering and filling: his number becomes HIS pile of copies or HIS paste level, the true one beside
  it; the card says what is wrong with his, never the right number. Choices shuffled; numbers typed; ≥ 44 px handles.

## Place 1 — « L'étiquette » (`etiquette`, module 1, key `aires`)

**The unknown:** the area of the enlarged label.

**Scene and budget.** The packing table from above at 40 px/cm (the label 4,4 × 2,4 cm = 176 × 96 px; ×2 = 352 × 192 px,
×1,5 = 264 × 144 px, ×3 = 528 × 288 px all fit). The small label (area 10,56 cm², written) lies left; the enlarged
outline (from the shop's printer) right, pinned at the shared corner.

**Objects and gestures:** a copy of the small label — dragged from the roll onto the outline (`assemble`, edges snap);
the cutter — cuts a copy in half or in quarters along its middle lines (`cut`); the ribbon — laid around a label
(`rulerTool` beat); the area field (`ask`).

**VIVRE, goal 1 — ×2 (one gesture).** Mme Perrin: « Les grands pots ont une étiquette 2 fois plus grande. Recouvre-la
avec des petites. » He drags copies: 4 cover it exactly. The line: « 4 petites étiquettes : $4 \times 10{,}56 = 42{,}24$
cm² ». The ribbon around: 13,6 cm → 27,2 cm (×2). Beside each other: « ruban $\times 2$, papier $\times 4$ ».

**VIVRE, goal 2 — ×1,5 (the unknown).** « Les pots moyens : 1,5 fois plus grande. Combien de papier ? » The outline
6,6 × 3,6. Whole copies do not fit: one whole, then he cuts halves (two half-labels along the sides) and a quarter for
the corner: $1 + \tfrac12 + \tfrac12 + \tfrac14 = 2{,}25$ copies, $2{,}25 \times 10{,}56 = 23{,}76$ cm². He may type before
covering; HIS area is drawn as copies laid on the outline (15,84 cm² = 1,5 copies: the corner and a strip stay bare:
« Ton papier couvre 1,5 étiquette : il reste un coin et une bande. »). The ribbon: 13,6 → 20,4 cm (×1,5).

**VIVRE, goal 3 — a triangle.** The sticker of the lid, a triangle (base 3 cm, height 2,6 cm, area 3,9 cm²), ×2: four
copies tile it (one upside down in the middle) → 15,6 cm². Same ×4 for a non-rectangle.

**DIRE.** « Quand l'étiquette est $k$ fois plus grande… » Right: « ses longueurs sont multipliées par $k$, son aire par
$k \times k$. » Wrong: « son aire par $k$ » (« Le grand pot : $\times 2$ de ruban, mais 4 petites étiquettes. »), « son
aire par $2k$ » (« Pour $\times 1{,}5$, $2k$ donnerait 3 étiquettes : il en a fallu 2,25. »).

**PRÉVOIR.** An area and $k$ dealt: 5,5 cm², $k = 2{,}5$ → 34,375 cm² · 7,2 cm², $k = 0{,}5$ → 1,8 cm² · 3,4 cm²,
$k = 1{,}2$ → 4,896 cm². By eye first: « plus ou moins que le double ? ». The world tiles his answer, then deals anew.

**VARIER.** Reverse: an area went from 10,56 to 66 cm²: $66 \div 10{,}56 = 6{,}25 = 2{,}5^2$, so $k = 2{,}5$. Trap: a
label only stretched in length (8,8 × 2,4): area ×2 — « Ce n'est pas une homothétie : la hauteur n'a pas changé. »
Arthur — family `aire-k`: « ×1,5, donc $10{,}56 \times 1{,}5 = 15{,}84$ cm² » — his copies leave the corner bare.

**ÉCRIRE.** « Un triangle d'aire 3,2 cm² est agrandi par une homothétie de rapport 2,5. Un de ses côtés mesure 1,6 cm. »
— « Le côté devient [[4]] cm » · « L'aire est multipliée par [[6,25]] » · « Nouvelle aire : [[20]] cm² ».

## Place 2 — « Les moules » (`moules`, module 2, key `volumes`)

**The unknown:** the volume of the enlarged mould.

**Scene and budget.** The moulding room, a bench seen in cavalier perspective (the kit's `cubes` drawing, exact
edges): the brick soap 7 × 4,5 × 2,5 cm (78,75 cm³, written); its mould; a mould ×2 (its edges NOT written: it is
drawn twice as long, wide and high); a mould ×1,5; a flat tray (×2 in length and width only). The paste jug, graduated
in cm³.

**Objects and gestures:** a brick soap — dragged into a mould (`cubes`, snaps in the grid of its cells); a small mould
full of paste — poured into the big one (`level`, the level rises live, the count of pourings shown); the cutter makes
half and quarter bricks (`cut`); the volume field (`ask`).

**VIVRE, goal 1 — ×2.** « Combien de savons dans le grand moule ? » He fills it: 2 layers of 2 × 2: 8 bricks;
$8 \times 78{,}75 = 630$ cm³. The line: « longueur, largeur, hauteur $\times 2$ : $2 \times 2 \times 2 = 8$ ».

**VIVRE, goal 2 — ×1,5 (the unknown).** The mould ×1,5. Bricks do not fit whole; he pours paste with the small mould:
3 full pourings and a part — the jug reads 3,375 small moulds ($1 + 3 \times \tfrac12 + 3 \times \tfrac14 + \tfrac18$,
the pieces shown as the cut bricks), so about 265,8 cm³ (exact 265,78125: written as « environ 265,8 »). HIS volume is
poured as HIS level: « Ton volume remplit le moule jusqu'aux deux tiers. »

**DIRE.** Right: « Les volumes sont multipliés par $k \times k \times k$. » Wrong: « par $k^2$ » (« Le grand moule a pris
8 savons, pas 4. »), « par $3k$ » (« Pour $\times 2$, $3k$ donnerait 6 savons. »).

**PRÉVOIR.** 18 cm³, $k = 2{,}5$ → 281,25 · 72 cm³, $k = 0{,}5$ → 9 · 14 cm³, $k = 3$ → 378. By eye: « plus ou moins que
le triple ? ».

**VARIER.** Reverse: a mould went from 52 to 175,5 cm³: $\times 3{,}375 = 1{,}5^3$, $k = 1{,}5$. Trap — the flat tray:
×2 in length and width only: 315 cm³ = ×4 — « Ce plateau n'est pas un agrandissement du moule : sa hauteur n'a pas
doublé. » Arthur — family `volume-k2`: « ×2, donc ×4 : 315 cm³ » — his paste stops at half the big mould.

**ÉCRIRE.** « Un savon de 62 cm³ est agrandi par une homothétie de rapport 1,5. » — « Le volume est multiplié par
[[3,375]] » · « Nouveau volume : [[209,25]] cm³ » · « Arthur trouve 139,5 : il a multiplié par [[2,25|1,5|3]] ».

## Place 3 — « L'enseigne » (`enseigne`, module 3, key `nature`)

**The unknown:** what an homothety keeps — the nature of the image.

**Scene and budget.** The office's computer screen fills the scene (a sign-maker's drawing software, pale UI): a figure,
a centre (draggable), a ratio field; « Appliquer » draws the image. Property tags in a tray: « même angle »,
« côtés parallèles », « angle droit », « longueurs ×… », « aire ×… », « même nature », « pas une homothétie ».

**Goals.** (1) The logo's rhombus (side 3,8 cm, angles $64^\circ$ / $116^\circ$) with $k = -2{,}4$: the image is upside
down, on the other side of the centre; he drags tags: angles $64^\circ$ and $116^\circ$ kept, sides parallel to the
original's, side 9,12 cm (« $\times 2{,}4$ », not « $\times -2{,}4$ »), still a rhombus. Each tag laid is checked by the
world measuring the image (protractor, parallel ruler drawn). (2) The sign's panel, a right trapezoid (bases 4,2 and
2,6 cm, height 2 cm, area 6,8 cm²) with $k = 1{,}5$: bases 6,3 and 3,9, height 3, right angles kept, area 15,3 cm².
(3) Gabin's « stretched » sign (×2 in width only): the slanted angle changes: the tag « pas une homothétie ».

**DIRE.** « Une homothétie conserve… » Right: « les angles, le parallélisme, la nature de la figure ; elle multiplie les
longueurs par $|k|$. » Wrong: « les longueurs » (« Le côté du losange est passé de 3,8 à 9,12. »), « rien quand $k$ est
négatif » (« Le losange retourné a toujours ses angles de $64^\circ$. »).

**PRÉVOIR / VARIER.** A figure and $k$ dealt (a rectangle, an isosceles triangle, a parallelogram): « Quelle nature pour
l'image ? » then run. Trap: the stretched sign. Arthur — family `angle-k`: « $k = 1{,}5$, donc l'angle de $64^\circ$
devient $96^\circ$ ».

**ÉCRIRE.** « Un parallélogramme a un angle de $71^\circ$ et un côté de 5,2 cm. Homothétie de rapport −1,5. » —
« L'image est un [[parallélogramme|rectangle|trapèze]] » · « son angle : [[71]]° » · « son côté : [[7,8]] cm ».

## The windows and their benches

| Key       | Formula                                                    | Trap                                    |
| --------- | ---------------------------------------------------------- | --------------------------------------- |
| `aires`   | $\ell' = |k| \times \ell$ · $\mathcal{A}' = k^2 \times \mathcal{A}$ | multiplying the area by $k$      |
| `volumes` | $V' = |k|^3 \times V$                                      | $k^2$ for a volume                      |
| `nature`  | angles, parallélisme, nature conservés                     | an angle multiplied by $k$              |

- **Bench 1 « L'étiquette »:** a rectangle or triangle he edits, $k$ typed or slid (0,5 to 3); the image tiled live by
  copies and pieces, the count of copies $= k^2$ written; the ribbon ×k beside. Quest: « Une étiquette de papier
  double : quel $k$ ? » (about 1,41).
- **Bench 2 « Le moule »:** a pavé with three edges, $k$; the image filled by bricks and pieces, count $= k^3$. Quest:
  « 27 savons dans le moule ».
- **Bench 3 « Le logiciel »:** any polygon, a centre, $k$ from −3 to 3; its angles and side ratios printed on both;
  « étirer » button shows a non-homothety. Quest: « Un triangle dont l'image a la même aire » ($k = \pm 1$).

**Mistake families:** `aire-k` (repair: tile his area on the outline), `volume-k2` (repair: fill with bricks),
`angle-k` (repair: protractor on both), `k-negatif-aire` (an area ×(−k²) or a negative length — repair: the image's
side measured). Repair gestures for the first three.

## The check-up — knowledge only, easy first

1. « $1{,}5^2$ ? » 2,25 ; wrong 3, 1,25. 2. « Aire d'un rectangle de 6,5 cm sur 3,2 cm ? » 20,8 cm² ; wrong 19,4 (the
perimeter). 3. « Volume d'un pavé 4 × 2,5 × 1,2 cm ? » 12 cm³ ; wrong 7,7. 4. « Deux triangles semblables : leurs
longueurs sont… » proportionnelles (topic `triangles-semblables`, built: a link). 5. « L'image d'un segment par une
homothétie de rapport 3 est… » 3 fois plus longue (topic `homothetie`, the previous lesson).

## The last round

1. **Parcel run:** « $k = 3$ : un côté de 4,5 cm devient ? » 13,5 · « $k = 3$ : une aire de 7 cm² devient ? » 63 ·
   « $k = 2{,}5$ : 6 cm² devient ? » 37,5 · « $k = 0{,}5$ : 60 cm³ devient ? » 7,5 · « $k = -2$ : un angle de 40° devient ? » 40°.
2. **Sort** « homothétie » / « pas une homothétie »: the label ×1,5 · the stretched label · the mould ×2 · the flat tray.
3. **The opening as a brevet copy:** « Le petit savon ($4 \times 3{,}5 \times 1{,}5$ cm) est une réduction du savon
   ($8 \times 7 \times 3$ cm). 1) Quel est le rapport ? 2) Calcule le volume du grand savon. 3) Déduis-en celui du
   petit avec le rapport. » — « $k =$ [[0,5]] » · « $V =$ [[168]] cm³ » · « $V' = 0{,}5^3 \times 168 =$ [[21]] cm³ ».

**End card:** his opening answer beside « 21 cm³ ».

## The numbers — all recomputed

Label 4,4 × 2,4, area 10,56; ×1,5 → 6,6 × 3,6, 23,76 (pieces 1 + ½ + ½ + ¼ = 2,25); ×2 → 8,8 × 4,8, 42,24 (×4); ×3 →
95,04 (×9, bench); ribbon 13,6 → 27,2 / 20,4; stretched 8,8 × 2,4 → 21,12 (×2); Arthur 15,84. Triangle 3 / 2,6 → 3,9 →
15,6. Prédictions 34,375, 1,8, 4,896. Reverse 66 / 10,56 = 6,25 → 2,5. Copy 1,6 → 4; 3,2 → 20. Brick 7 × 4,5 × 2,5 =
78,75; ×2 → 630 (8 bricks); ×1,5 → 265,78125 (3,375 moulds; 10,5 × 6,75 × 3,75); flat 14 × 9 × 2,5 = 315 (×4).
Prédictions 281,25, 9, 378. Reverse 175,5 / 52 = 3,375 → 1,5. Copy 62 → 209,25 (wrong 93, 139,5). Rhombus 3,8,
64° / 116° at $k = -2{,}4$: angles measured 64 / 116, side 9,12. Trapezoid 4,2 / 2,6 / 2 → 6,8 cm², at 1,5: 6,3 / 3,9 / 3,
15,3 cm², right angle 90°. Stretched: the slanted angle changes. Copy 3: 5,2 → 7,8, 71°. Opening 168 → 21 (wrong 84,
42). Run 13,5, 63, 37,5, 7,5. Check-up 2,25, 20,8, 12.

**Collisions (D12).** No bank, no class test, no unit story: `lesson-bank-numbers.mjs … --check` cannot run (« no
exercise bank »). The script ran `collisions()` on the chapter's scope: the
banks of `triangles-semblables` and `thales-configuration-papillon`, the 20 class tests, the five geometry stories —
61 groups: **0 collide** (wide scope, information: 16 of 61 meet a line somewhere). **Pure identities are not groups**
($k \mapsto k^2$, $k^3$ such as « 2 → 8 », « 1,5 → 2,25 »): they are the lesson's facts, not a story's pair. MOVED before
the page was written: the brick 6,5 × 4 × 2,5 (65 cm³, collided), 56 → 7, 135 / 40, 34 / 51 (the papillon's copy), the
rhombus side 3,5 → 8,4 (a triangles bank line), the opening 125 cm³ at 0,6 and 96 at 0,5, the run 48 → 6. Chapter:
no group shared with the three other lessons (`rh-chapter.mjs`).

## The voice

Puck reads instructions and feedback, never options; ≤ 150 characters. `spokenMath.js` readings to add: « $k^2$ » « k
au carré », « $|k|^3$ » « k au cube » (sentences with $|k|$ write the number instead), « $\mathcal{A}'$ » « l'aire de
l'image », « $V'$ » « le volume de l'image ». Sounds (CC0, `public/sounds/soap-workshop/SOURCES.md`): paper torn, a
cutter, a soap set in a mould, paste poured, a mouse click.

## The walk — `apps/web/e2e/soap-workshop.mjs`

`SV_FROM`, `SV_NOVOICE`; a wrong try first per place (15,84; 315; « 96° »), HIS value on screen, the right one not;
copies one wrong hole then right; `noCover`; three benches; map; `E2E_RESUME=1` in place 2 (paste half-poured); last
round. Longest typed answer « 209,25 » (six keys).

## The files

- Lesson `apps/web/src/lessons/college/3e/espace_geometrie/rotations-et-homotheties/effet-d-une-homothetie/`
  (`lesson:new`, blueprint, `lesson:build`, bank `content/practice/3e/effet-d-une-homothetie/` with its oracle
  `scripts/practice-oracle/effet-d-une-homothetie.mjs`, `world/story.js` + test, `voice.js`, `journey.js`, `deck.js` +
  test, `lesson.pack.js` on `soap-workshop`).
- World `apps/web/src/lessons/common/gameworld/soapWorkshop/` (`world2d:new`): `SoapWorkshop.jsx`, `engine.js`,
  `art.js`, `field.js` (scaled polygons and pavés, tilings, fill levels), `labs.js`, `soapWorkshop.css`, test,
  `places/etiquette.js`, `places/moules.js`, `places/enseigne.js`, prefix `sv`; gestures `assemble`, `cut`, `cubes`,
  `level`, `labelDrop`, `tap`, `ask`, `rulerTool`.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`.

## The risks

1. **P4 as a full place:** the catalogue lists the nature of the image as its own point; a beat inside place 1 is the
   alternative (fewer places, A4bis). Default: its own place, because its unknown (what is kept) differs.
2. **×1,5 in volume is 3,375:** the pieces (1 + 3 halves + 3 quarters + an eighth) must be drawn exactly in the
   cavalier view; if unreadable, the pouring alone carries it.
3. **The soap workshop** is a small craft shop: never a price, never a brand.
4. The flat tray and the stretched label are « not homotheties »: the window must say why (one direction only).
