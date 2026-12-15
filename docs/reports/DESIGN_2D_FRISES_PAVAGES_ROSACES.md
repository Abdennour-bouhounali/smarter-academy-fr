# 2D design — `frises-pavages-rosaces` on its own world « Les carreaux de ciment » (`tile-workshop`)

**Status:** designed on 2026-12-12 by a design agent, with the chapter's three other lessons. Not validated by the
founder. Not built. Every number and every motif was recomputed the same day by a scratch script with its own oracle
(`/tmp/claude-1000/s/455746684049/scratchpad/design-new/frises-pavages-rosaces-check.mjs`: motifs are polygons on a
20 cm tile; each transformation is computed by coordinates and judged by a coincidence test; a rosace « comes back on
itself » only if the turned point set equals the original; axes are found by reflecting the set; it ends on
« frises-pavages-rosaces: every line ok »). Its 7 groups of numbers: 0 collide.

**Standard:** GAME_WORLD.md §0; models `giantGame/`, `fireCadets/`. **Skeleton:** `npm run lesson:new --
frises-pavages-rosaces --world tile-workshop`, then `npm run world2d:new -- --lesson frises-pavages-rosaces --world
tile-workshop --name "Les carreaux de ciment"`. CSS prefix `tw`.

## The brief — each skill and where it is taught

| Learning point                                                                      | Key (new id)                                      | Place                     | As               |
| ----------------------------------------------------------------------------------- | ------------------------------------------------- | ------------------------- | ---------------- |
| P1 — identify the transformation that moves a motif onto another in a frieze, a tiling (symétrie axiale, centrale, translation, rotation, homothétie) | `reconnaitre` « Quelle transformation ? » | 1. Le mur d'échantillons | STAGE (module 1) |
| P2 — describe a rosace (its centre, its angle $360^\circ \div n$, its axes)          | `rosace` « Décrire une rosace »                   | 2. La rosace              | STAGE (module 2) |
| P3 — build a rosace by chaining rotations of one motif                              | `construire` « Construire par rotations »         | 3. Le sol de l'entrée     | STAGE (module 3) |
| check-up: translation, axial and central symmetry, the image by a rotation           | the parcel run                                    | before place 1            | kit2d `createParcelRun` |

The catalogue's P1 lists the homothety among the transformations: one sample (the « gigogne » motif) is one. Three
keys. `teachingScope.exclude`: the 17 wallpaper groups, glide reflections named as such (a « symétrie glissée » is shown
only as « une symétrie puis une translation » if the founder wants it — default: not shown).

**New texts of `lesson.config.js`:**

- description: « Un stage d'observation dans un atelier de carreaux de ciment : reconnaître comment un motif se répète,
  décrire une rosace, construire celle du sol de l'entrée. »
- module 0 « Échauffement » — « Ce qu'il faut avant : la translation, les symétries, l'image par une rotation. »
- module 1 « Le mur d'échantillons » — « Un calque, une punaise, un miroir : qu'est-ce qui amène ce motif sur
  celui-là ? » — action « Je déplace le calque ».
- module 2 « La rosace » — « Je tourne la rosace punaisée : quand retombe-t-elle sur elle-même ? » — action « Je tourne ».
- module 3 « Le sol de l'entrée » — « Un motif, un centre, un angle : je tamponne la rosace. » — action « Je tamponne ».

**Definitions — lived, then stated:**

| Rule                                                                           | Lived in                                    | Stated in |
| ------------------------------------------------------------------------------ | ------------------------------------------- | --------- |
| a frieze = a motif repeated by a translation; a tiling = in two directions     | place 1, goal 1                             | window 1  |
| the move found by the tracing: slid (translation), flipped over a line (axial symmetry), half-turned on a pin (central symmetry), turned on a pin (rotation), enlarged from a point (homothety) | place 1, goals 1–2 | window 1 |
| a rosace = a motif and its images by the rotations of centre $O$ and angle $360^\circ \div n$ | place 2, goals 1–2          | window 2  |
| its axes: $n$ if the motif is symmetric, none if not (a pinwheel)              | place 2, the trap                           | window 2  |
| building: rotate the motif again and again by the same angle; it closes only if the angle divides $360^\circ$ | place 3 | window 3 |

**Words.** Before window 1: « carreau », « motif », « calque », « punaise », « frise », « échantillon ». Born in window 1:
« pavage ». Born in window 2: « rosace », « centre de la rosace ». Word guard: « rosace » not spoken before window 2
(place 1 calls the sample « le carreau fleur »).

**The no-copy table (A4)** — the lesson, then against the chapter:

| Place                     | Unknown                                       | Gesture (library verb)                                              | Object                                    |
| ------------------------- | --------------------------------------------- | ------------------------------------------------------------------- | ----------------------------------------- |
| 1. Le mur d'échantillons  | WHICH transformation                          | the tracing moved by `rigid` (slide), `fold` (flip over a drawn axis), `centre` + `turn` (pin and turn), `enlarge` (from a point); the name picked (`choiceRow`) | the sample wall, a tracing paper, pins |
| 2. La rosace              | the ANGLE (and axes) of a rosace              | `turn` the pinned tracing until it clicks back; `fold` for each axis | a big rosace panel                      |
| 3. Le sol de l'entrée     | the CHAIN that builds a rosace (centre + angle → count) | `centre` the stamp's pin, typed angle, `repeat` / `stamp` | the entrance floor, a stamp of the motif |
| `rotation` 1–3            | a position / a figure / a measure             | `turn` (a wheel), `rigid`, `link`                                   | a fun fair                                |
| `homothetie` 1–3          | an image $k>0$, $k<0$, the ratio              | `slideOn`, `point`, `rulerTool`                                     | a shadow workshop                         |
| `effet-d-une-homothetie`  | area, volume, nature                          | `assemble`, `cubes` / `level`, `labelDrop`                          | a soap workshop                           |

Two `turn`s in the chapter (rotation place 1, here place 2): the unknowns differ (a point's position vs the angle at
which a whole figure comes back on itself).

## The story — its own, logical

Zéro follows a pupil of 3e, Romy, during her « stage d'observation » (the week of 3e in a workplace) at Mme Achour's
cement-tile workshop; Malik, another pupil, visits; Léon is the apprentice; Enzo, Romy's friend, makes the mistakes
discussed. Cement tiles (« carreaux de ciment ») are made one by one: colours poured into a brass mould (« le
moule à cloisons ») then pressed — each tile 20 × 20 cm. Zéro is on foot, indoors. Places: the showroom's wall of
samples, the workshop where a big rosace panel is drawn, the entrance hall of a house where the floor is being laid
(the workshop's van takes them: the kit's ride).

- No brand, no price, no religion (rosaces are geometric: petals, stars; no religious building is named). Decor pale
  (cement grey, ochre); shapes brand blue.

## The opening question

**At the start:** the entrance floor's plan shows a rosace of 9 identical petals around a centre, only one petal drawn.
« Léon doit tourner son tampon de combien de degrés entre deux pétales ? » Answers: « 40° », « 45° » (as for 8),
« 9° ». **Proved at the end** (last round, part 3): the rosace is the petal and its images by the rotations of centre
$O$ and angle $360^\circ \div 9 = 40^\circ$; turning 9 times by 40° comes back to the start; 45° closes after 8 petals, not 9.
`hook.proved`: « 40° ».

## Rules shared by the three places

- Scene 960 × 712, console 380 px; one screen; formula line on top; card ≤ 4 lines.
- **Exact:** every motif is a polygon with computed vertices on a 20 cm tile (the scene draws tiles at 9 px/cm: 180 px);
  each transformation through `geom/transform.js` (translate, reflect, rotate, scale, `coincide`).
- **The world judges by laying the tracing:** his move is played on the tracing; it lands where HIS move sends it; the
  verdict is the coincidence (it covers the second motif or it does not). The card says what is wrong with HIS move
  (« Ton calque glissé tombe sur le motif, mais la tige est à gauche : sur le mur, elle est à droite. »), never the right
  name. Choices shuffled; numbers typed; handles ≥ 44 px.

## Place 1 — « Le mur d'échantillons » (`mur`, module 1, key `reconnaitre`)

**The unknown:** which transformation moves motif 1 onto motif 2.

**Scene and budget.** The showroom wall: four sample panels, each 2 × 3 tiles (360 × 540 px for the panel in focus,
others small), two motifs circled on each. The tracing paper (a translucent sheet) and two pins on the console.

**Objects and gestures:** the tracing — laid on motif 1 (it copies it), then moved: slid (`rigid` translate, the
vector drawn), flipped over an axis he draws between two snaps (`fold`), turned about a pin he plants (`centre` then
`turn`, 15° snaps), or stretched from a pin (`enlarge`, ratio snaps 0,5 / 2 / 3); then the name chosen (`choiceRow`:
symétrie axiale, symétrie centrale, translation, rotation, homothétie).

**Goals.**
1. **The frieze (one gesture):** a border of « flag » motifs, one per tile: he slides the tracing one tile (20 cm): it
   covers the next. The line: « translation de 20 cm ». Then the floor sample: a slide right and a slide down —
   « pavage ».
2. **The four samples:** (a) the flag and its mirror across the tiles' joint (axial symmetry); (b) the flag and its
   image by a half-turn about the tiles' common corner (central symmetry); (c) a quarter-turn about the corner (a
   rotation of $90^\circ$); (d) the « gigogne » tile: a square of 5,5 cm and the same square of 11 cm from the tile's
   centre (homothety of ratio 2). For each, he moves the tracing, then names. **His mistakes, played:** he slides the
   flag onto its mirror: the tracing lands with the pole on the wrong side; he names « rotation » for (b) after a
   half-turn — accepted, and the card adds: « Un demi-tour : on dit aussi symétrie centrale. »

**DIRE.** « Pour savoir quelle transformation, je regarde… » Right: « comment le calque doit bouger : glisser, se
retourner, tourner autour d'un point, s'agrandir. » Wrong: « la couleur des motifs », « la distance entre eux » (reasons
on the samples).

**PRÉVOIR.** A new sample dealt: by eye « quelle transformation ? », then he moves the tracing to check; a new sample.

**VARIER.** Reverse: « Voici le motif et la transformation : où est son image ? » (he places the tracing first). Trap:
two motifs that look like images but differ by a detail (a petal missing): « aucune transformation ». Enzo — family
`glisse-retourne`: names « translation » for the mirror pair.

**ÉCRIRE.** A frieze on a grid (motifs $F_1, F_2, F_3$): « $F_2$ est l'image de $F_1$ par [[la symétrie d'axe (d)|la
translation qui envoie A sur B|la rotation de centre O]] » · « $F_3$ est l'image de $F_1$ par la translation de [[40]]
cm » … (two holes, grid exact).

## Place 2 — « La rosace » (`rosace`, module 2, key `rosace`)

**The unknown:** the angle (and the axes) of a rosace.

**Scene and budget.** The big rosace panel on the workshop's table, centre $O$ at scene (480, 384), radius up to 300 px;
a tracing pinned at $O$ copies it.

**Goals.** (1) 8 petals: he turns the pinned tracing; it « clicks » (covers the panel) at $45^\circ$, $90^\circ$… and
nowhere between (the click is a coincidence test, not a snap). The line: « $8 \times 45^\circ = 360^\circ$ ». (2) He
folds the tracing along lines through $O$ (`fold`): 8 axes found. (3) Rosaces of 6 and 5 petals: $60^\circ$, $72^\circ$
(typed before turning; the world turns by HIS angle: « Ton calque tourné de $65^\circ$ ne retombe pas sur les pétales. »).

**DIRE.** « Une rosace de $n$ pétales retombe sur elle-même quand on la tourne de… » Right: « $360^\circ \div n$ et ses
multiples. » Wrong: « $n$ degrés », « $180^\circ \div n$ ».

**PRÉVOIR.** 12 petals → $30^\circ$; 18 petals → $20^\circ$.

**VARIER.** Reverse: « La rosace retombe sur elle-même tous les $18^\circ$ : combien de pétales ? » 20. **Trap — the
pinwheel:** 4 non-symmetric arms: it clicks at $90^\circ$, but no fold works: 0 axes. Enzo — family `axes`: « 4 bras,
donc 4 axes ».

**ÉCRIRE.** « Une rosace de 18 pétales identiques autour de $O$ » — « angle : [[20]]° » · « elle est l'image d'un pétale
par les rotations de centre [[O]] » · « pétales symétriques : [[18]] axes ».

## Place 3 — « Le sol de l'entrée » (`sol`, module 3, key `construire`)

**The unknown:** the chain that builds a rosace: which angle, how many stamps.

**Scene and budget.** The entrance floor from above: a square of 4 × 4 tiles at 9 px/cm (720 × 720 px, cropped to 712
— the rosace stays inside), the centre's cross; one petal drawn; Léon's stamp (the petal's shape on a handle).

**Objects and gestures:** the stamp's pin — set on the centre (`centre`); the angle — typed; « Tamponner » — stamps,
turns by the angle, stamps again (`repeat` / `stamp`, he presses once per stamp or holds to repeat).

**Goals.** (1) The floor's rosace of 16 petals: he types $22{,}5^\circ$, stamps 16 times: it closes. (2) Enzo's try at
$65^\circ$: 5 stamps reach $325^\circ$, the 6th overlaps the first (at $390^\circ$): « Ton angle ne tombe pas juste sur
un tour. » He finds an angle that closes with 9 petals ($40^\circ$, the opening). (3) The pin off the centre: the
stamps run around another point and the rosace is off the floor's cross.

**DIRE.** « Pour construire une rosace de $n$ pétales, je… » Right: « fais tourner le motif de $360^\circ \div n$ autour
du centre, $n - 1$ fois. » Wrong: « je le fais glisser » (« Un glissement fait une frise. »), « je le tourne de $n$
degrés ».

**PRÉVOIR.** An angle dealt: « Ça ferme ? Combien de pétales ? » — $45^\circ$ → 8 · $40^\circ$ → 9 · $65^\circ$ → ne ferme pas.

**VARIER.** Reverse: 20 petals → $18^\circ$. Chained rotations: two stamps of $40^\circ$ = one rotation of $80^\circ$
(the world shows the third petal is the image of the first by $80^\circ$). Enzo — family `centre-rosace`.

**ÉCRIRE.** « Pour tracer une rosace de 9 pétales » — « je tourne le pétale de [[40]]° autour du centre » · « je le fais
[[8]] fois » · « une rotation de 80° envoie le pétale 1 sur le pétale [[3]] ».

## The windows and their benches

| Key           | Formula                                                    | Trap                                         |
| ------------- | ---------------------------------------------------------- | -------------------------------------------- |
| `reconnaitre` | glisser · retourner · tourner · agrandir                   | a slide taken for a flip (look at the motif's orientation) |
| `rosace`      | $\alpha = 360^\circ \div n$ · $n$ axes si le motif est symétrique | a pinwheel has no axis              |
| `construire`  | $n \times \alpha = 360^\circ$                              | an angle that does not divide 360            |

- **Bench 1 « Le calque »:** a motif on a grid, five buttons (glisser, retourner, demi-tour, tourner, agrandir), the
  tracing moved live; cases: each sample. Quest: « Fais une frise avec une symétrie. »
- **Bench 2 « La rosace »:** $n$ (3 to 24) and a motif (symmetric or not); turn the tracing; folds. Quest: « Une rosace
  sans axe. »
- **Bench 3 « Le tampon »:** centre, angle typed, « tamponner »; counts stamps until closure. Quest: « Le plus petit
  angle entier qui ferme avec plus de 30 pétales » ($10^\circ$ → 36; any divisor accepted).

**Mistake families:** `glisse-retourne` (repair: the tracing slid, the pole on the wrong side), `axes` (repair: fold the
pinwheel), `angle-n` (types $n$ for the angle — repair: stamped), `centre-rosace` (repair: the pin moved to the cross).

## The check-up — knowledge only, easy first

1. « Une translation fait… » glisser sans tourner. 2. « Le symétrique d'un point par rapport à $O$… » $O$ est le milieu.
3. « Par une symétrie axiale, une figure est… » retournée. 4. « Rotation de $90^\circ$ : l'image d'un segment de 3 cm ? »
3 cm (topic `rotation`, the chapter's first lesson: a link once built).

## The last round

1. **Parcel run:** « 12 pétales : angle ? » $30^\circ$ · « Une frise est faite par… » une translation · « $72^\circ$ :
   combien de pétales ? » 5 · « Un moulin à 4 bras non symétriques : combien d'axes ? » 0 · « $50^\circ$ ferme-t-il ? »
   non.
2. **Sort** « rosace » / « pas une rosace »: 6 equal petals at $60^\circ$ · 6 petals, one bigger · a frieze · 8 arms
   at $45^\circ$.
3. **The opening as a brevet copy:** « La rosace du sol a 9 pétales identiques autour de $O$. 1) Par quelle
   transformation passe-t-on d'un pétale au suivant ? 2) Son angle ? 3) Quelle rotation envoie le pétale 1 sur le 3 ? »
   — « [[la rotation de centre O|la translation|la symétrie d'axe]] » · « [[40]]° » · « [[80]]° ».

**End card:** his opening answer beside « 40° ».

## The numbers — all recomputed

Tile 20 cm. Frieze: translation 20 cm (checked by coincidence). Gigogne 5,5 → 11 cm, area ×4 (homothety from the tile's
centre; not a translation). Half-turn about the tiles' corner (10 ; 10) = central symmetry. Rosaces of 8 / 6 / 5 / 12
petals come back at 45 / 60 / 72 / 30 and not at 30 / 45 / 60; 8 symmetric petals: 8 axes; the 4-arm pinwheel: 0 axes,
back at 90. Stamps: 40 → 9, 45 → 8, 22,5 → 16; 65: 5 stamps reach 325, the 6th at 390. 20 petals ↔ 18°. Two 40° =
80°. Opening 9 → 40 (45 does not close for 9). Copy 18 petals → 20°.

**Collisions (D12).** No bank, class test or unit story exists: `lesson-bank-numbers.mjs --check` cannot run. Scope as
the chapter's other pages (two declared banks of the unit, 20 class tests, five geometry stories): 7 groups, **0
collide** (wide, information: 6 of 7 meet a line somewhere — the small numbers of the tree). **$n \leftrightarrow
360 \div n$ is the lesson's own fact, not a pair** (8 ; 45, 12 ; 30, 6 ; 60 met class tests and are left out like
$k^2$). MOVED: Enzo's 50° (7 stamps → 350, a headline), 55° (330), the gigogne 6,5 → 13 (it was `rotation`'s), a
frieze of 9 tiles (180 cm), the copy's 15 petals → 24°. Chapter: no group shared (`rh-chapter.mjs`).

## The voice

Puck; feedback, never options; ≤ 150 characters. `spokenMath.js`: « $360^\circ \div n$ » « 360 degrés divisés par
n ». Sounds (CC0, `public/sounds/tile-workshop/SOURCES.md`): tracing paper, a pin pushed, a stamp, a tile laid on
mortar, the press.

## The walk — `apps/web/e2e/tile-workshop.mjs`

`TW_FROM`, `TW_NOVOICE`; real mouse; a wrong try first per place (the slide for a mirror; $65^\circ$ on the tracing;
Enzo's 65° stamps), HIS result on screen; copies; `noCover`; three benches; map; `E2E_RESUME=1` in place 3 (half
stamped); last round. Longest typed answer « 22,5 » (four keys).

## The files

- Lesson `apps/web/src/lessons/college/3e/espace_geometrie/rotations-et-homotheties/frises-pavages-rosaces/`
  (`lesson:new`, blueprint, `lesson:build`, bank `content/practice/3e/frises-pavages-rosaces/` and its oracle
  `scripts/practice-oracle/frises-pavages-rosaces.mjs`, `world/story.js` + test, `voice.js`, `journey.js`, `deck.js` +
  test, `lesson.pack.js` on `tile-workshop`).
- World `apps/web/src/lessons/common/gameworld/tileWorkshop/` (`world2d:new`): `TileWorkshop.jsx`, `engine.js`,
  `art.js` (tiles, motifs, the rosace panel, the floor), `field.js` (motifs, transforms, coincidence, axes),
  `labs.js`, `tileWorkshop.css`, test, `places/mur.js`, `places/rosace.js`, `places/sol.js`, prefix `tw`; gestures
  `rigid`, `fold` (v2 in the library: to build), `centre`, `turn`, `enlarge`, `choiceRow`, `repeat`, `stamp`, `tile`.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`.

## The risks

1. **`fold` is a v2 gesture** of the library (GESTURE_LIBRARY_DESIGN.md §6): it must be built first, or place 1's flip
   and place 2's axes use `rigid`'s flip ⤒ about a drawn line.
2. **The homothety in P1** (the gigogne sample) is the only place it appears in this lesson; it relies on `homothetie`.
3. **Rosaces must be exact:** the click is a coincidence test; a snap at multiples of $360 \div n$ would give the
   answer away. Default: free turning with a ±1,5° tolerance for the click.
4. **Stage d'observation:** real for 3e pupils in France; Mme Achour's workshop is invented, no brand.
