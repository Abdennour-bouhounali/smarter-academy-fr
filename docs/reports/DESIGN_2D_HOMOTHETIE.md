# 2D design — `homothetie` on its own world « Ombres et lumière » (`shadow-light`)

**Status:** designed on 2026-12-12 by a design agent, together with the chapter's three other lessons (`rotation`,
`effet-d-une-homothetie`, `frises-pavages-rosaces`). Not validated by the founder. Not built: no folder, no bank, no
class test. Every number below was recomputed the same day by a scratch script with its own oracle
(`/tmp/claude-1000/s/455746684049/scratchpad/design-new/homothetie-check.mjs`: the shadow of each point is computed
from the light ray itself — the line from the lamp through the point meets the table —, the enlarger's image from the
ray through the lens, the show by Thalès; it ends on « homothetie: every line ok »). Its 73 groups of numbers: 0
collide (« Collisions »). `world/story.test.js` must recompute them again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Models in code:** `giantGame/`
(`triangles-semblables`), `orienteeringRace/` (`thales-configuration-papillon`: the papillon this lesson links to),
`fireCadets/`. **Skeleton:** `npm run lesson:new -- homothetie --world shadow-light`, then
`npm run world2d:new -- --lesson homothetie --world shadow-light --name "Ombres et lumière"`. CSS prefix `ol`.

## The brief — each skill and where it is taught

| Learning point                                                                    | Key (new id)                                  | Place                    | As               |
| --------------------------------------------------------------------------------- | --------------------------------------------- | ------------------------ | ---------------- |
| P1 — the image of a point / a figure by a homothety of POSITIVE ratio (enlargement $k > 1$, reduction $0 < k < 1$) | `rapport-positif` « Le rapport positif » | 1. La table d'ombres | STAGE (module 1) |
| P2 — a NEGATIVE ratio: the image on the other side of the centre                   | `rapport-negatif` « Le rapport négatif »      | 2. Le labo photo         | STAGE (module 2) |
| P3 — the ratio found from two lengths; the link with Thalès (the papillon, the « triangles emboîtés ») | `rapport-longueurs` « Le rapport par les longueurs » | 3. Le spectacle | STAGE (module 3) |
| check-up: a fourth proportional, a coefficient of proportionality, the half-turn  | the parcel run                                | before place 1           | kit2d `createParcelRun` |

`journey.js › KEYS = ['rapport-positif', 'rapport-negatif', 'rapport-longueurs']`, `MODULE_KEYS` cumulative as usual.
Modules: 00 échauffement, 01–03 the places, then the compiler's standard modules. `teachingScope.exclude`: the
composition of homotheties, the centre found from two figures beyond « where the rays meet », areas and volumes (the
next lesson, `effet-d-une-homothetie`).

**New texts of `lesson.config.js`:**

- description: « Les vacances de printemps à la MJC : un atelier d'ombres. Une lampe agrandit un oiseau de verre sur la
  table, un agrandisseur retourne une photo, un spectacle d'ombres projette un dragon sur un drap. »
- module 0 « Échauffement » — « Ce qu'il faut avant : la quatrième proportionnelle, le coefficient de
  proportionnalité, le demi-tour. »
- module 1 « La table d'ombres » — « L'ombre part de la lampe et s'éloigne : de combien de fois ? » — action « J'allume ».
- module 2 « Le labo photo » — « Dans l'agrandisseur, l'image passe de l'autre côté de la lentille. » — action « J'expose ».
- module 3 « Le spectacle » — « Sur le drap, l'ombre du dragon : son rapport se lit sur les longueurs. » — action « Je règle la lampe ».

**Definitions — lived, then stated (A7):**

| Word / rule                                                          | Lived in                                                  | Stated in |
| -------------------------------------------------------------------- | --------------------------------------------------------- | --------- |
| « homothétie », « centre », « rapport » $k$; $M'$ on the ray $[OM)$, $OM' = k \times OM$ ($k > 0$) | place 1, goals 1–2 (the lamp's foot, the shadow on the ray) | window 1 |
| $k > 1$ agrandissement, $0 < k < 1$ réduction                         | place 1, PRÉVOIR and the reverse (a shadow that shrinks)  | window 1  |
| $k < 0$: $M'$ on the other side of $O$, $OM' = |k| \times OM$; $k = -1$ is the half-turn | place 2, goals 1–2 (the enlarger's lens)            | window 2  |
| the image of a figure is the same shape, its lengths $\times |k|$ (lengths only here) | places 1–2 (the bird, the photo)                   | window 2  |
| $k = \dfrac{OA'}{OA} = \dfrac{A'B'}{AB}$ (Thalès), sign from the side | place 3 (the show, the pinhole box)                       | window 3  |

**Words.** Before window 1: « lampe », « pied de la lampe », « ombre », « plaque de verre », « rayon de lumière ». Born
in window 1: « homothétie », « centre », « rapport », « image », « agrandissement », « réduction ». Born in window 2:
« rapport négatif ». Born in window 3: none new (Thalès is known). Word guard in `story.test.js`: « homothétie » and
« rapport » never spoken before window 1.

**The no-copy table (A4)** — the lesson, then against the chapter:

| Place                | Unknown                                           | Gesture (library verb)                                                     | Object                                    |
| -------------------- | ------------------------------------------------- | -------------------------------------------------------------------------- | ----------------------------------------- |
| 1. La table d'ombres | the IMAGE of a point by $k > 0$ (where on the ray) | `slideOn` a chalk mark along the ray from the lamp's foot; `enlarge` (the plate raised = $k$ set); « Allumer » | the light table, the glass plate, the bird, tapes |
| 2. Le labo photo     | the image by $k < 0$ (which side, how far)        | `point` the corner's image on the paper, through the lens (`drawSegment` of the ray) | the enlarger, the negative, the paper |
| 3. Le spectacle      | the RATIO from two lengths                        | `rulerTool` on the lamp–drap and lamp–puppet distances, typed $k$ (`ask`); the puppet slid on its rail (`slideOn`) | the shadow theatre, the puppets, the drap |
| `rotation` 1–3       | a position / a figure / a measure by rotation     | `turn`, `rigid`, `link`                                                    | a fun fair                                |
| `effet-d-une-homothetie` 1–3 | an area ×k², a volume ×k³, the nature   | `assemble`, `cubes` / `level`, `labelDrop`                                 | a soap workshop                           |
| `frises-pavages-rosaces` 1–3 | which transformation, a rosace's angle, its build | `fold` / `centre` / `rigid`, `turn` until it clicks, `repeat`       | a tile workshop                           |

## The story — its own, logical

During the spring holidays, the MJC (maison des jeunes et de la culture) of the town runs a week « Ombres et lumière ».
Mme Lefort, the animatrice, prepares a shadow show with the young; M. Kessler, of the photo club, lends his darkroom.
Nour and Basile (3e) take part; Hugo is the boy whose mistakes are discussed. Zéro is with them, on foot, indoors (A2:
the rooms fill the screen, Zéro at his standing size, bottom left; between places the kit's ride crosses the MJC's
courtyard and corridors).

- Place 1: the activity room, a light table seen from above. Place 2: the photo club's darkroom, under the red light
  (the room is pale-red, never dark: A11). Place 3: the small hall, the shadow theatre seen from the side.
- No brand, no money, no religion. Decor pale; shapes and handles brand blue; the light is a soft yellow.

**Used elsewhere, so not here:** the chapter's fun fair, soap workshop and tile workshop; the papillon's orienteering
race; the treetop park; every other world listed in `DESIGN_2D_ROTATION.md`. A shadow theatre appears in no story of
the tree (grep « ombres chinoises », « théâtre d'ombres », 2026-12-12).

## The opening question

**At the start, by instinct, nothing judged** (the hall, the show not yet set): « La lampe est à 6,4 m du drap. Basile
tient une marionnette de 23 cm à 1,6 m de la lampe, parallèle au drap. Combien mesure son ombre ? » Answers (shuffled):
« 92 cm », « 27 cm » ($23 + 4$: the ratio added), « 147,2 cm » (multiplies by 6,4). **Proved at the end** as a
brevet copy (last round, part 3): the shadow is the image of the puppet by the homothety of centre the lamp and ratio
$6{,}4 \div 1{,}6 = 4$, so $23 \times 4 = 92$ cm. `hook.proved`: « 92 cm ».

## Rules shared by the three places

- Scene 960 × 712 beside the 380 px console; one screen; decor pale, shapes brand blue; the formula line on top,
  centred, KaTeX, cut at each « = »; a card ≤ 4 lines.
- **Every figure exact:** a shadow is computed from its light ray (`field.js`: the line from the lamp through the point
  meets the table / the paper / the drap), never from the rule; `gestures/geom/transform.js › scale` checks it equals
  the homothety. One plane, one scale per scene (place 1: 4 px/cm, top view; place 2: 2 px/mm; place 3: side view,
  2,2 then 2,1 px/cm), each with its ruler.
- **The world judges by switching the light on.** His mark stays in his colour; the true shadow is cast; the card says
  what is wrong with HIS mark (« Ta marque est à 55 cm du pied de la lampe… »), never where the right one is, never
  « faux ». A prediction is run, then a new case dealt. Choices shuffled. Numbers typed. Handles ≥ 44 px, ±20° magnets,
  tap paths.
- One unknown per place: the IMAGE ($k > 0$), the SIDE and the image ($k < 0$), the RATIO.

## Place 1 — « La table d'ombres » (`table`, module 1, key `rapport-positif`)

**The unknown:** where the image of a point is, for a ratio $k > 0$.

**Arrival:** the ride's sign « La salle d'activités »; Zéro walks to the table's near edge.

**Scene and budget.** The light table from above, 4 px/cm, the lamp's foot $O$ (a cross on the table) at scene
(260, 520); the lamp hangs 84 cm above it (the side gauge at the right shows it; the height is written). A glass plate
on a stand can be set at heights 28, 36, 49, 56 cm (the gauge). On the plate, a bird drawn in glass paint: corners
$(40 ; 9)$, $(35 ; 12)$, $(28 ; 21)$, $(21 ; 20)$ cm from $O$ (their distances to $O$: 41, 37, 35, 29 cm). Its shadow at
$k = 1{,}5$ reaches scene (500, 394) at most.

**Objects and gestures (A6):** the plate's stand — dragged up / down its gauge (`slideOn`, snaps on the four heights);
a chalk mark — dragged along the ray from $O$ through a corner (`slideOn`, the ray drawn while he drags, 0,5 cm snaps);
a tape — laid from $O$ (`rulerTool`); « Allumer » — casts the shadows; a corner of the bird — tapped, its ray lights.

**VIVRE, goal 1 — « L'oiseau » (one gesture).** Played first: the lamp on, the plate at 28 cm, the bird's shadow on the
table. Mme Lefort: « Monte la plaque : que fait l'ombre ? » One handle: the stand. He raises it: the shadow grows,
each corner sliding AWAY from $O$ along its ray (the rays drawn faint). At 28 cm the line: « ombre : 61,5 cm du pied ;
oiseau : 41 cm » for the beak (tapes laid by the world). The plate at 56 cm: the shadow 3 times as far.

**VIVRE, goal 2 — « Le hérisson » (the unknown).** A hedgehog on the plate, the plate at 28 cm. « Marque à la craie où
tombera l'ombre de son nez et de sa queue, avant que j'allume. » Its nose at 18 cm from $O$, its tail at 46 cm (taped).
He slides two chalk marks along the rays; « Allumer ».

- Right (27 cm and 69 cm): the shadows land on his marks. The line: « $27 = 1{,}5 \times 18$ », « $69 = 1{,}5 \times 46$ ».
- **His mistakes, played:** a mark off the ray (impossible: the mark slides on it — the ray is the first fact of the
  place); his marks at 27 and 55 (he added 9): « Ta marque de la queue est à 55 cm : l'ombre de la queue s'éloigne plus
  que celle du nez. »; a mark nearer than the point: « Ta marque est entre le pied de la lampe et la queue : l'ombre
  s'éloigne de la lampe. »

Mme Lefort's card: « Chaque ombre est sur la demi-droite qui part du pied de la lampe, et toujours 1,5 fois plus loin. »

**DIRE**

1. « L'ombre d'un point… » Right: « est sur la demi-droite du pied de la lampe vers ce point, $k$ fois plus loin. »
   Wrong: « est plus loin du même nombre de centimètres » (« Le nez s'est éloigné de 9 cm, la queue de 23 cm. »),
   « est n'importe où autour » (« Chaque ombre est tombée sur son rayon. »).
2. « Plaque à 56 cm, l'ombre est… » Right: « 3 fois plus loin du pied que le point. » Wrong: « 56 cm plus loin »,
   « 2 fois plus loin » (each with its reason on the gauge).

**PRÉVOIR.** A plate height and a point are dealt; by eye: « Plus loin ou plus près que le point ? »; he slides the mark,
the light runs, then a new case: $k = 2{,}4$, 15 cm → 36 cm · $k = 1{,}75$, 28 cm → 49 cm · $k = 3$, 17 cm → 51 cm ·
$k = 1{,}5$, 27 cm → 40,5 cm. (The plate's height is given; the ratio is printed by the gauge once he raises it:
$84 \div (84 - h)$, never computed by him in this place.)

**VARIER**

- **The reverse — a reduction.** The shadow of a star is already painted on the table (the plate at 28 cm, $k = 1{,}5$):
  one of its tips is 66 cm from $O$. « Où est la pointe de l'étoile sur la plaque ? » He slides the mark back along the
  ray; « Allumer » checks. Right 44 cm. The line: « de l'ombre à l'étoile : $\times \tfrac{2}{3}$ ». Window 1 will say:
  the star is the image of its shadow by the homothety of centre $O$ and ratio $\tfrac{2}{3}$ — a reduction
  ($0 < k < 1$).
- **The trap — the sun.** Nour, by the window: « Au soleil, l'ombre de la plaque est aussi 1,5 fois plus grande ? »
  Right: « Non : les rayons du soleil sont parallèles, ils ne partent pas d'un point : l'ombre garde la taille. » (the
  world draws parallel rays and the same-size shadow). Wrong: « Oui, comme la lampe » (« Les rayons du soleil ne se
  croisent pas au pied d'une lampe. »), « Elle est plus petite » (« Les rayons parallèles ne rétrécissent pas
  l'ombre. »).
- **Hugo's mistake — family `ajoute`.** « Le nez : 18 → 27, donc on ajoute 9. La queue : 46 + 9 = 55. » « Qu'a fait
  Hugo ? » Right: « Il a ajouté au lieu de multiplier par 1,5. » Wrong: « Il s'est trompé de demi-droite », « Il a
  multiplié par 9 » (reasons on his numbers). He moves Hugo's mark.

**ÉCRIRE — the copy.** « $A'$ est l'image de $A$ par l'homothétie de centre $O$ et de rapport 1,75. $OA = 26$ cm. Le
côté d'un motif mesure 6,4 cm. 1) Où est $A'$ ? 2) Calcule $OA'$. 3) Calcule la longueur de l'image du côté. »

- « $A'$ est sur la demi-droite [[[OA)|[AO)|(OA) de l'autre côté de O]]. »
- « $OA' = 1{,}75 \times 26 =$ [[45,5]] cm. »
- « L'image du côté mesure [[11,2]] cm. »

## Place 2 — « Le labo photo » (`labo`, module 2, key `rapport-negatif`)

**The unknown:** the image by a negative ratio: on which side of the centre, at what distance.

**Scene and budget.** The darkroom's enlarger seen from the front as a plan of the paper: the lens $O$ is the centre
of the scene at (480, 384), 2 px/mm; the negative (a small frame in its carrier above) is projected onto the paper
through the lens: $k = -5$ (the enlarger's dial reads « × 5 »; the sign is never on the dial). The negative's frame is
drawn small around $O$; the paper (20 × 25 cm) on the baseboard; the photo's frame spans scene x 300–660, y 204–564 (± 90 mm
both ways — corrected at the build: the tail's image at $(40 ; 75)$, scene y 234, fell outside the first frame y 264–504).
A point of the negative: the eye of a cat $E(12 ; 5)$ mm from the lens's axis (13 mm away), the tip of its tail
$T(−8 ; −15)$ mm (17 mm away). Dimensions of the negative and the image are NOT written (the frame is drawn).

**Objects and gestures:** a red pin — placed on the paper (`point`, 1 mm snaps); the ray — drawn by the world from the
negative's point through the lens when he taps « le rayon » (`drawSegment` beat, goal 2); « Exposer » — the image
appears; the dial; the negative carrier (flip ⤒ for the trap).

**VIVRE, goal 1 — one gesture.** (Built with a HOUSE on the negative, roof down on the photo, so the cat's two points stay
unknown until goal 2.) M. Kessler exposes once: the photo appears upside down and the wrong way round. « Tourne
le négatif pour que la photo soit droite. » He turns the carrier half a turn; exposing again, the photo is upright. The
line: « l'image passe de l'autre côté de la lentille ». A beam of three rays (eye, tail, ear) is drawn through $O$.

**VIVRE, goal 2 — the unknown.** « Pique une épingle là où arrivera l'œil du chat, puis la queue. » Right: the eye at
$(−60 ; −25)$ mm (65 mm from $O$, scene (360, 434)), the tail at $(40 ; 75)$ (85 mm, scene (560, 234)). Exposing lands
the image on his pins. **His mistakes, played:** the pin on the same side, $(60 ; 25)$: « Ton épingle est du même côté
que l'œil sur le négatif : la lumière traverse la lentille. »; the right side but at 13 mm: « Ton épingle est aussi
près de la lentille que l'œil du négatif : l'agrandisseur multiplie par 5. »; off the line through $O$: « Ton épingle
n'est pas sur la droite de l'œil à la lentille. »

**DIRE.** « Dans l'agrandisseur, l'image d'un point… » Right: « est sur la droite qui passe par la lentille, de l'autre
côté, 5 fois plus loin. » Wrong: « du même côté, 5 fois plus loin », « de l'autre côté, à la même distance » (the
half-turn, which window 2 names: $k = -1$).

**PRÉVOIR.** A dial and a point dealt: $k = -3$, 23 mm → 69 mm · $k = -2{,}5$, 22 mm → 55 mm · $k = -6$, 19 mm → 114 mm.
By eye first: « De quel côté ? ».

**VARIER.**
- **The reverse.** A finished print: a point at 70 mm from the lens's axis; « Où était-il sur le négatif ? » 14 mm, the
  other side.
- **The trap — the negative flipped (⤒).** Basile puts the negative face down: the photo is a mirror image. « Est-ce
  encore une homothétie ? » Right: « Non : l'image est retournée comme dans un miroir ; une homothétie garde le sens
  des figures. » Wrong reasons on screen.
- **Hugo — family `meme-cote`.** He pinned $(60 ; 25)$. « Qu'a fait Hugo ? » Right: « Il a oublié que l'image passe de
  l'autre côté. »

**ÉCRIRE.** « Homothétie de centre $O$, de rapport $-3$. $OA = 2{,}3$ cm, $BC = 1{,}7$ cm. » — « $A'$ est sur la
droite $(OA)$, [[de l'autre côté de O|du même côté que A]] » · « $OA' =$ [[6,9]] cm » · « $B'C' =$ [[5,1]] cm ».

## Place 3 — « Le spectacle » (`spectacle`, module 3, key `rapport-longueurs`)

**The unknown:** the ratio, read from two lengths.

**Scene and budget.** The theatre from the side: the lamp $O$ at the left, the drap at the right, the puppets on a rail
between them; the floor is a ruler. Goal 1 at 2,2 px/cm (lamp–drap 3,85 m = 847 px, the dragon 28 cm tall = 61,6 px,
its shadow 98 cm = 215,6 px); goal 2 at 2,1 px/cm (lamp–drap 4,05 m = 850,5 px).

**Objects and gestures:** the puppet — slid on its rail (`slideOn`), its shadow following live; the tape — laid from
the lamp (`rulerTool`); the ratio field (`ask`); the pinhole box (goal 3) — a closed box with a hole, its screen.

**VIVRE, goal 1 — the dragon.** Mme Lefort: « L'ombre du dragon doit mesurer 98 cm : le dragon mesure 28 cm. Place-le
sur le rail. » He slides it; the shadow lives; at 1,1 m from the lamp it is 98 cm. He lays the tapes: lamp → dragon
1,1 m, lamp → drap 3,85 m. He types $k = 98 \div 28 = 3{,}5$ and $3{,}85 \div 1{,}1 = 3{,}5$: the line writes both.
**Goal 2 — the cat:** 19 cm → shadow 85,5 cm: $k = 4{,}5$; the drap at 4,05 m: the cat must be at 0,9 m. A wrong
position is HIS shadow, too big or too small. **Goal 3 — the pinhole box:** a candle of 15 cm, 38 cm from the hole; the
screen 9,5 cm behind it: the flame's image is 3,75 cm, upside down: $k = -0{,}25$ (the sign from the side, the size from
$9{,}5 \div 38$).

**DIRE.** « Pour connaître le rapport, on peut… » Right: « diviser une longueur de l'ombre par la longueur
correspondante, ou la distance lampe-drap par la distance lampe-marionnette. » Wrong: « soustraire » (Hugo's family
below), « diviser par la distance marionnette-drap ».

**PRÉVOIR.** Puppet height and shadow dealt: 64 / 352 → 5,5 · 17 / 55,25 → 3,25 · a pinhole 27 → 10,8 upside down →
$-0{,}4$.

**VARIER.** Reverse: $k = 2{,}8$, the puppet 16 cm → its shadow 44,8 cm. Trap: a tilted puppet — its shadow is not
an enlargement (the drap and the puppet are no longer parallel; Thalès does not apply). Hugo — family
`depuis-centre`: « $2{,}75 \div 1{,}1 = 2{,}5$ » (he measured the puppet–drap distance, 2,75 m); right
$3{,}85 \div 1{,}1 = 3{,}5$.

**ÉCRIRE.** « $OA = 1{,}7$ m, $OA' = 5{,}1$ m, $AB = 19$ cm, $(AB) \parallel (A'B')$. » — « $k = \dfrac{OA'}{OA} =$ [[3]] »
· « $A'B' =$ [[57]] cm » · « C'est la propriété de [[Thalès|Pythagore]] dans les triangles emboîtés ».

## The windows and their benches

Each window: icon, title, idea, formula, method, trap, « Au brevet », and on its larger right half the BENCH (≈ 770 ×
620 px, `labs.js › benchOf`, `kit2d/bench.js`), its formula line on top, live. Never marks him; never on the resume tape.

| Key                 | Formula                                                             | Trap                                     |
| ------------------- | ------------------------------------------------------------------- | ---------------------------------------- |
| `rapport-positif`   | $M' \in [OM)$ · $OM' = k \times OM$                                 | adding instead of multiplying            |
| `rapport-negatif`   | $M'$ de l'autre côté de $O$ · $OM' = |k| \times OM$ · $k = -1$ : symétrie centrale | the same side                 |
| `rapport-longueurs` | $k = \dfrac{OA'}{OA} = \dfrac{A'B'}{AB}$                            | the distance from the wrong point        |

- **Bench 1 « La lampe »:** a centre $O$, a polygon he drags, $k$ typed or a slider from 0,2 to 4; rays and image
  live; cases « $k = 1{,}5$ », « $k = 0{,}5$ », « $k = 1$ ». Quest: « Fais une ombre deux fois plus petite. »
- **Bench 2 « L'agrandisseur »:** the same with $k$ from −5 to 5 (corrected at the build: the case $k = -5$ lay outside −4 … 4); cases $k = -5$, $k = -1$ (the half-turn), $k = 0{,}5$.
  Quest: « Trouve $k$ pour que l'image soit le symétrique par rapport à $O$. »
- **Bench 3 « Le théâtre »:** side view, lamp, puppet on a rail, drap; the two ratios computed live and shown equal;
  case « marionnette penchée » (the bench says « pas une homothétie »). Quest: « Une ombre de 1 m pour une marionnette
  de 25 cm. »

**Mistake families:** `ajoute` (adds the difference — repair: two marks on the same ray, the world casts both),
`meme-cote` (negative ratio on the same side — repair: the ray drawn through the lens), `inverse` (divides the wrong way:
$k = OA \div OA'$ — repair: the shadow drawn smaller than the puppet), `depuis-centre` (measures from the wrong point —
repair: the tape forced to start at the lamp). Repair gestures for the first three; `depuis-centre` keeps its reason.

## The check-up — knowledge only, easy first

1. « Coefficient de proportionnalité 1,6 : l'image de 5,5 ? » 8,8 ; wrong 7,1 (adds), 3,4 (divides). Topic
   « Proportionnalité ».
2. « $\dfrac{6}{3{,}5} = \dfrac{x}{9{,}1}$ ; $x$ ? » 15,6 ; wrong 5,3, 11,6. Topic « Quatrième proportionnelle ».
3. « $O$ est le milieu de $[MM']$ : $M'$ est l'image de $M$ par… » la symétrie de centre $O$ ; wrong « la symétrie
   d'axe une droite », « une translation ». Topic « Symétrie centrale » (5e).
4. « Dans la configuration papillon, les droites $(AB)$ et $(A'B')$ sont… » parallèles. Topic « Thalès »
   (`thales-configuration-papillon`, built: a link).

## The last round

1. **Parcel run:** « $k = 2{,}5$, un côté de 6,2 cm : son image ? » (15,5 ; wrong 8,7, 2,48) · « $AB = 8$, $A'B' = 28$,
   même côté : $k$ ? » (3,5) · « $k = -2$ : l'image est… » (de l'autre côté de $O$) · « $k = 0{,}4$ : c'est… » (une
   réduction) · « $OA = 3{,}4$, $OA' = 8{,}5$, $A'$ de l'autre côté : $k$ ? » ($-2{,}5$).
2. **Sort:** « homothétie » / « pas une homothétie »: a shadow under a lamp · a shadow in the sun · the enlarger's
   photo · the flipped negative.
3. **The opening as a brevet copy:** « La lampe $O$ est à 6,4 m du drap, la marionnette $[AB]$ (23 cm) à 1,6 m de la
   lampe, parallèle au drap. 1) Quel est le rapport de l'homothétie de centre $O$ qui envoie la marionnette sur son
   ombre ? 2) Calcule la hauteur de l'ombre. » — « $k = 6{,}4 \div 1{,}6 =$ [[4]] » · « ombre : [[92]] cm ».

**End card:** his opening answer beside « 92 cm ».

## The numbers — all recomputed

Ratios $84 \div (84 - h)$: $h$ 28 → 1,5 · 49 → 2,4 · 56 → 3 · 36 → 1,75. Bird corners at 41 / 37 / 35 / 29 cm → shadows
61,5 / 55,5 / 52,5 / 43,5 cm (computed from the rays, equal to the homothety), its area ×2,25 (not spoken here), table
px max (500, 394). Hedgehog 18 → 27, 46 → 69 (Hugo 55). Prédictions 36, 49, 51, 40,5. Reverse 66 → 44. Copy 26 →
45,5; 6,4 → 11,2. Darkroom: $E(12 ; 5)$ 13 mm → $(−60 ; −25)$ 65 mm, scene (360, 434); $T(−8 ; −15)$ 17 mm → $(40 ; 75)$
85 mm, scene (560, 234); through the lens, negative 4 cm above, paper 20 cm below: $−20 \div 4 = −5$. Prédictions 69, 55,
114; reverse 70 → 14; copy 6,9 and 5,1. Show: 98 / 28 = 3,85 / 1,1 = 3,5; 85,5 / 19 = 4,05 / 0,9 = 4,5; pinhole 9,5 / 38 =
0,25, 15 → 3,75; prédictions 5,5, 3,25, −0,4; reverse 44,8; Hugo 2,5 vs 3,5; copy 3 and 57; px 847, 215,6, 850,5.
Opening $6{,}4 \div 1{,}6 = 4$, 92 (wrong 27, 147,2). Run 15,5 / 8,7 / 2,48, 3,5, −2,5. Check-up 15,6, 8,8.

**Collisions (D12).** No bank, no class test and no story of the unit exist, so `node scripts/lesson-bank-numbers.mjs
homothetie --check …` cannot run (« no exercise bank »). The script ran the tool's own `collisions()`
(`kit/authoring/test/bank.js`) on: the banks of the two declared lessons, the 20 class tests of 3e, the five stories
of `espace_geometrie` — 73 groups: **0 collide**. Wide scope (information only: 35 banks, 34 stories): 22 of 73 meet a
line somewhere. The four lessons of the chapter share no group (`rh-chapter.mjs`: 187 groups, 0 shared).
`story.test.js` re-reads the bank, the class test and the unit's stories at the build.

**Reserved for this lesson:** the lamp 84 cm and its plate heights; the bird; 18/27, 46/69; the enlarger ×5 and its
points; 3,85 / 1,1, 4,05 / 0,9, 98 / 28, 85,5 / 19; the pinhole 38 / 9,5 / 15; the opening 6,4 / 1,6 / 23 / 92.

## The voice

As the chapter: Puck reads instructions and feedback, never options; ≤ 150 characters; never cut. `voice.js` on
`spokenMath.js`. **Readings to add:** « $[OM)$ » « la demi-droite O M », « $k$ » « k », « $|k|$ » « la valeur
absolue de k » (avoid in a sentence: write « 5 » instead), « $OM'$ » « O M prime ». Sounds (CC0, `public/sounds/shadow-light/
SOURCES.md`): a lamp switch, a stand's click, chalk on a table, the enlarger's timer beep, a curtain.

## The walk — `apps/web/e2e/shadow-light.mjs`

`OL_FROM`, `OL_NOVOICE`; real mouse; a wrong try first per place (Hugo's 55; the pin on the same side; a ratio
2,5), asserting HIS value is on screen and the right one is not; each copy one wrong hole then right; `noCover`; three
benches with a case and a quest; the map; `E2E_RESUME=1` in place 2; last round and end card. Longest typed answer
« 45,5 » / « 147,2 » (four keys).

## The files

- Lesson: `apps/web/src/lessons/college/3e/espace_geometrie/rotations-et-homotheties/homothetie/` (`lesson:new`), its
  blueprint, `lesson:build`, the bank `content/practice/3e/homothetie/` and its oracle
  `scripts/practice-oracle/homothetie.mjs`, `world/story.js`, `story.test.js`, `voice.js`, `journey.js`, `deck.js`,
  `deck.test.js`, `lesson.pack.js` on `shadow-light`.
- World: `apps/web/src/lessons/common/gameworld/shadowLight/` (`world2d:new`): `ShadowLight.jsx`, `engine.js`,
  `art.js`, `field.js` (light rays → points; uses `geom/transform.js › scale`), `labs.js`, `shadowLight.css`,
  `shadowLight.test.js`, `places/table.js`, `places/labo.js`, `places/spectacle.js`, prefix `ol`; gestures `slideOn`,
  `enlarge`, `point`, `drawSegment`, `rulerTool`, `ask`.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`. « Mon labo »:
  « L'atelier des homothéties » `Planned`.

## The risks

1. **The darkroom.** A real enlarger projects through a lens; the « $k = -5$ » model (paper 5 times farther than the
   negative) is the thin-lens picture in focus, exact enough for a 3e figure; the red light must stay pale (A11).
   Founder's call: keep the darkroom or use a camera obscura only.
2. **A reduction is lived backwards** (the star's tip from its shadow, 66 → 44): a lamp makes only enlargements;
   the default keeps the same light table rather than adding a device.
3. **Thalès is known** (papillon, triangles emboîtés): place 3 links, it does not re-teach.
4. The sign of $k$ is never on a dial: it is read from the side. A dial printing « −5 » would give the answer.
5. **Areas are not this lesson** (the next one): the bird's area ×2,25 is not spoken here.
