# 2D design — `demontrer-en-geometrie` on its own world « Le jour du déménagement » (`moving-day`)

**Status:** designed on 2026-12-12 by a design agent, from scratch (no folder, no bank, no class test exists for this
lesson). Not validated by the founder. Every number below was recomputed by a script the same day
(`/tmp/claude-1000/s/455746684049/scratchpad/design-new/demontrer-en-geometrie-check.mjs`, a scratch file, with its own
oracle: exact sums, the rotations scanned degree by degree, the slopes' heights; it ends on « every line ok »). The
same script checks 89 groups of numbers that sit together on this page against EVERY 3e bank (`content/practice/3e/*`,
read with `kit/authoring/test/bank.js › collisions`), every class test (`content/class-tests/3e/*`), every
`world/story.js` of the tree and every `docs/reports/DESIGN_2D_*.md` (the chapter's `DESIGN_2D_ROTATION.md`
included): none collides (« Collisions » below lists what was moved). `world/story.test.js` must recompute them again.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Models read in code:**
`gameworld/giantGame/` (`triangles-semblables`) and `gameworld/fireCadets/` (`grandeurs-composees`), both built from a
design page like this one; their pages `DESIGN_2D_TRIANGLES_SEMBLABLES.md` and `DESIGN_2D_GRANDEURS_COMPOSEES.md` are
followed section by section. **Gestures:** named from the kit2d gesture library (`kit2d/gestures/`,
`docs/reports/GESTURE_LIBRARY_DESIGN.md` §6) — today only its `core/`, `geom/` and `tracks/` exist; the verbs named here
(`turn`, `tap`, `carry`, `slots`, `slide`, `slideOn`, `ask`, `commit`, `orderRow`) are the catalogue's, being wired.

**What it stands on.** The lesson is the LAST of unit 11 « Rotations et homothéties »: `rotation` and `homothetie`
(both `coming_soon`, the first designed today as `fun-fair`, see `DESIGN_2D_ROTATION.md`), `triangles-semblables` and
`thales-configuration-papillon` (v2 ✅). It may only USE what those teach (a rotation keeps lengths, angles and areas;
a homothety of ratio $k$ multiplies lengths by $k$; Thalès; two equal angles → similar) and the 4e–6e facts
(Pythagoras, two perpendiculars to one line are parallel, the angle sum). It teaches none of them again: its own matter
is the REASONING — which property, written how, chained how.

## The brief — each skill and where it is taught

| Learning point                                                                     | Key (new id)                               | Place                           |
| ---------------------------------------------------------------------------------- | ------------------------------------------ | ------------------------------- |
| P1 — spot the useful data of a figure, choose the property that leads to the conclusion | `K.donnees` `donnees-et-propriete`    | 1. Le magasin de bricolage      |
| P2 — write a proof as steps « on sait que … ; or … ; donc … », a step's conclusion feeding the next | `K.rediger` `on-sait-que-or-donc` | 2. La rampe du camion |
| P3 — find a length by combining several properties (transformation + configuration) | `K.remonter` `remonter-la-question`       | 3. La chambre sous le toit      |

Three places, three keys (`world/journey.js › KEYS = ['donnees-et-propriete', 'on-sait-que-or-donc',
'remonter-la-question']`, `MODULE_KEYS = { 1: [K.donnees], 2: [K.donnees, K.rediger], 3: [K.donnees, K.rediger,
K.remonter] }`). P3 gets a key and a window of its own — « chercher en partant de la question » is a method with a name,
not only a problem (OPEN for the founder: risk 1). The modules of `lesson.config.js` (generated from
`lesson.blueprint.mjs`'s `flat` part): 00 échauffement, 01–03 the places, then the kit's usual ones.

**New texts of `lesson.config.js`:**

- description: « Le jour du déménagement de Margaux : choisir la bonne propriété au magasin de bricolage, écrire pour
  Lucien la fiche qui prouve la hauteur d'une cale, puis, sous le toit, enchaîner une rotation et Thalès avant de
  percer le plancher. »
- module 0 « Échauffement » — « Ce qu'il faut avant la leçon : la rotation, l'homothétie, Thalès, Pythagore, les
  droites perpendiculaires à une même droite. »
- module 1 « Le magasin de bricolage » — « Sur chaque meuble, des mesures ; certaines servent, d'autres non. Quelle
  carte de propriété prouve ce que Margaux veut savoir ? » — action « J'allume les mesures ».
- module 2 « La rampe du camion » — « Lucien ne scie pas sa cale sans une fiche : on sait que, or, donc — et la
  conclusion d'une ligne sert à la suivante. » — action « Je remplis la fiche ».
- module 3 « La chambre sous le toit » — « La trappe touchera-t-elle la pente ? Partir de la question, remonter
  jusqu'aux mesures, puis écrire dans l'ordre. » — action « Je remonte la question ».
- the header comment names the world; `teachingScope.exclude`: constructing images (rotation, homothétie), areas and
  volumes by $k^2$, $k^3$ (`effet-d-une-homothetie`), the cases of congruent triangles (4e, not built), trigonometry.

**What the lesson must make him LIVE, then state** (A7 — nothing stated before its place):

| Definition / word / rule                                                      | Lived in                                              | Stated in |
| ----------------------------------------------------------------------------- | ----------------------------------------------------- | --------- |
| a « donnée » is a measure or a mark GIVEN on the figure; « utile » if a property uses it | place 1, goals 1–2 (labels lit, unused ones fade)  | window 1  |
| a property has « hypothèses » and a « conclusion »; it works only when EVERY hypothesis is a datum | place 1, the cards' sockets (a card that stalls) | window 1 |
| what LOOKS true on a drawing is not a datum                                   | place 1, VARIER trap (the shoe cabinet and the level) | window 1  |
| a property used « à l'envers » (its conclusion taken as a datum)              | place 1, Rémi's mistake                               | window 1  |
| « démonstration », « étape », the form « On sait que … ; Or … ; Donc … »      | place 2, goal 1 (Lucien's fiche, three slots)         | window 2  |
| after « Or », a property true for every figure; after « On sait que », data of THIS figure | place 2, the strips that glide back            | window 2  |
| a step's conclusion becomes the next step's datum (« enchaîner »)              | place 2, goal 2 (the strip dragged down)              | window 2  |
| true sentences are not a proof: each « Or » must link its data to its « Donc » | place 2, VARIER trap                                 | window 2  |
| « remonter » from the question to the data, then write the steps downward      | place 3, goals 1–2 (the « ? » that splits)            | window 3  |
| a configuration's hypotheses (here: the alignment of Thalès) are checked, not assumed | place 3, VARIER trap (the broken roof)           | window 3  |

**Words.** Before window 1: « mesure », « étiquette », « carte », « marque », « ce que Margaux veut savoir », « ce
qu'il faut à la carte », « servir ». The property names (rotation, homothétie, Thalès, parallèles, perpendiculaires,
semblables) are the earlier lessons' words, allowed everywhere. Born in window 1: « donnée », « donnée utile »,
« hypothèse », « conclusion ». Born in window 2: « démonstration », « étape », « enchaîner ». Born in window 3:
« remonter la question ». The three words « On sait que », « Or », « Donc » are written on Lucien's clipboard in
place 2 (lived), and named as a form in window 2. `story.test.js`'s word guard: « donnée », « hypothèse »,
« conclusion » never in a spoken sentence of place 1 before window 1; « démonstration », « étape » never before
window 2; « remonter » never before window 3. Copy 1 is written before window 1: it says none of window 1's words.

**The no-copy table (A4)** — the lesson, then against the chapter (the rows of `DESIGN_2D_ROTATION.md`'s own table):

| Place                         | Unknown                                        | Gesture (library verb)                                                     | Object                                       |
| ----------------------------- | ---------------------------------------------- | -------------------------------------------------------------------------- | -------------------------------------------- |
| 1. Le magasin de bricolage    | the PROPERTY (and which data feed it)          | `tap` the measures ON the furniture to light them; `carry` a property card onto the arrow; `commit` « Essayer » — the card's sockets fill from his lit labels and the card plays itself on the furniture | the displayed furniture, its labels, Margaux's binder of cards |
| 2. La rampe du camion         | the ROLE and ORDER of the sentences (the structure) | `slots` with roles (datum / property / conclusion) on Lucien's clipboard; a `carry` with `copy` of a « Donc » down into the next « On sait que »; `slide` the block along the pavement; `ask` its height | the ramp, the block, the clipboard and its strips |
| 3. La chambre sous le toit    | the LENGTH, through a chain of properties      | `tap` the « ? » apart into the lengths it needs; `turn` the hatch about its hinge (length kept); `slideOn` the telescopic pole from $M$ to $H$ along the floor, its top on the slope (a homothety of centre $A$); `ask` | the attic's section, the hatch, the pole, the knee wall and the folding desk |
| `rotation` 1–3                | the position of an image; the image figure; a measure of an image | `turn` the wheel by its rim; `rigid` a template; `link` measure tags | a big wheel, a crane, a light arch          |
| `homothetie` 1–3              | the image by an enlargement / the ratio        | `slideOn` a ray from the lamp, `point`, `rulerTool`                        | a light table, a darkroom, a shadow show     |
| `effet-d-une-homothetie` 1–3  | an area ×k², a volume ×k³, the nature of an image | `assemble`, `cubes` / `level`, `labelDrop`                              | labels, soap moulds, a shop sign            |
| `frises-pavages-rosaces` 1–3  | which transformation, a rosace's angle, the chain that builds one | `fold` / `centre` + `turn` / `rigid.translate`, `repeat`     | tiles, a rosace panel, a floor               |

No two rows share (unknown, gesture). The chapter's other `turn`s (rotation place 1, rosaces place 2) turn a wheel or a
tracing to FIND a position or an angle; here a turn only CARRIES a length the student already has (the desk's plateau,
the hatch), and the unknown is elsewhere (the property, the chain). No lamp, no light and no shadow in this lesson: they
are `homothetie`'s (« Ombres et lumière »); its homothety is the attic's slope seen from the eaves corner $A$. The
chapter's other lessons must not use: a folding desk, wall shelves with brackets, a loading ramp and its block, a floor
hatch under a slope, a wardrobe stood up, a property card with sockets, a proof clipboard.

## The story — its own, logical

Saturday: Margaux (14) moves with her mother Élise from a flat on the third floor to an old town house; her new room
is under the roof. Her cousin Lucien (19) drives the rented van (white, no name on it). The day is three places across
town, in the order of a real move: in the morning the DIY store (furniture for the new room), then the street below
the old flat (loading the van), then the attic room of the new house (before the carpenter comes on Monday). Every
place has the same rule, said by Élise at the start: **« Aujourd'hui, on ne porte rien et on ne coupe rien au
hasard : on prouve d'abord. »** — because a wardrobe of 80 kg is carried once, a block of wood is sawn once, a floor is
drilled once.

- **Zéro** helps. Between two places he follows the van on the kit's ride (A20: the city, the cargo bike, pure play);
  he gets off at each door and walks in. In every place he is on foot, at his standing size: in the store's aisle in
  front of the display (bottom left), on the pavement at the ramp's foot (bottom left), on the attic's floor near the
  flat part of the ceiling (bottom right, under the 2,20 m ceiling — never under the slope, where he could not stand).
- **People:** Margaux, Élise, Lucien, Anaïs (the store's saleswoman), Rémi (Margaux's classmate who came to help — the
  one whose mistakes are discussed). None of these names is in a story, a bank, a class test or a design page of the
  tree (grep, 2026-12-12; Sofiane, first chosen for the cousin, is in `DESIGN_2D_ROTATION.md` and was changed).
- **Words before the first window:** see « Words ». Each object is drawn and named before a sentence uses it (« le
  plateau », « la charnière », « l'équerre », « la cale », « la rampe », « la trappe », « la perche »).
- No money, no brand, no price tag on screen; the store's labels give measures only. Decor pale (cream walls, pale
  wood, a pale blue sky over the street), shapes and handles brand blue; the labels he lights are the only saturated
  marks.

**Used elsewhere, so not here:** deliveries, food truck, rocket club, snow week, orchard, panoramic tower, party road,
posters, BD festival, cake frame, judo, talent show, science stand, schoolbags, honey harvest, nest boxes, mural,
automata museum, pyramids, treetop park, swimming pool, school fair, shared garden, ludothèque, orienteering race, fire
cadets, agility club, aquarium, chocolate workshop, games Saturday, paper mill, préau site, the reuse workshop (« La
recyclerie » — so the furniture is bought new at a DIY store, not second-hand), sailing base, school chime, school
fablab, water jets, water service, skate park, island day; in this chapter the fun fair (`rotation`), « Ombres et
lumière », « La savonnerie », « Les carreaux de ciment ». A move appears in no story or bank of the tree (grep
« déménag »: only a code comment). **The banks** of the neighbouring chapter speak of a trestle, a wall shelf, a lifting
table (papillon) and a stepladder (similar triangles): no trestle, no stepladder here, and the wall shelves of place 1
carry no Thalès.

## The opening question

**Asked at the start, by instinct** (in the attic room, the evening before; the picture is the hook card's svg,
`hookBox` « 0 0 440 220 », 0,8 px/cm): Margaux's new wardrobe, bought in a kit, was assembled LYING on its back on the
floor (216 cm long, 63 cm deep: 173 × 50 px); the flat ceiling is drawn 176 px above the floor, written « 220 cm ».
« L'armoire de Margaux a été montée couchée : 216 cm de haut, 63 cm de profondeur. Le plafond est à 220 cm. Pourra-t-on
la redresser ? » Answers (shuffled): « Oui : 216 cm, c'est moins que 220 cm. », « Non : en se redressant, elle touchera
le plafond. », « Oui, si on la redresse lentement. » Nothing is judged.

**Proved at the end** as a brevet copy (the last round, part 3): the wardrobe turns about its bottom corner $P$, a
rotation keeps $PC$ (the diagonal); Pythagoras gives $PC = 225$ cm; while it turns, $[PC]$ passes the vertical (at
$73{,}7^\circ$ of its quarter turn), so its corner $C$ rises to 225 cm $> 220$ cm: it scrapes the ceiling (from
$61{,}6^\circ$ on). `hook.proved`: « $PC = 225$ cm $> 220$ cm ». (The real way out, said by Élise on the end card: build
it standing.)

## Rules shared by the three places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale, shapes and handles brand blue.
  The formula line is at the top, centred, KaTeX, cut into one `$…$` per « = » so it wraps in Zéro's card (≈ 218 px). A
  card is four lines at most.
- **Every figure is exact**, one plane per scene, its scale written by a ruler: place 1 the furniture at 5 or 6 px/cm,
  place 2 the ramp at 3 px/cm, place 3 the attic's section at 2 px/cm. Nothing in the places is « sans respecter
  l'échelle »; only the brevet copies say it.
- **The drawing never decides.** Where a conclusion could be read off the picture, the numbers are chosen so that it
  cannot: in place 3 the hatch (77 cm) and the room above its hinge (76 cm) differ by 2 px. Margaux says it once:
  « À 1 cm près, le dessin ne tranche pas. » No loupe is offered on that scene.
- **A property is a card with sockets** (place 1, and again in places 2–3 when a step asks « quelle carte ? »): its
  sentence on top, its sockets below as small icons in words — « un centre ⊙ », « un angle ↻ », « une longueur »,
  « un angle droit ⊾ », « deux droites parallèles ∥ », « des points alignés », « un rapport $k$ », « deux angles
  égaux ». Margaux's binder holds six: rotation (« Une rotation conserve les longueurs et les angles. »), homothétie
  (« Une homothétie de rapport $k$ multiplie les longueurs par $k$. »), perpendiculaires (« Deux droites
  perpendiculaires à une même droite sont parallèles. »), Thalès, semblables (« Deux triangles qui ont deux angles égaux
  sont semblables. »), somme des angles (« La somme des angles d'un triangle vaut $180^\circ$. »). The cards are dealt
  anew (shuffled) at each display. Their wording must match the windows of `rotation` and `homothetie` once those exist.
- **The world plays HIS card on HIS data.** « Essayer » fills each socket with one of the labels he lit, of the
  socket's kind; a socket left empty stops the card there (it shakes, its socket blinks): « Pour cette carte, il faut un
  centre : aucune mesure allumée n'en donne un. » A full card plays itself on the furniture (it turns, it slides, it
  enlarges) and writes ITS conclusion; when that is not what Margaux asked, the card says what it proved, never which
  card would do: « Ta carte prouve $(EF) \parallel (GH)$ ; Margaux veut une longueur. » A lit label no socket took fades:
  « 13 kg n'a pas servi. » (family `inutile`, never a failure).
- A number is typed (a caret and « ⌨ tape le nombre »); a drag snaps (the plateau and the hatch to whole degrees, a strip
  to its slot, the pole to the floor's marks); every handle ≥ 44 px; a click path for each drag (pick then target). A
  wrong answer keeps his value, says what is wrong with HIS choice, never the right one, never « faux ». A prediction is
  run, then a new case is dealt. Choices are shuffled at display.
- **No line of a copy prints the answer of another hole**; a test checks it for the four copies. A beat's final answer
  stays ≥ 2,5 s on screen when the voice is off.
- One unknown per place: the PROPERTY (place 1), the STRUCTURE (place 2), the LENGTH through a chain (place 3).

## Place 1 — « Le magasin de bricolage » (`magasin`, module 1, key `K.donnees`)

**The unknown:** the property — which card, fed by which of the many measures, proves what Margaux wants to know.

**Arrival:** the ride's arrival sign at the DIY store on the ring road; Zéro walks in, down the aisle « Rangement et
chambre »; he stands on the floor in front of the display, bottom left.

**The scene and its budget.** The formula line, y 0–56. One display fills the scene at a time, seen from the front or
from the side as the question needs, at 5 px/cm (goal 1) or 6 px/cm (goal 2), its ruler drawn. Each measure of the
product sheet is a LABEL standing ON the thing it measures (a chip ≥ 44 px, white, thin blue border); a few sheet
facts that are not lengths (a weight, a thickness) hang on the sheet's tag beside it. Margaux's question card hangs from
the display, joined to it by an arrow with an empty slot in its middle: the slot where a card goes. The console holds
the question, the cards (each 340 × 64 px, its sentence in KaTeX, its sockets as words) and « Essayer ▸ ».

**Objects and gestures (A6):** a label — tapped, it lights (brand blue fill), tapped again it goes out (`tap`, mode
`many`); a card — dragged from the console onto the arrow's slot (`carry`; tap card then slot), a new card replaces
it; « Essayer ▸ » (`commit`) — the sockets fill, the card plays; the furniture's own moving part — dragged, it moves as
the real thing does (the desk's plateau `turn`s about its hinge, snapping 0° … 90°; a shelf slides off its bracket and
back): it shows the situation, it never answers the question.

**VIVRE, goal 1 — « Le bureau rabattable » (the first mission: one clear gesture).** Played first: Anaïs folds the
wall desk down and up again on its display wall (side view, the wall on the left, 5 px/cm). One handle on screen: the
plateau's grip (a dotted arc shows the drag, once). He lowers it: it turns about the hinge $H$; its label « 47 cm »
rides on it; the arc of its tip stays drawn, dashed.

- Margaux: « Dans ma chambre, l'armoire sera à 63 cm du mur. Ouvert, le plateau la touchera-t-il ? » The labels on the
  display: $H$ (« charnière », a centre), « ↻ $90^\circ$ » (the quarter turn, on the arc), « 47 cm » (the plateau), « 74
  cm » (the hinge's height above the floor), and on the tag « 83 cm » (the width) and « 13 kg ». The question card:
  « Ouvert, le plateau avance de ☐ cm : touchera-t-il l'armoire ? »
- He lights labels, drops a card, « Essayer ». The rotation card with $H$, $90^\circ$, 47: the plateau turns (closed →
  open) by itself, the 47 cm label travels and lies flat; the line writes $HB' = HB = 47$ cm $< 63$ cm; stamp
  « Prouvé ». The labels he lit beyond these fade with « n'a pas servi ».
- His other tries, played: the rotation card with 74 lit instead of 47 — the card turns the hinge's height segment
  about $H$, which lies flat on the floor's side: « Ta carte a fait tourner les 74 cm sous la charnière : ce n'est pas
  le plateau. »; the homothétie card — it stops at « un rapport $k$ »: « Il faut un rapport : aucune mesure allumée n'en
  donne un. »; the perpendiculaires card — its first socket « un angle droit » finds none.
- 2 taps + 1 card + « Essayer » (the drag of the plateau is free play).

**VIVRE, goal 2 — « L'étagère murale ».** Margaux: « Les deux tablettes seront-elles parallèles ? Je veux y poser mes
livres debout. » The display, front view at 6 px/cm: a vertical rail (« le montant ») screwed to the wall, two
tablets of 58 cm (348 px) on brackets, 29 cm apart (174 px). Labels: « ⊾ » at each bracket (the tablet and the rail at
a right angle, « équerre »), « 58 cm », « 29 cm », on the tag « épaisseur 2,2 cm ». Many labels, two useful.

- The perpendiculaires card with the two ⊾ lit: the card plays — both tablets slide along the rail, keeping their
  square, and two ∥ arrows light on them; the line writes $(T_1) \perp (M)$ et $(T_2) \perp (M)$ … $(T_1) \parallel
  (T_2)$; stamp. With one ⊾ lit: « Il faut deux angles droits sur la même droite : tu en as allumé un. »
- The Thalès card: its socket « deux droites parallèles » — no label says it: « Ta carte demande deux droites
  parallèles : c'est justement ce que Margaux veut savoir. » (family `circulaire`, see VARIER).
- Anaïs, after the two stamps, in two cards (each ≤ 4 lines): « Une carte ne marche que si chacune de ses cases a sa
  mesure. » then « Sur chaque meuble, il y avait des mesures qui ne servaient à rien. » (no word of window 1).

**DIRE**

1. « Avant de choisir une carte, on regarde d'abord… » Right: « ce que Margaux veut savoir, puis les mesures qui
   servent. » Wrong: « toutes les mesures de l'étiquette » (« Le bureau avait cinq mesures ; trois suffisaient. »), « le
   dessin, pour voir ce qui a l'air vrai » (« Les tablettes avaient l'air parallèles avant les équerres : seules les
   équerres l'ont prouvé. »).
2. « Une carte marche quand… » Right: « chacune de ses cases trouve sa mesure sur le meuble. » Wrong: « elle parle de la
   même chose que la question » (« La carte homothétie parlait de longueurs, comme Margaux : il lui manquait un
   rapport. »), « on a allumé beaucoup de mesures » (« Trois mesures allumées sur le bureau n'ont pas servi. »).

**PRÉVOIR.** A display is dealt. First by eye: « Quelle carte va marcher ? » (he taps one in the console; kept, judged
later). Then he lights the labels and « Essayer » plays HIS card; if it stalls or proves something else, the world then
plays its own card on its own labels (A8, a prediction), and asks « Pourquoi ? » (reasons dealt anew); a new display is
dealt. Cases, one after the other:
the corner shelves (two triangular shelves, angles labelled $37^\circ$ & $73^\circ$ on the big one, $37^\circ$ &
$70^\circ$ on the small one; « Ont-elles la même forme ? » — semblables, after the third angles 70° and 73°) · the TV
wall bracket (its arm of 43 cm turned by $75^\circ$ about the wall pivot $O$; « Tourné, l'écran reste-t-il à 43 cm du
pivot ? » — rotation) · the nesting tables pushed into the display's corner $O$ (top view; the label « la petite est
une réduction de la grande, de rapport 0,85, depuis le coin $O$ », the big top 62 cm; « Quelle longueur pour la
petite ? » — homothétie, 52,7 cm written by the card) · the ladder shelf (a trapezoid, top 57 cm, bottom 72 cm, 172 cm
high, its two back straps crossing at $O$, the tablets ∥; « Que dit le croisement des sangles ? » — Thalès:
$\dfrac{OA}{OC} = \dfrac{57}{72}$, $O$ 76 cm under the top).

**VARIER**

- **The reverse — the measure to take.** A bathroom shelf unit with ONE ⊾ labelled, and the card perpendiculaires
  already on the arrow: « Pour que cette carte marche, où faut-il poser l'équerre ? » He taps a corner of the furniture
  (`tap`, one): the world lays the square there and writes what it reads. The bracket of the other tablet on the same
  rail: the second ⊾, the card plays. A corner between the rail and the floor: « Cet angle droit n'est pas sur la même
  droite que l'autre. » A corner of a tablet's front: « Là, l'équerre mesure le bout de la tablette, pas son appui. »
- **The trap — « ça se voit ».** The shoe cabinet beside the shelves: two tablets that LOOK parallel, no ⊾ label (one
  is $1{,}5^\circ$ off: 1,5 cm over 58 cm, 9 px). Rémi: « Parallèles, ça se voit. » He answers « C'est prouvé » /
  « Ce n'est pas prouvé ». Then Anaïs lays a spirit level on each tablet: one bubble sits off centre. « Sur un dessin,
  ce qui a l'air vrai n'est pas une mesure donnée. » (family `apparence`)
- **Rémi's mistake — family `circulaire`.** On the wall shelves Rémi took the card « Si deux droites sont parallèles,
  toute perpendiculaire à l'une est perpendiculaire à l'autre » and lit the two ⊾: « Les tablettes sont parallèles. »
  « Qu'a fait Rémi ? » Right: « Sa carte a besoin de ce que Margaux veut prouver. » Wrong: « Il a allumé les mauvaises
  mesures. » (« Les deux angles droits sont bien les mesures utiles. »), « Rien : les tablettes sont parallèles. »
  (« Sa carte commence par "si deux droites sont parallèles" : c'est la question. ») He then drags the right card
  himself. (This card exists only in this beat: it is the converse of a 6e property, never in the binder.)

**ÉCRIRE — the copy.** « Margaux fixe deux tablettes $[AB]$ et $[CD]$ sur un montant vertical $[BD]$ (figure sans
respecter l'échelle) : $\widehat{ABD} = 90^\circ$, $\widehat{CDB} = 90^\circ$, $AB = 58$ cm, $BD = 29$ cm. 1) Quelles
mesures servent à prouver que les tablettes sont parallèles ? 2) Quelle propriété ? 3) Conclus. »

- « Les mesures qui servent : [[2]] angles droits ; la longueur $AB$ [[ne sert pas|sert]]. »
- « La propriété : [[deux droites perpendiculaires à une même droite sont parallèles|une rotation conserve les
  longueurs|le théorème de Thalès]]. »
- « Donc les tablettes $(AB)$ et $(CD)$ sont [[parallèles|perpendiculaires]]. »

No line prints another's answer; no word of window 1 (« donnée », « hypothèse », « conclusion ») is used: window 1 opens
right after.

## Place 2 — « La rampe du camion » (`rampe`, module 2, key `K.rediger`)

**The unknown:** the structure — what goes after « On sait que », after « Or », after « Donc », and which line comes
first because the next one needs it.

**Arrival:** the ride's arrival sign in the old flat's street; Zéro gets off; he stands on the pavement at the ramp's
foot, bottom left.

**The scene and its budget.** The street seen from the side: the façade pale at the top, the van's back on the right,
its floor at $TF = 74$ cm, a plank (the ramp) from the van's floor edge $T$ down to $R$ on the pavement, $RF = 185$ cm,
at 3 px/cm (555 × 222 px, bottom right, ruler « 50 cm »). A chalk cross on the pavement at $D$, $RD = 135$ cm (405 px
from $R$). Labels on the things: « 74 cm » on the van's back, « 185 cm » on Lucien's tape along the pavement,
« 135 cm » at the chalk cross, the ⊾ of the van's back on the pavement. Top left (x 0–420, y 60–420): Lucien's
clipboard « Fiche de chargement », three rows, each three slots « On sait que · Or · Donc »; under it the tray of
strips (≤ 380 px each, KaTeX). The console: the beat's sentence, the typed field when one is asked, « Scier ▸ ».

**Objects and gestures (A6):** the block (« la cale », a wooden post) — dragged along the pavement (`slide`, snapping
to the chalk cross and to the tape's 5 cm marks); Lucien's square — laid by itself when the block stands, a ⊾ appears;
a strip — dragged into a slot (`slots` with roles; tap strip then slot); a filled « Donc » — dragged down onto the next
row's « On sait que » (`carry` with `copy`: it stays in its row too); the typed height (`ask`); « Scier ▸ » (`commit`) —
the saw cuts the post at HIS height and Lucien slides it under the ramp.

**VIVRE, goal 1 — « La cale » (one clear gesture first).** Played first: Lucien pushes the hand truck with the box of
books up the ramp; in the middle the plank sags (a soft creak), he backs down: « Il faut une cale, là, sur la croix. »
One handle: the block lying on the pavement (a dotted arrow, once). He drags it onto the cross: it stands, Lucien's
square clicks at its foot (⊾).

- Lucien: « Je scie quand j'ai une fiche. D'abord : pourquoi la cale sera-t-elle parallèle à l'arrière du camion ? »
  Strips dealt (shuffled): « $(CD) \perp (RF)$ et $(TF) \perp (RF)$ », « deux droites perpendiculaires à une même
  droite sont parallèles », « $(CD) \parallel (TF)$ », and two that belong nowhere in this row: « $RF = 185$ cm », « une
  rotation conserve les longueurs ».
- A strip dropped in a slot that is not its role glides back with what is wrong with IT: the property in « On sait
  que » — « Cette phrase est vraie pour toutes les droites du monde : ce n'est pas une mesure de ce camion. »; the
  conclusion in « On sait que » — « Lucien ne le sait pas encore : c'est ce que la fiche doit lui prouver. »; a datum in
  « Or » — « $(TF) \perp (RF)$ n'est vrai que pour ce camion : après "Or", Lucien attend une règle. »
- Row 1 full and right: the world plays it — the block and the van's back light, two ∥ arrows; Lucien: « D'accord pour
  le parallèle. »

**VIVRE, goal 2 — « La hauteur de la cale ».** Lucien: « Maintenant, combien je scie ? »

- Row 2. He drags row 1's « Donc » strip down into row 2's « On sait que » (the chain: the strip copies, a link is drawn
  between the two rows), and adds « $R, D, F$ alignés ; $R, C, T$ alignés ». « Or »: « le théorème de Thalès » among
  « la réciproque du théorème de Thalès » and « une homothétie multiplie les longueurs par $k$ » (the homothety strip,
  dropped, runs: « Ta carte demande un centre et un rapport : la fiche ne les donne pas. »). « Donc »:
  « $\dfrac{RD}{RF} = \dfrac{RC}{RT} = \dfrac{CD}{TF}$ ».
- Row 2 without the parallel (only the alignment strip in « On sait que », Thalès in « Or »): the world reads row 2 and
  stops at « Or »: « Thalès a besoin de deux droites parallèles : ta ligne "On sait que" ne les donne pas. » (family
  `saut`; the repair: row 1 blinks, and its « Donc » waits to be dragged down).
- Row 3, typed: « $\dfrac{135}{185} = \dfrac{CD}{74}$, donc $CD =$ ☐ cm ». « Scier ▸ »: the saw cuts the post at HIS
  height; Lucien slides it under the ramp. 54: it fits flush, the plank straightens, the hand truck goes up: the line
  writes $CD = 74 \times 135 \div 185 = 54$. His 52: « Ta cale de 52 cm laisse 2 cm sous la rampe. » (the plank still
  sags, his post stays drawn, dashed in his colour); his 57: « Ta cale de 57 cm ne passe pas : elle bute 3 cm trop
  haut. »; his 101,4 ($74 \times 185 \div 135$): « 101,4 cm : plus haut que le plancher du camion. »

**DIRE**

1. « Dans une ligne de la fiche, après "Or", on écrit… » Right: « une règle vraie pour toutes les figures. » Wrong:
   « une mesure de la figure » (« 74 cm est la hauteur de ce camion : elle va après "On sait que". »), « ce qu'on veut
   prouver » (« $(CD) \parallel (TF)$ est ce que la ligne 1 prouve : il vient après "Donc". »).
2. « Pourquoi la ligne 1 avant la ligne 2 ? » Right: « Ce qu'elle prouve sert à la ligne 2. » Wrong: « Parce qu'elle
   est plus courte. » (« La longueur d'une ligne ne dit rien de son ordre. »), « On peut les écrire dans n'importe quel
   ordre. » (« Sans la ligne 1, Thalès n'a pas ses deux droites parallèles. »).

**PRÉVOIR — Rémi's fiches.** Rémi wrote fiches for the other loads; one is dealt at a time, its figure beside it. First
by eye: « Lucien sera-t-il convaincu ? » (oui / non, kept). Then he taps the first line that breaks, or « aucune ». The
world reads the fiche aloud, line by line, and stops where it breaks (the line shakes) or stamps « Convaincante »; then
« Pourquoi ? », and a new fiche. Cases: the swivel mirror — « On sait que $B'$ est l'image de $B$ par la rotation de
centre $O$ et $OB = 41$ cm. Or une rotation conserve les longueurs. Donc $OB' = 41$ cm. » (convaincante) · the
neighbour's ramp — « On sait que $(MN) \perp (AB)$ et $(PQ) \perp (AB)$. Or, d'après le théorème de Thalès… Donc
$\dfrac{AM}{AP} = \dfrac{MN}{PQ}$. » (breaks at « Or »: a step is missing) · the living-room shelf, under the title
« Prouver que $(EF) \parallel (GH)$ » — « On sait que $(EF) \parallel (GH)$. Or deux droites perpendiculaires à une même
droite sont parallèles. Donc $(EF) \parallel (GH)$. » (breaks at line 1: it is what was to be proved) · the bed frame —
« On sait que $(AB) \perp (BC)$ et $(DC) \perp (BC)$. Or deux droites perpendiculaires à une même droite sont
parallèles. Donc $(AB) \parallel (DC)$. » (convaincante).

**VARIER**

- **The reverse — write the « On sait que ».** The fiche of the dishes' box has only « Or deux droites perpendiculaires
  à une même droite sont parallèles. Donc $(UV) \parallel (XY)$. » He builds the missing line from the figure (the
  van's two inner rails on its side wall): he taps the marks he needs (`tap`), each becomes a strip in the slot. Two ⊾
  on the same upright: the fiche plays. A ⊾ on another line: « Cet angle droit n'est pas sur la même droite que
  l'autre. »
- **The trap — « tout est vrai ».** Rémi's fiche: « On sait que $(CD) \perp (RF)$ et $(TF) \perp (RF)$. Or une rotation
  conserve les longueurs. Donc $(CD) \parallel (TF)$. » Each sentence is true. « Lucien sera-t-il convaincu ? »
  (« Convaincante » / « Pas convaincante »). The world plays the « Or » on the « On sait que »: the rotation card finds
  no centre and stalls: « Une rotation ne dit rien de deux angles droits. Trois phrases vraies ne font pas une
  preuve. » (family `lien`)
- **Rémi's mistake — family `role`.** Rémi's fiche for the ramp: « On sait que deux droites perpendiculaires à une même
  droite sont parallèles. Or $(CD) \perp (RF)$ et $(TF) \perp (RF)$. Donc $(CD) \parallel (TF)$. » « Qu'a fait Rémi ? »
  Right: « Il a échangé la règle et les mesures. » Wrong: « Il s'est trompé de propriété. » (« Sa propriété est la
  bonne : c'est sa place qui ne va pas. »), « Rien : les trois lignes sont vraies. » (« Après "On sait que", Lucien
  attend ce qu'on a mesuré sur ce camion. »). He swaps the two strips himself (the repair gesture).

**ÉCRIRE — the copy.** « Devant la maison, Lucien décharge avec une rampe plus longue : le plancher du camion est à
69 cm du sol ($TF = 69$ cm), le pied de la rampe à 230 cm du camion ($RF = 230$ cm) ; une cale $[CD]$, perpendiculaire
au sol, est posée à 130 cm du pied ($RD = 130$ cm). Les points $R, D, F$ et $R, C, T$ sont alignés (figure sans
respecter l'échelle). 1) Démontre que $(CD) \parallel (TF)$. 2) Calcule la hauteur $CD$ de la cale. » The given line:
« On sait que $(CD) \perp (RF)$ et $(TF) \perp (RF)$. »

- « Or [[deux droites perpendiculaires à une même droite sont parallèles|une rotation conserve les longueurs|le
  théorème de Thalès]]. »
- « Donc $(CD)$ et $(TF)$ sont [[parallèles|perpendiculaires]]. »
- « D'après [[le théorème de Thalès|la réciproque du théorème de Thalès]] : $\dfrac{130}{230} = \dfrac{CD}{69}$. »
- « Donc $CD =$ [[39]] cm. »

Window 2 opens after it.

## Place 3 — « La chambre sous le toit » (`combles`, module 3, key `K.remonter`)

**The unknown:** the length — the room under the slope above the hatch's hinge, reached through a chain (two
perpendiculars → parallel → Thalès, i.e. the homothety of centre $A$), and compared with a length carried by a
rotation.

**Arrival:** the ride's arrival sign in front of the new house; Zéro walks in and up the stairs; he stands on the
attic's floor under the flat part of the ceiling, bottom right.

**The scene and its budget.** The attic's cross-section, seen from the gable, at 2 px/cm (ruler « 50 cm »), the floor
at y ≈ 650: the eaves corner $A$ at x 150 where the slope meets the floor, the slope rising straight to $E$ where it
meets the flat ceiling, $E$ above $M$ with $AM = 275$ cm (550 px) and $ME = 220$ cm (440 px); right of $M$ the flat
ceiling goes on to the scene's edge. Labels: « 220 cm » (from the estate agent's plan pinned on the wall: « hauteur sous
plafond 2,20 m »), « 275 cm » (the tape along the floor), the ⊾ at $M$, « la pente est droite » (a plank's straight
edge laid along it, a datum the trap will remove). The hatch's place: a panel lying on the floor (the carpenter's
template, 77 cm, 154 px), its hinge $H$ marked at $AH = 95$ cm (« 95 cm » on the tape). The telescopic pole (« la
perche ») stands at $M$ under $E$. Margaux's question card in the console.

**Objects and gestures (A6):** the « ? » of the question — tapped, it splits into the lengths it needs (`tap` on the
candidate segments the scene offers, each a dashed chip: the hatch standing, the room above $H$, the slope $[AE]$, the
floor $[AM]$); the hatch template — its free end dragged, it `turn`s about $H$ (0° … 90°, snapping to whole degrees),
its label 77 riding; the pole — carried along the floor from $M$ toward $A$ (`slideOn` the floor segment, snapping to
the tape's 5 cm marks and to $H$), its foot on the floor and its top held on the slope by its spring: its drawn height
is exact, its label reads « ? » while it moves; a card from the binder — dropped on a link of the chain; the typed
lengths (`ask`); « Ouvrir ▸ » (`commit`) — Lucien, below, pushes the hatch open in the plan.

**VIVRE, goal 1 — « La trappe ».** Played first: Élise unrolls the carpenter's plan: the hatch from the floor below
will open UP into the attic, hinged at $H$. Margaux: « Le menuisier perce le plancher lundi. Ouverte, la trappe
touchera-t-elle la pente ? » Then: « À 1 cm près, le dessin ne tranche pas. »

- **Remonter (the first gesture).** One handle: the « ? » of the card (a dotted ring, once). He taps it: it opens into
  « ☐ cm … ☐ cm »; he taps on the scene the two lengths to compare. The hatch standing and the room above $H$: the card
  becomes « la trappe debout ? » and « la place au-dessus de $H$ ? ». The slope's length tapped: « La longueur de la
  pente ne dit pas à quelle hauteur elle passe au-dessus de $H$. » The floor $[AM]$: « 275 cm est au sol : la trappe
  monte. »
- **First « ? » — the hatch standing.** He turns the template up about $H$: it stands, label 77. The card asks « Quelle
  carte garantit qu'elle mesure toujours 77 cm debout ? »: he drops the rotation card (its sockets: $H$, $90^\circ$,
  77); the line writes the step: « On sait que la trappe tourne de $90^\circ$ autour de $H$ ; or une rotation conserve
  les longueurs et les angles ; donc $HT' = 77$ cm, perpendiculaire au sol. »
- **Second « ? » — the room above $H$.** He carries the pole from $M$ to $H$; it shrinks under the slope, its label
  « ? ». Its needs open in turn, each a link he fills with a card: « $(HK)$ et $(ME)$ sont parallèles ? » —
  perpendiculaires (the ⊾ at $M$ and the ⊾ of the pole, which stands on Lucien's level); then « $HK$ ? » — Thalès (or
  the homothety of centre $A$: both cards are accepted, each writes its own step: $\dfrac{AH}{AM} = \dfrac{HK}{ME}$, or
  « $K$ est l'image de $E$ par l'homothétie de centre $A$ et de rapport $\dfrac{95}{275}$ »). He types $HK$: 76. A
  wrong $HK$ stays on the pole's label as his: his 118,75 (Rémi's, below): « Ta perche de 118,75 cm passerait au-dessus
  de la pente. »
- **Down again.** The two steps are written in order (the chain drawn from the data to the question), and he answers
  the card: « 77 cm > 76 cm : la trappe [[touche|ne touche pas]] la pente. » « Ouvrir ▸ »: the hatch rises and stops
  against the slope at $89^\circ$ (a soft wooden knock). Élise: « Le menuisier mettra la charnière de l'autre côté. »
  The other side, played by the world: the hinge at 172 cm from $A$, the room above it 137,6 cm, the hatch opens free.

**VIVRE, goal 2 — « Le bureau contre le muret ».** The wall desk of place 1 is screwed on the knee wall (« le muret »)
built at $AP = 155$ cm from $A$ (its top meets the slope); its hinge at 74 cm from the floor — the measure that did
not serve at the store serves here (Margaux: « Le 74 cm de l'étiquette ! »). « Fermé, le plateau tiendra-t-il sous la
pente ? » He taps the « ? » apart: the closed plateau's top (74 + 47) and the room above the knee wall. He turns the
plateau up (rotation: 47 cm kept, vertical), carries the pole to the knee wall (two perpendiculars, then Thalès), types
124, then 121; « 121 cm < 124 cm : il tient, avec 3 cm de marge. » The plateau closes; its tip's arc stays under the
slope all the way (checked).

**DIRE**

1. « Pour savoir si la trappe touche, on a commencé par… » Right: « chercher les deux longueurs à comparer. » Wrong:
   « calculer tout ce qu'on peut avec les mesures » (« La longueur de la pente se calcule, et elle ne servait à
   rien. »), « regarder le dessin » (« Au-dessus de $H$, 1 cm d'écart, c'est 2 pixels. »).
2. « Pour la place au-dessus de $H$, pourquoi la carte perpendiculaires avant Thalès ? » Right: « Thalès a besoin des
   deux parallèles qu'elle prouve. » Wrong: « Pour avoir plus d'étapes. », « Elles donnent toutes deux la même chose. »
   (« L'une prouve un parallélisme, l'autre une égalité de quotients. »).

**PRÉVOIR.** Another hatch of the same slope is dealt (the template and its hinge at a new place). First by eye:
« Touchera-t-elle ? » Then he types the room above its hinge; the world opens HIS hatch in the plan: it knocks or opens
free; then « Pourquoi ? » and a new one. Cases (the slope $\dfrac{220}{275}$): hinge at 115 cm, hatch 88 cm (room 92 cm:
free) · hinge at 77,5 cm, hatch 67 cm (room 62 cm: it knocks) · hinge at 135 cm, hatch 101 cm (room 108 cm: free).

**VARIER**

- **The reverse.** « Jusqu'où, depuis $A$, faut-il au moins reculer la charnière pour que la trappe de 77 cm s'ouvre
  droite ? » He types it; the world sets the hinge at HIS distance and opens: right, 96,25 (the room above is exactly
  77: it grazes). Below: it knocks at his place; above: free, and Élise: « Ça marche ; on peut reculer moins. »
- **The trap — « le toit brisé ».** Rémi's little brother Nils has the room next door, under a broken roof (« un toit à
  la Mansart »): from $A$ the slope rises steeper to a bend $B$ (145 cm from $A$, 130,5 cm high), then gentler to $E$
  (275 cm, 220 cm) — the bend is $7{,}4^\circ$. Rémi: « Même calcul : au-dessus de la charnière, à 95 cm, il y a 76 cm ;
  la trappe de 77 cm touchera. » He answers « Rémi a raison » / « Rémi n'a pas le droit ». The pole carried to $H$
  reads, here, 85,5 cm: the hatch opens free. « $A$, $B$ et $E$ ne sont pas alignés : Thalès n'avait pas ses deux
  droites. » (family `alignement`; the straight plank of goal 1, laid on this slope, rocks on the bend.)
- **Rémi's mistake — family `inverse`.** In goal 1 Rémi wrote « $\dfrac{HK}{95} = \dfrac{275}{220}$, donc $HK = 118{,}75$
  cm : la trappe passe large. » « Qu'a fait Rémi ? » Right: « Il a renversé un des deux quotients. » Wrong: « Il a pris
  la mauvaise propriété. » (« Thalès est la bonne carte ici. »), « Rien : 118,75 cm, c'est la place. » (« Au-dessus de
  $H$, la pente n'est même pas à 118,75 cm : le plafond plat est à 220 cm, 180 cm plus loin. »). He writes the two
  quotients again himself.

**ÉCRIRE — the copy.** « Sous le toit de Nils, côté droit, la pente est droite (figure sans respecter l'échelle) : le
sol $[AM]$, la pente $[AE]$, $(ME) \perp (AM)$, $ME = 230$ cm, $AM = 290$ cm. La trappe $[HT]$, de 66 cm, tourne autour
de $H \in [AM]$, avec $AH = 87$ cm ; ouverte, elle est perpendiculaire au sol. $K$ est le point de la pente à la
verticale de $H$. 1) Justifie que $(HK) \parallel (ME)$. 2) Calcule $HK$. 3) La trappe ouverte touchera-t-elle la
pente ? Justifie. »

- « $(HK)$ et $(ME)$ sont perpendiculaires à [[(AM)|(AE)|(HT)]] : elles sont parallèles. »
- « D'après le théorème de Thalès, $HK =$ [[69]] cm. »
- « Ouverte, la trappe mesure toujours 66 cm car [[une rotation conserve les longueurs|une homothétie multiplie les
  longueurs par k|deux droites perpendiculaires à une même droite sont parallèles]]. »
- « Donc la trappe [[ne touche pas|touche]] la pente. »

Window 3 opens after it; then the ride to the last round.

## The windows — the three keys

Each window states what its place made him live: icon, title, idea, formula, method (three lines), trap, « Au
brevet », and on its larger right half the BENCH — a live manipulation, ≈ 770 × 620 px, its formula line on top,
centred (founder, 2026-12-11). A bench shows, it never marks him; it is never on the resume tape.

| Key           | Formula (one `$…$` per « = » or per arrow)                                          | Trap                                                         |
| ------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `K.donnees`   | $H$, $90^\circ$, $47$ cm $\;\to\;$ rotation $\;\to\;$ $HB' = 47$ cm                  | what looks true is not a datum; a property used backwards     |
| `K.rediger`   | On sait que $(CD) \perp (RF)$ et $(TF) \perp (RF)$ ; Or … ; Donc $(CD) \parallel (TF)$ | a property after « On sait que »; a step skipped; true but unlinked |
| `K.remonter`  | $? \;\leftarrow\; HK \;\leftarrow\;$ Thalès $\;\leftarrow\; (HK) \parallel (ME) \;\leftarrow\;$ ⊾ ⊾ | a configuration whose hypothesis (the alignment) is missing |

**Window 1 — 🔎 « Des données à la propriété ».** Idea: « Une propriété a des hypothèses et une conclusion. On peut
l'utiliser quand chacune de ses hypothèses est une donnée de la figure (ou a déjà été prouvée) ; sa conclusion doit
être ce qu'on cherche. Une donnée qu'aucune hypothèse n'utilise est inutile. » Method: 1. Lis ce qu'on cherche. 2.
Cherche une propriété dont la conclusion lui ressemble. 3. Vérifie chacune de ses hypothèses dans les données. Trap:
« Ce qui a l'air vrai sur la figure n'est pas une donnée. Une propriété qui suppose ce qu'on cherche ne prouve rien. »
Au brevet: the copy of place 1, now in its words.

**Bench 1 — « L'établi des propriétés ».** Top, centred: « données ⟶ propriété ⟶ conclusion », live. ONE plane: a
figure of the workbench (two lines crossed by a third, a point $O$ and a segment $[OA]$, a second segment from $O$),
where every mark is a toggle he taps on or off: a ⊾ at either crossing, a ∥ on the two lines, a centre ⊙ at $O$, an
angle ↻ $50^\circ$, a ratio « $k = 2$ », a length « $OA = 3$ cm ». On the right, the six cards: each card lights when
ALL its hypotheses are among his marks, and draws its conclusion on the figure (two ∥ arrows, $OA' = 3$ cm, a segment
doubled…); a card with a hypothesis missing shows that socket empty. Cases: « Deux angles droits » (perpendiculaires
lights), « Un centre et un angle » (rotation), « Un centre et un rapport » (homothétie), « Le parallèle supposé » (the ∥
mark ON: Thalès lights — and a red-free warning tag « donnée ? » until he says where it comes from). Quests: « Allume le
moins de marques possible pour que la carte rotation marche », « Fais marcher deux cartes à la fois ».

**Window 2 — ✍️ « Rédiger une démonstration ».** Idea: « Une démonstration est une suite d'étapes. Chaque étape :
On sait que (les données utiles) ; Or (une propriété vraie pour toutes les figures) ; Donc (sa conclusion). La
conclusion d'une étape peut devenir une donnée de l'étape suivante : on enchaîne. » Method: 1. Écris les données utiles
après « On sait que ». 2. Écris la propriété après « Or ». 3. Écris la conclusion après « Donc » ; si elle sert,
reprends-la à l'étape suivante. Trap: « Une mesure après "Or", ou la question après "On sait que", et l'étape ne prouve
plus rien. Des phrases vraies ne font pas une démonstration si "Or" ne les relie pas. » Au brevet: the copy of place 2.

**Bench 2 — « La rampe »** (the place's own object). Top, centred: $\dfrac{RD}{RF} = \dfrac{CD}{TF}$, live with his
numbers. ONE plane at 3 px/cm: the van ($TF$ 50 to 90 cm, its floor dragged up or down), the ramp's foot $R$ (dragged
along the pavement, $RF$ 150 to 240 cm), the block (slid, $RD$), every value typed as an alternative. Under it, the
three-row fiche, written LIVE with his numbers. His hand also acts on the fiche: drag a row out — the next row's
« On sait que » greys and the figure loses its ∥ arrows: « Sans l'étape 1, l'étape 2 n'a pas ses parallèles. »; drag a
strip to another slot — the step reads wrong aloud (the voice is off on the bench: the text only). Cases: « La cale du
matin » (74, 185, 135), « Le camion bas » (55, 200, 150), « La cale au pied » ($RD = 0$: a block of 0 cm — the fiche
says « $C = R$ »), « La cale sous le plancher » ($RD = RF$: $CD = TF$). Quests: « Trouve où poser une cale de 40 cm sous
la rampe du matin. »

**Window 3 — 🧭 « Remonter la question ».** Idea: « Pour calculer une grandeur, on part de la question : quelle
propriété la donne ? De quoi a-t-elle besoin ? Chaque besoin devient une nouvelle question, jusqu'à n'avoir que des
données. Puis on rédige les étapes dans l'ordre, des données vers la réponse. » Method: 1. Écris ce qu'on cherche. 2.
Remonte : propriété, puis ses hypothèses, puis les leurs. 3. Redescends en rédigeant une étape par propriété. Trap:
« Avant d'utiliser une configuration, vérifie ses hypothèses : sur le toit brisé, les points n'étaient pas alignés. »
Au brevet: the copy of place 3.

**Bench 3 — « La coupe du toit ».** Top, centred: the chain of the question, as a tree drawn left to right (the « ? »,
its two needs, their properties, their data), each node lighting as its value is known. ONE plane at 2 px/cm: the attic's
section whose $ME$ (150 to 260 cm) and $AM$ (200 to 320 cm) he drags, the hinge $H$ he slides along the floor, the
hatch's length he stretches (40 to 120 cm); the pole follows $H$; a switch « toit droit / toit brisé » adds the bend
$B$ he can drag — then the Thalès node greys: « $A$, $B$, $E$ ne sont pas alignés ». « Ouvrir » opens the hatch: free or
knocking, at the angle where it knocks. Cases: « La trappe de Margaux », « Le muret et le bureau », « Le toit de Nils ».
Quests: « Place la charnière pour qu'une trappe de 90 cm frôle la pente. »

**Mistake families** (named in `story.js`, one repair sentence each; the second of a family since the last repair
opens a repair on HIS numbers, A8): `inutile` (lights a datum no socket uses — not an error, counted only), `apparence`
(takes what looks true as a datum — repair: the spirit level laid on his figure), `circulaire` (a property that needs
the conclusion), `role` (a datum and a property swapped — repair: he swaps the two strips), `saut` (a property used
before its hypothesis is proved — repair: the missing row blinks and waits), `lien` (true sentences, no link), `alignement`
(Thalès on points not aligned), `inverse` (a quotient upside down — repair: the two quotients dragged into « petit sur
grand » slots). Repair gestures are designed for `apparence`, `role`, `saut` and `inverse`; the others keep their
reason only (`Planned`).

## The check-up — knowledge only, easy first, no clock, never evidence

1. « Une rotation de centre $O$ envoie $A$ sur $A'$. Que sait-on ? » « $OA' = OA$ » ; wrong « $OA' = 2 \times OA$ »
   (« Cela, c'est une homothétie de rapport 2. »), « $AA' = OA$ » (« Seulement pour un angle de $60^\circ$. »). Topic
   « La rotation » (3e).
2. « Deux droites perpendiculaires à une même droite sont… » « parallèles » ; wrong « perpendiculaires entre elles »
   (« Chacune fait un angle droit avec la troisième, pas avec l'autre. »), « sécantes » (« Deux droites qui se coupent
   ne peuvent pas être toutes deux perpendiculaires à la même droite. »). Topic « Droites parallèles et
   perpendiculaires » (6e).
3. « Un rectangle de 3,3 m sur 5,6 m : sa diagonale ? » 6,5 m ; wrong 8,9 m (« $3{,}3 + 5{,}6$ : on a ajouté les
   côtés. »), 2,3 m (« $5{,}6 - 3{,}3$ : on a soustrait. »). Topic « Le théorème de Pythagore » (4e).
4. « Une homothétie de rapport 2,5 : un segment de 3,8 cm devient ? » 9,5 cm ; wrong 6,3 cm (« $3{,}8 + 2{,}5$ : on a
   ajouté le rapport. »), 1,52 cm (« $3{,}8 \div 2{,}5$ : un rapport plus grand que 1 agrandit. »). Topic
   « L'homothétie » (3e).
5. « $M \in [AB]$, $N \in [AC]$, $(MN) \parallel (BC)$ ; $AM = 4{,}5$, $AB = 13{,}5$, $BC = 10{,}8$. $MN$ ? » 3,6 ;
   wrong 7,2 (« $10{,}8 \times 9 \div 13{,}5$ : 9, c'est $MB$, pas $AM$. »), 32,4 (« $10{,}8 \times 13{,}5 \div 4{,}5$ : le
   quotient est retourné. »). Topic « Le théorème de Thalès » (4e).

None of these topics has a built lesson in this unit today (`rotation`, `homothetie` are `coming_soon`; Pythagoras and
Thalès in a triangle are 4e): each is a plain name, never a link, until its lesson exists.

## The last round

1. **The parcel run — five questions:** « $A'$ est l'image de $A$ par une rotation de centre $O$ ; $OA = 8{,}7$ cm.
   $OA'$ ? » (8,7 ; wrong 17,4, 4,35) · « Dans une étape, après "Or", on écrit… » (« une propriété » ; wrong « une
   donnée de la figure », « la conclusion ») · « Une homothétie de centre $O$ envoie $A$ sur $A'$, sur la même
   demi-droite ; $OA = 2{,}3$, $OA' = 9{,}2$. Son rapport ? » (4 ; wrong 6,9, 0,25) · « La conclusion d'une étape
   peut servir… » (« de donnée à l'étape suivante » ; wrong « de propriété à l'étape suivante », « à rien ») · « Une
   rotation conserve… » (« les longueurs, les angles et les aires » ; wrong « les longueurs seulement », « la direction
   des droites »).
2. **The sort — four fiches**, two trays « convaincante » / « pas convaincante »: « On sait que $(d_1) \perp (\Delta)$
   et $(d_2) \perp (\Delta)$ ; or deux droites perpendiculaires à une même droite sont parallèles ; donc $(d_1)
   \parallel (d_2)$. » (convaincante) · « On sait que $(AB)$ et $(CD)$ ont l'air parallèles ; or, d'après Thalès… »
   (pas: `apparence`) · « On sait que $A'$ est l'image de $A$ par la rotation de centre $O$ ; or une rotation conserve
   les longueurs ; donc $OA' = OA$. » (convaincante) · « On sait qu'une homothétie de rapport 3 multiplie les longueurs
   par 3 ; or $OA = 2$ cm ; donc… » (pas: `role`).
3. **The opening problem as a brevet copy:** « L'armoire de Margaux, couchée sur le dos, est le rectangle $PTCQ$ (figure
   sans respecter l'échelle) : $P$ et $T$ au sol, $PT = 216$ cm, $TC = 63$ cm. Pour la redresser, on la fait tourner
   autour de $P$. Le plafond est à 220 cm. 1) Pendant qu'elle tourne, pourquoi le coin $C$ reste-t-il à la distance $PC$
   de $P$ ? 2) Calcule $PC$. 3) L'armoire touchera-t-elle le plafond ? »

   - « $C$ reste à la distance $PC$ de $P$ car [[une rotation conserve les longueurs|une homothétie multiplie les
     longueurs par k|deux droites perpendiculaires à une même droite sont parallèles]]. »
   - « Le triangle $PTC$ est rectangle en $T$ : $PC^2 = 216^2 + 63^2$, donc $PC =$ [[225]] cm. »
   - « Quand $[PC]$ passe à la verticale, l'armoire [[touche|ne touche pas]] le plafond. »

**End card:** his opening answer beside the proved one, « Non : 225 cm > 220 cm », and Élise: « On la remontera debout. »

## The numbers — all recomputed

Opening: $\sqrt{216^2 + 63^2} = 225$ (the triple 24-7-25 ×9); $216 < 220 < 225$; $[PC]$ upright at
$90^\circ - \arctan\frac{63}{216} \approx 73{,}7^\circ$ of the turn; the corner reaches 220 cm at $\approx 61{,}6^\circ$;
hook at 0,8 px/cm (wardrobe 173 × 50 px, radius 180 px).

Place 1: desk plateau 47 cm (235 px at 5 px/cm), wardrobe at 63 cm (315 px), $47 < 63$; hinge height 74, width 83,
weight 13 (useless here) · shelves 58 cm (348 px at 6 px/cm), 29 cm apart (174 px), thickness 2,2 · trap: $1{,}5^\circ$
over 58 cm = 1,52 cm · corner shelves $37/73/70$ and $37/70/73$ · TV bracket 43 cm, $75^\circ$ · nesting tables
$0{,}85 \times 62 = 52{,}7$ · ladder shelf 57 / 72 / 172: $\frac{57}{72} = \frac{19}{24}$, $O$ at $172 \times \frac{57}{129} = 76$ cm under the top (96 cm
above the floor).

Place 2: $CD = 74 \times 135 \div 185 = 54$ ($\frac{135}{185} = \frac{27}{37}$); $RT \approx 199{,}25$ (never written);
at 3 px/cm 555 / 222 / 162 px · his 52 → 2 cm gap, 57 → 3 cm too tall, $74 \times 185 \div 135 \approx 101{,}4$ · mirror
41 · copy $69 \times 130 \div 230 = 39$.

Place 3: slope $\frac{220}{275} = 0{,}8$; $HK = 0{,}8 \times 95 = 76$; hatch 77: 1 cm (2 px at 2 px/cm); it knocks at
$\approx 89{,}1^\circ$; reverse $77 \div 0{,}8 = 96{,}25$; other side: hinge at 172, room 137,6, the whole swing under the
slope · goal 2: knee wall at 155 → 124; $74 + 47 = 121$; 3 cm spare, the closing arc under the slope; its reverse would
be $121 \div 0{,}8 = 151{,}25$ (not asked) · predictions 115 → 92 ≥ 88 · 77,5 → 62 < 67 · 135 → 108 ≥ 101 · trap: $B$
(145 ; 130,5), slopes 0,9 and $\approx 0{,}688$, the bend $\approx 7{,}44^\circ$, height at 95 = 85,5 ≥ 77, Thalès on
$[AE]$ would say 76 · Rémi $95 \times 275 \div 220 = 118{,}75$ · copy $230 \times 87 \div 290 = 69 > 66$ · section at
2 px/cm: 550 × 440 px, hatch 154 px, $HK$ 152 px.

Check-up and last round: $\sqrt{3{,}3^2 + 5{,}6^2} = 6{,}5$ (wrong 8,9 ; 2,3) · $2{,}5 \times 3{,}8 = 9{,}5$ (wrong
6,3 ; 1,52) · $10{,}8 \times 4{,}5 \div 13{,}5 = 3{,}6$ (wrong 7,2 ; 32,4) · 8,7 (wrong 17,4 ; 4,35) ·
$9{,}2 \div 2{,}3 = 4$ (wrong 6,9 ; 0,25).

**Collisions.** 89 groups checked by the script on 2026-12-12 against the 39 banks of `content/practice/3e`, the 20
class tests of `content/class-tests/3e`, every `world/story.js` and every design page: none. Many small-number candidates
collided during the search and were replaced until every group was clear; the last moves were the Thalès check-up
(4,5 ; 12 sat on a line of `DESIGN_2D_ROTATION.md`) → 4,5 / 13,5 / 10,8 → 3,6, the desk's weight (74 ; 12 the same) →
13 kg, the second hatch of PRÉVOIR (a pair already used on this page) → 77,5 / 62 / 67, and — after `DESIGN_2D_HOMOTHETIE.md` (46 ; 69), `DESIGN_2D_BOUCLES_ET_CONDITIONS.md` (58 ; 27) and a
`rotation` bank (10,8 ; 1,8 and 2,6 ; 9,1) appeared while this page was written — the ladder shelf → 57 / 72 / 172, the
shelves' gap → 29 cm, their thickness → 2,2 cm, the check-up's wrong 1,8 → 7,2 and the run's homothety → 2,3 / 9,2. A lamp and a night-light
were dropped too: light belongs to `homothetie`'s world. Single numbers ≥ 100 (216, 220, 225, 135, 185, 275…) are met
alone in other stories — a pair is what collides, as in `lesson-bank-numbers.mjs`. `world/story.test.js` reads the same sources again
(`storiesOf()` and the chapter's built stories); a pair that collides at the build is replaced, and the replacement
written here.

**Reserved for this lesson** (the chapter's other lessons must not use them together): 216 ; 63 ; 220 ; 225 · 47 ; 63 ;
74 ; 83 · 58 ; 29 · 37/73/70 · 43 ; $75^\circ$ · 0,85 ; 62 ; 52,7 · 57 ; 72 ; 172 · 74 ; 185 ; 135 ; 54 · 69 ; 230 ;
130 ; 39 · 220 ; 275 ; 95 ; 76 ; 77 ; 96,25 · 155 ; 124 ; 121 · 145 ; 130,5 ; 85,5 · 230 ; 290 ; 87 ; 69 ; 66 ·
115/92/88, 77,5/62/67, 135/108/101 · 41 · 3,3 ; 5,6 ; 6,5 · 2,5 ; 3,8 ; 9,5 · 4,5 ; 13,5 ; 10,8 ; 3,6 ; 7,2 · 2,3 ; 9,2 ; 4 · 29 ; 2,2.

## The voice

As in the chapter: Zéro's voice (Cloud TTS Chirp 3 HD Puck) reads instructions and feedback, never a question's
options (the cards dealt, the strips, the reasons); every spoken sentence is on screen, at most 150 characters; a step
waits for the sentence's end, only his gesture cuts it. `spoken` on `kit2d/spokenMath.js`: « $(CD) \parallel (TF)$ »
is « la droite C D est parallèle à la droite T F », « $\perp$ » « est perpendiculaire à », « $[PC]$ » « le segment
P C », « $\widehat{ABD}$ » « l'angle A B D », « $90^\circ$ » « 90 degrés », « $\dfrac{RD}{RF}$ » « R D sur R F », « ⊾ »
« un angle droit », « On sait que / Or / Donc » read as written. Sentences built on HIS numbers (« Ta cale de 52 cm… »,
« Ta perche de 118,75 cm… ») stay text. Run `generate-voice.mjs --count` first and report the characters; later passes
take `--missing`. Sounds: real CC0 recordings in `public/sounds/moving-day/SOURCES.md` — a hinge, a tablet laid on its
brackets, a spirit level's click, a hand truck on a plank, a creaking plank, a handsaw, a wooden block slid in, a
telescopic pole extended, a hatch knocking on wood —, through `src/sound/service.js`; the music is « Quiet Study
Groove ».

## The walk — `apps/web/e2e/moving-day.mjs`, 1366×768

On the model of `giant-game.mjs` and `fire-cadets.mjs` (`MV_FROM`, `MV_NOVOICE`): every gesture with the real mouse
(the plateau lowered, labels lit and put out, a card dropped on the arrow, « Essayer »; the block dragged onto the
chalk cross, strips into slots, a « Donc » dragged down, the typed height, « Scier »; the « ? » tapped apart, the hatch
turned, the pole carried to $H$, cards on links, typed lengths, « Ouvrir »); a wrong try first in each place (the
homothétie card on the desk, a property in « On sait que », a wrong $HK$), asserting the right value is NOT on screen
and HIS is; the prediction run, then a new case dealt; each copy with one wrong hole, then right; no strip wider than
its slot and no formula wider than its card (the longest strip: « deux droites perpendiculaires à une même droite sont
parallèles »); `noCover` on every place; the three benches opened, one case and one quest each; the map as a teacher
and as a student; `E2E_RESUME=1` inside place 2 (row 2 half filled) and place 3 (the pole carried); the last round and
the end card. **Presses of the longest answer:** « 96,25 » (5 keys); « 118,75 » is never asked of him; the fiche of
goal 2: one drag down, three strips, one typed number (2 keys).

## The files

- World: `apps/web/src/lessons/common/gameworld/movingDay/` (`MovingDay.jsx`, `engine.js`, `art.js`, `field.js` — pure
  geometry: the desk's and the hatch's turns and where a tip meets a slope, the ramp's similar triangles and a block's
  gap, the attic's slope height (straight or broken), the cards' sockets matched against lit labels, the strips' roles
  —, `labs.js` (`benchOf`: « L'établi des propriétés », « La rampe », « La coupe du toit »), `movingDay.css`,
  `movingDay.test.js`, `places/common.js` (the card with sockets and its play, shared by the three places),
  `places/magasin.js`, `places/rampe.js`, `places/combles.js`), prefix `mv` (free: grep of every world's prefix and CSS,
  2026-12-12), on `kit2d/place.js › placeKit`; the skeleton from `npm run world2d:new`.
- Lesson: a NEW folder `apps/web/src/lessons/college/3e/espace_geometrie/rotations-et-homotheties/demontrer-en-geometrie/`
  — `lesson.blueprint.mjs` (its `flat` part names `moving-day`, the three keys and the module texts above; `npm run
  lesson:build` generates `lesson.config.js`, `knowledge.js`, `revision.js`), `lesson.pack.js`, `index.jsx`,
  `routes.jsx`, `world/story.js` (the kit2d STORY), `world/story.test.js` (its own oracle, the word guard, the
  collisions), `world/voice.js`, `world/journey.js` (`KEYS`), `deck.js` + `deck.test.js`; a bank, a class test and an
  oracle `scripts/practice-oracle/demontrer-en-geometrie.mjs` come later with the bank (none exists). Then
  `npm run generate:lesson-index`.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`.
- « Mon labo »: an atelier of its own is owed (`lessonlab/workbench/`, LESSON_LAB.md §0) — the bench « L'établi des
  propriétés » is its seed; the existing `ProofAtelier` (`prouver-avec-le-calcul-litteral`) is algebra and is not
  reused.

## The risks

1. **Three keys, P3 with a window.** The default here gives « remonter la question » its own key and window. If the
   founder prefers P3 as « Problème de la leçon » (no key, as `triangles-semblables` did), `KEYS` loses its third id
   before the first build (no lesson exists yet: nothing to migrate) and window 3's content moves into window 2's
   method.
2. **It stands on two lessons that do not exist.** `rotation` and `homothetie` are `coming_soon`; this lesson's cards
   quote their properties. Build it after them, and copy the cards' wording from their windows; until then its
   check-up's topics are plain names.
3. **The card must never be the answer.** A card that stalls names ITS missing socket, never another card; a card that
   proves something else writes what it proved. The walk asserts that after a wrong card no other card's sentence is
   spoken or highlighted.
4. **« The drawing never decides » is deliberate** (77 against 76, 2 px). No loupe, no zoom, no hover readout on the
   pole or the hatch; the pole's label stays « ? » until typed. The founder may find 2 px too subtle to SEE that it is
   undecidable: then Margaux's sentence is the only cue — keep it spoken.
5. **The strips' length.** « deux droites perpendiculaires à une même droite sont parallèles » in a 380 px slot at the
   kit's font is two lines; slots are two lines high. Check the longest strip at 1366×768 before anything else.
6. **One unknown per place, but a card appears in all three.** The card with sockets is place 1's object; in places 2
   and 3 it only fills a link of a chain whose unknown is elsewhere (the structure, the length). If the founder reads it
   as « the same manipulation », place 3's links become typed property names chosen from a list (`choiceRow`), not cards.
7. **The broken roof.** Its bend ($7{,}4^\circ$) is visible on purpose: the trap is that Rémi ignores a visible fact, not
   that it is hidden (the rejected sighting step is never rebuilt: nothing in this lesson is aligned by eye).
8. **A move is not a weekly thing.** It is a day a 14-year-old lives (his own room is at stake); if the founder wants
   his week, the same three places fit « Margaux arranges her room in the family's new flat » with the van replaced by
   a ramp at the building's entrance — the numbers do not change.
9. **The chapter is being designed at the same time.** `DESIGN_2D_ROTATION.md` was read (fun fair: wheel, crane, arch;
   its names Maëlle, Sofiane, Jules, Mme Roussel, M. Ferrand, M. Diallo — none here); the pages of
   `homothetie` (`shadow-light`, `ol`), `effet-d-une-homothetie` (`soap-workshop`, `sv`) and `frises-pavages-rosaces`
   (`tile-workshop`, `tw`) appeared at the end of this work: none of this page's names, and their pairs are in the final
   run (the one shared pair, 46 ; 69, was moved here). Their objects and gestures were NOT re-read line by line beyond
   their headers: compare them with the no-copy table before any of them is built. A `rotation` bank also landed.
10. **Words.** « donnée », « hypothèse », « conclusion » are common words: the guard bans them from spoken sentences of
    place 1 only; the cards' socket names say « mesure », « marque », never « hypothèse », until window 1.
