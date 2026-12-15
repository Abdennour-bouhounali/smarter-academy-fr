# 2D design — `cosinus-sinus-tangente` on its own world « Le club d'agility » (`agility-club`)

**Status:** designed on 2026-12-11 by the main session, checked adversarially the same day (a second script,
`cosinus-sinus-tangente-check.mjs`, recomputed every number and every scale independently of the first,
`cosinus-sinus-tangente-nums.mjs`: « every line ok »). Not validated by the founder. `world/story.test.js` must
recompute them again with its own oracle.

**Changed by the check (2026-12-11):** the world was « Le skatepark du quartier » (`skate-park`), a name and a story
already taken by `resoudre-un-triangle-rectangle`'s design (written first, same chapter), and the people Yanis and Malo
were already in the chapter's two other designs: the story is now the dog club's agility course, the people Mme Roche,
Rayan, Lina and Noé. The rest is listed at the end of « The risks ».

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** the last
lesson built on kit2d — `multiples-et-diviseurs-communs` (`gameworld/automataMuseum/`) once it is committed, and
`racine-carree-en-probleme` (`gameworld/scienceStand/`) for a geometry place drawn exact and its magnetic rotation
(`kit2d/snap.js › snapRotate`). **Today** the lesson is played on `tunable-world`, kind `slope`, story « Le parc dans
les arbres » (a treetop park): that story is the CHAPTER's old one and is on the list of stories already used — the
learning is kept, the world is new.

## The brief — each skill and where it is taught

| Learning point                                                       | Key (id kept)                           | Place                      |
| -------------------------------------------------------------------- | --------------------------------------- | -------------------------- |
| P1 — name the hypotenuse, the adjacent side, the opposite side       | `cotes` « Nommer les trois côtés »      | 1. L'atelier des cales     |
| P2 — cosine, sine and tangent written as quotients of lengths        | `rapports` « Cosinus, sinus, tangente » | 2. La palissade            |
| P3 — choose the line that links the angle, the known and the wanted  | `choisir` « Choisir le bon quotient »   | 3. L'escalier du chalet    |
| P4 — calculate a length with the cosine, the sine or the tangent     | `longueur` « Calculer une longueur »    | 4. La passerelle           |

The lesson has no `world/journey.js`: its keys are the four of `lesson.blueprint.mjs › keys` (`cotes`, `rapports`,
`choisir`, `longueur`), the ids `world/knowledge.js`, `revision.js`, `world/evidence.js`, `world/practice.js` and the
pack's `coach` already read. They stay, in this order: four places. The modules of `lesson.config.js` keep their ids
and numbers (`00`–`07`); their slugs, titles and descriptions are rewritten in the blueprint's `flat.modules`, then
`npm run lesson:build -- cosinus-sinus-tangente`. Rounding to the tenth is a BEAT at the end of place 4, never a stage
(A4bis). Computing an angle is the next lesson's (`calculer-un-angle`): no angle is ever asked here, and no « Arcsin ».

## The story — its own, logical

The neighbourhood's dog club rebuilds its agility course for its open day on Saturday. The obstacles are wooden: the
club's volunteers cut and assemble them themselves, with Mme Roche, the carpenter who leads the work. Every obstacle
seen from the side is a right triangle — a board, an upright, the ground — and every cut must be right the first
time: a dog's paws do not forgive a gap.

- **Zéro** walks on the field (on foot everywhere: grass, the workshop, the chalet's stairs). The ride between two
  places is the kit's. At the end of place 4 he RUNS the passerelle he has just built — the first run of the new
  course, the club's dog Biscotte trotting behind him.
- **People:** Mme Roche (the carpenter), Rayan and Lina (two volunteers of the club, 3e), Noé (the one whose mistakes
  are discussed). None of these names is in the chapter's two other designs (`calculer-un-angle`: Lou, Yanis,
  Mme Kerbrat; `resoudre-un-triangle-rectangle`: M. Garnier, Inès, Tom, Malo) or in this lesson's bank.
- **Words before the first window:** « cale » (a small wooden wedge on which the puppies learn to climb), « planche »,
  « montant », « étai » (a telescopic prop), « palissade » (the A-shaped wall the dogs climb), « bâche », « main
  courante » (a handrail), « passerelle » (a high plank with two ramps) are each SHOWN on their object (a label on the
  drawing) the first time they are said. « Hypoténuse » and « cosinus » are 4e words (the check-up asks the first);
  « adjacent », « opposé » are born in place 1; « sinus » and « tangente » in place 2.
- No money, no brand, no price of wood, no competition with prizes. Things are measured, cut and assembled.

**Used elsewhere, so not here:** deliveries, food truck, rocket club, snow, orchard, tower, party, posters, BD, cake
frame, judo, talent show, science stand, schoolbags, honey harvest, nest boxes, mural, automata museum, pyramids and the
Nile, the treetop park (this chapter's old story), the swimming pool, the school fair, the shared garden, the film club,
the juice bar, the canal lock, the print workshop, the hike, the tower's lifts — and, in this chapter, the skatepark
(`resoudre-un-triangle-rectangle`) and the sailing base (`calculer-un-angle`). **The bank** speaks of ladders, a kite,
an access ramp, a guy-wire, a footbridge, a lighthouse, an escalator, a tree, a plane, a garden zip-line, a crane, a roof
frame, a river: none of their objects is a place here, and none of the bank's (length ; angle) pairs is used (a script
read the bank's 50 cases on 2026-12-11; the check added (240 ; 14°), absent from the bank, whose only 14° case is
150 m).

## The opening question

**Asked at the start, by instinct:** « Rayan construit une cale pour les chiots du club. Sa planche doit monter à
45 cm de haut, avec une pente de 20° par rapport au sol. Quelle longueur de planche doit-il couper ? » Answers
(shuffled): « environ 48 cm », « environ 124 cm », « environ 132 cm ». Each wrong one is a real confusion, never said as
such at the start: $45 \div \cos 20^\circ \approx 48$ (the 45 cm taken as the side adjacent to the angle),
$45 \div \tan 20^\circ \approx 124$ (the ground's length, not the board's). Nothing is judged.

**Proved at the end** as a brevet copy: the board is the hypotenuse, 45 cm is the side opposite the angle of 20°, so
$\sin 20^\circ = \dfrac{45}{AC}$ and $AC = 45 \div \sin 20^\circ \approx 131{,}6$, about 132 cm.

## Rules shared by the four places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale (sky `#cfd9ff → #fff1e0`, grass
  `#e4f0dc`, wood in soft tints), the pieces he handles brand blue with dark outlines.
- **Every figure is exact and orthonormal:** one scale for both directions in each case (the scale bar is drawn, e.g.
  « 1 cm ↔ 3 px »), so the angle on screen IS the angle of the statement, and a length he cuts is drawn at its length.
  The ground's ruler is horizontal, the upright's ruler vertical, on the same scale (A9, A19). No graph in this lesson.
- The formula line is at the top, centred, in KaTeX ($\sin \widehat{BAC} = \dfrac{BC}{AC}$…). Angles are always marked
  by an arc AND named ($\widehat{BAC}$ once letters exist; « l'angle de la pente » before).
- **The world judges.** A side he marks is marked; a piece he cuts is CUT at his length and assembled: it fits, leaves a
  gap, or sticks out. What he set stays on screen.
- A number is typed (« ⌨ tape le nombre », caret visible); the longest typed answer is « 217,7 » (5 keys). A wrong answer
  keeps his value, says what is wrong with HIS answer, never the right one, never « faux ». A prediction is run, then a
  new case is dealt. Choices are shuffled at display.
- A card's formula fits the card: one `$…$` per « = ». Formulas are read through `kit2d/spokenMath.js`: « sinus de
  vingt degrés », « BC sur AC », « 45 divisé par sinus de 20 degrés ».
- **No line of a copy prints the answer of another hole**: the same answer asked twice is a hole twice. A test checks
  it for the five copies. A drop is accepted anywhere on the object he sees; a refused piece glides back. Every rotation
  is magnetic (`snapRotate`, ±20°, a click does it too): no fine motor skill.
- A beat's final answer stays at least 2.5 s on screen when the voice is off.
- **One unknown per place:** the ROLE of a side (place 1), the QUOTIENT that does not change (place 2), WHICH quotient
  (place 3), the LENGTH — multiply or divide (place 4).

| Place | Unknown | Gesture (library verb) | Object |
| --- | --- | --- | --- |
| 1 | the role of a side for an angle | lay a strip along a side (`h.labelDrop` on capsule regions); tip a piece over about its right-angle corner (`h.turn`, angles 0° / 90°) | the wooden wedge and its coloured tapes |
| 2 | the quotient that stays | slide a piece along a ruler, it extends until it touches (`h.slide`, step 10 cm); fit a piece against another (`h.carry` + `h.turn`) | the telescopic props under the palissade; the wedge |
| 3 | which quotient | drag a cover onto a side (`h.carry`, targets = the three sides) | the tarp over one side of the stairs' triangle |
| 4 | the length (× or ÷) | compose on a calculator (`h.carry` of a tag + `h.tap` on keys); cut at a typed length on a ruler (`h.ask` twin + `h.slide` stop + `h.commit` « Scier ») | the club's phone, the saw and the passerelle's pieces |

No two rows share (unknown, gesture). Against the chapter: `calculer-un-angle` (sailing base) and
`resoudre-un-triangle-rectangle` (skatepark) are designed at the same time by other sessions — their tables must be
read against this one before either is built (see Risks, 1).

## Place 1 — « L'atelier des cales » (`atelier`, key `cotes`)

**The unknown:** the role of each side — for THE angle that is looked at.

**How Zéro arrives:** he walks in from the club's gate to the club's container, whose side opens as a workshop; the
wedge lies on the grass in front of it.

**The scene:** the wedge seen from the side, big (5 px per cm), its foot at about (230, 560): the board on top
(100 cm), the upright at the back (60 cm), the base on the ground (80 cm) — 400 × 300 px. The right angle is marked by
its square at the back, the slope's angle by an arc at the foot of the board, with a small paw print drawn where a
puppy steps on. On the workbench (left, x 30–190): three rolls of tape, blue, green and orange, each with a hanging tag
(« hypoténuse », « adjacent », « opposé »). Nothing else.

**Objects and gestures:** a roll of tape is dragged onto a side — it unrolls along it and sticks (the drop is accepted
anywhere within 24 px of the side). A stuck tape can be torn off by dragging it away. The wedge is TIPPED: he drags its
top corner over (or clicks the arrow « ⤾ coucher »); it pivots about its back corner — the right angle — and lands on
its upright, magnetic (0° or 90°, nothing between stays). The tapes stay on their wood; their TAGS do not move by
themselves.

**VIVRE, goal 1 — « Les bandes de couleur ».** (First mission: one handle, the blue roll; a dotted path shows the
gesture once.) Mme Roche: « La bande bleue va sur l'hypoténuse : le côté en face de l'angle droit. »

- On the base or the upright: « Ce côté touche l'angle droit : il n'est pas en face de lui. » The roll glides back.
- On the board: it sticks. « Merci ! »

Then: « La verte, sur le côté adjacent à l'angle de la pente : celui qui touche cet angle et qui n'est pas
l'hypoténuse. »

- On the upright: « Le montant ne touche pas l'angle de la pente : il est en face de lui. »
- On the board: « La planche touche l'angle, mais c'est l'hypoténuse : elle est déjà bleue. »
- On the base: it sticks. Then « L'orange, sur le côté opposé : celui qui est en face de l'angle. » One side is left; he
  still lays it (a wrong drop is refused with the same reasons).

**VIVRE, goal 2 — « La cale couchée ».** Lina: « Elle est trop douce pour les grands chiens. Couche-la sur son
montant : elle sera plus raide. » He tips the wedge; it lands on its 60 cm side, the 80 cm side now stands up. The arc
of the slope moved to the other corner (the one that was at the top). The green tape is now upright, the orange one on
the ground. Mme Roche: « Les bandes n'ont pas bougé. Mais pour ce nouvel angle de la pente, déplace les étiquettes. »
He drags the tags « adjacent » and « opposé » to their sides (a drag of the blue tag is refused: « La planche est
toujours en face de l'angle droit. »). A wrong tag stays where he dropped it, red, with the reason of goal 1.

**DIRE**

1. « La cale couchée : qu'est-ce qui a changé ? » Right: « Le côté adjacent et le côté opposé ont échangé leurs
   rôles. » Wrong: « L'hypoténuse a changé. » (« La planche est toujours en face de l'angle droit. »), « Rien : les
   côtés n'ont pas bougé. » (« Le côté de 80 cm touchait l'angle de la pente ; maintenant, il est en face. »).
2. « Comment reconnaître l'hypoténuse, quel que soit l'angle regardé ? » Right: « Elle est en face de l'angle droit :
   c'est le plus long côté. » Wrong: « C'est le côté posé au sol. » (« Couchée autrement, la cale a un autre côté au
   sol, et la planche reste l'hypoténuse. »), « C'est le côté le plus court. » (« Avec 100 cm, la planche est le plus
   long des trois. »).

**PRÉVOIR.** The long wedge (base 120 cm, upright 50 cm, board 130 cm — 4 px per cm, 480 × 200 px) lies on its
120 cm side. « On va la coucher sur son côté de 50 cm. Touche le côté qui sera adjacent à l'angle de la pente. » He taps
a side (`h.tap`); HIS side glows; the wedge tips (200 × 480 px); the world lays the green tape where it belongs (a
prediction is run, then shown). Cases dealt after it: the same wedge back on its 120 cm side, « le côté opposé ? » ;
the first wedge on its 80 cm side, « le côté opposé ? » ; then with LETTERS for the first time: the wedge is named
$ABC$, right angle at $B$, foot $A$, top $C$ — « pour $\widehat{BAC}$, le côté adjacent ? » then « pour
$\widehat{ACB}$, le côté adjacent ? ».

**VARIER**

- **Reverse:** « Lina veut que le côté opposé à l'angle de la pente mesure 50 cm. Sur quel côté couches-tu la longue
  cale ? » He tips it (or not), then presses « C'est prêt »: on its 120 cm side the 50 cm side stands up — right. On its
  50 cm side: « Le côté de 50 cm est au sol : il touche l'angle de la pente. »
- **The trap — the hypotenuse on the ground.** The club's « table basse », a wooden lid resting on two struts: a right
  triangle whose right angle is UP, at the top of the struts (60 cm and 80 cm), its 100 cm side lying on the ground,
  its top 48 cm high (500 × 240 px at 5 px per cm). « Pour l'angle au sol à gauche, le côté au sol est-il adjacent ? »
  Right: « Non : c'est l'hypoténuse, en face de l'angle droit. » Wrong: « Oui : il touche l'angle. » (« Il touche
  l'angle, mais il est en face de l'angle droit. »). He then lays the blue tape on it.
- **Noé's mistake** (family `roles`): « Pour $\widehat{ACB}$, le côté adjacent est $[AB]$, comme pour
  $\widehat{BAC}$. » « Qu'en dis-tu ? » Right: « $[AB]$ ne touche pas le sommet $C$ : il est en face de l'angle en
  $C$. » Wrong: « Il a raison : le côté adjacent est toujours au sol. » (« Le côté au sol touche $A$, pas $C$. »),
  « L'adjacent de $\widehat{ACB}$ est $[AC]$. » (« $[AC]$ est en face de l'angle droit. »). Then he corrects it on the
  wedge: he moves the green tag himself.

**ÉCRIRE — the copy.** « La cale de Lina est un triangle $KLM$ rectangle en $L$ : la planche est $[KM]$, le sol
$KL = 96$ cm, le montant $LM = 40$ cm. 1) Nomme l'hypoténuse et calcule la longueur de la planche. 2) Pour l'angle
$\widehat{LKM}$, nomme le côté adjacent et le côté opposé. 3) Même question pour l'angle $\widehat{KML}$. »

- « L'hypoténuse est [[$[KM]$|$[KL]$|$[LM]$]] : elle est en face de l'angle droit. »
- « D'après le théorème de Pythagore, $96^2 + 40^2 =$ [[10816]], donc la planche mesure [[104]] cm. »
- « Pour $\widehat{LKM}$ : adjacent [[$[KL]$|$[LM]$|$[KM]$]], opposé [[$[LM]$|$[KL]$|$[KM]$]]. »
- « Pour $\widehat{KML}$ : adjacent [[$[LM]$|$[KL]$|$[KM]$]], opposé [[$[KL]$|$[LM]$|$[KM]$]]. »

## Place 2 — « La palissade » (`palissade`, key `rapports`)

**The unknown:** the quotient of two sides that stays the same when the triangle grows under the same board — then
its name.

**How Zéro arrives:** on foot, across the field, to the palissade under construction; he climbs nothing — the props are
set from the ground.

**The scene:** one face of the palissade seen from the side, exact at 3 px per cm (600 × 450 px, foot $A$ at about
(90, 640)): the board from its foot on the ground up to the top edge $C$, 250 cm; the top 150 cm high, on its vertical
frame; from the foot to the frame, 200 cm of ground. Under the board, empty space: the board rests only on its two
ends and sags a little (it must be propped). A ruler on the ground from the foot (0 → 200 cm, a mark every 10 cm), a
measuring tape along the board from the foot. At the top left, a stack of telescopic props (« étais »). On the right
(x 720–940), Mme Roche's notebook: three columns, still without titles: « hauteur ÷ planche », « sol ÷ planche »,
« hauteur ÷ sol ».

**Objects and gestures:** a prop is taken from the stack and SLID along the ground ruler (it snaps every 10 cm, its
position read big above it); released, it extends until its head touches the board (a click and a small sound). Then
three lengths light up ON the scene: on the ruler $g$ (from the foot), on the prop $h$, on the tape $b$ (from the foot to
the prop's head). A prop can be slid again or taken back. Later the place-1 wedge is carried in and dropped under the
board's foot; it can be tipped there.

**VIVRE, goal 1 — « Trois étais ».** Mme Roche: « Un étai à 40 cm du pied, un à 120 cm, un à 160 cm. » He places them:
(40 ; 30 ; 50), (120 ; 90 ; 150), (160 ; 120 ; 200) — each reading is written as a row of the notebook. « Pour chaque
étai, calcule hauteur ÷ planche. » He types; the first row's quotient is HIS.

- A wrong number is multiplied back against the scene: at 0,5, « 50 × 0,5 = 25 : l'étai mesure 30 cm. » His value stays
  in the row, red.
- Right (0,6 three times): the column lights. Then he types ONE row of « sol ÷ planche » (0,8) and ONE of « hauteur ÷
  sol » (0,75); the other rows fill themselves with the same number, under his eyes.

**VIVRE, goal 2 — « La cale sous la palissade »** (the proof built with pieces). Mme Roche: « La cale de l'atelier :
glisse-la sous le pied de la palissade. » Lying on its 80 cm side, its board lies flat against the palissade's board,
from the foot: same angle. Its own three quotients are written beside it — $\dfrac{60}{100} = 0{,}6$,
$\dfrac{80}{100} = 0{,}8$, $\dfrac{60}{80} = 0{,}75$ — the notebook's. « Couche-la sur son autre côté. » He tips it: it
sticks out above the board (steeper), its quotients become $\dfrac{80}{100} = 0{,}8$, $\dfrac{60}{100} = 0{,}6$,
$\dfrac{80}{60}$: not the notebook's. « Même angle, mêmes quotients. »

**VIVRE, goal 3 — « Les noms, puis les lettres ».** Mme Roche: « Ces quotients ne dépendent que de l'angle. Ils ont un
nom. » Three name plates on the bench. « Le cosinus, tu le connais : côté adjacent sur hypoténuse. » He hangs the plate
« cosinus » on a column (on « sol ÷ planche » it stays; elsewhere: « Ta colonne n'a pas le sol au-dessus de la
planche. »). « Le sinus : côté opposé sur hypoténuse. La tangente : côté opposé sur côté adjacent. » He hangs both (a
wrong column: « Ta colonne n'a pas la hauteur au-dessus de la planche. » / « … au-dessus du sol. »). Then the palissade
gets its letters ($ABC$, right angle at $B$, foot $A$, top $C$) and he WRITES: a fraction with two empty slots for each
of $\cos \widehat{BAC}$, $\sin \widehat{BAC}$, $\tan \widehat{BAC}$; he drags the side names ($[AB]$, $[BC]$, $[AC]$,
taken from the palissade itself) into the slots (`h.slots`). A wrong fraction stays, red, with its reason about HIS
fraction (« Ta tangente contient $AC$, l'hypoténuse. » ; « Ton sinus vaut plus de 1 : un sinus ne dépasse jamais 1. » ;
« Ton cosinus contient $BC$ : il ne touche pas l'angle en $A$. »). Then once for $\widehat{ACB}$ (the angle at the
top): $\sin \widehat{ACB} = \dfrac{AB}{AC}$.

**DIRE**

1. « Pourquoi les trois étais donnent-ils le même quotient hauteur ÷ planche ? » Right: « Ils sont sous la même
   planche : l'angle avec le sol est le même. » Wrong: « Parce qu'ils sont espacés régulièrement. » (« À 40, 120 et
   160 cm, ils ne le sont pas ; et un étai à 70 cm donne 52,5 ÷ 87,5 : encore 0,6. »), « Parce que la hauteur et la
   planche grandissent de la même quantité. » (« De 30 à 90, la hauteur prend 60 cm ; de 50 à 150, la planche prend
   100 cm. »).
2. « Couchée sur son côté de 60 cm, la cale ne colle pas sous la palissade. Pourquoi ? » Right: « Son angle avec le sol
   n'est pas le même : ses quotients changent. » Wrong: « Elle est trop petite. » (« Couchée sur 80 cm, elle est aussi
   petite, et elle colle. »), « Sa planche est plus courte. » (« C'est la même planche de 100 cm dans les deux cas. »).

**PRÉVOIR.** « Le prochain étai touchera la planche à 225 cm du pied. Quelle hauteur doit-il avoir ? » By eye first:
« plus d'un mètre » / « moins d'un mètre ». Then he types; a prop of HIS height is set at 180 cm (where the board is at
225): too short, a gap stays under the board; too tall, it lifts the board, which creaks. Then the world extends a
prop of its own beside it: 135 cm (prediction: run, then shown). Cases dealt after it: board 75 cm → height 45 ;
ground 100 cm → height 75 (the tangent) ; board 175 cm → ground 140 (the cosine).

**VARIER**

- **Reverse:** « Il reste un étai de 105 cm. À combien du pied le poses-tu ? » He types (or slides) a position; the prop
  of 105 cm stands there: at 140 cm its head touches the board; nearer the foot it lifts the board, which creaks;
  farther, a gap stays between its head and the board.
- **The trap — doubling the height.** Noé: « Je monte le sommet à 300 cm sans toucher au sol : même pente, non ? » The
  world raises it, the scene zooming out to 2 px per cm (the scale bar says so; 400 × 600 px): the board becomes
  360,6 cm and steeper, the wedge no longer lies flat under it, a prop at 40 cm reads 60 cm under a board of 72,1 cm.
  « Même pente ? » Right: « Non : hauteur ÷ planche n'est plus 0,6, l'angle a changé. » Wrong: « Oui : tout a été
  doublé. » (« Le sol, lui, est resté à 200 cm. »).
- **Noé's mistake** (family `envers`): « $\sin \widehat{BAC} = \dfrac{250}{150}$ ». Right: « Un sinus ne dépasse jamais
  1 : il a mis l'hypoténuse en haut. » Wrong: « Il a pris le cosinus. » (« Le cosinus est $\dfrac{200}{250}$ : 150 n'y
  est pas. »), « C'est juste. » (« $\dfrac{250}{150}$ vaut plus de 1. »). He corrects it: he swaps the two numbers by
  dragging.

**ÉCRIRE — the copy.** « La palissade des chiots est un triangle $PQR$ rectangle en $Q$ : $PQ = 120$ cm au sol,
$QR = 35$ cm, $PR = 125$ cm. 1) Pour l'angle $\widehat{QPR}$, écris le cosinus, le sinus et la tangente sous forme de
fraction. 2) Donne leurs valeurs décimales, la tangente arrondie au centième. »

- « $\cos \widehat{QPR} = \dfrac{\text{[[PQ|QR|PR]]}}{\text{[[PR|PQ|QR]]}}$ $=$ [[0,96]] »
- « $\sin \widehat{QPR} = \dfrac{\text{[[QR|PQ|PR]]}}{\text{[[PR|PQ|QR]]}}$ $=$ [[0,28]] »
- « $\tan \widehat{QPR} = \dfrac{\text{[[QR|PQ|PR]]}}{\text{[[PQ|QR|PR]]}}$ $\approx$ [[0,29]] »

(Every fraction is a hole: question 1 asks them, so none is printed.)

## Place 3 — « L'escalier du chalet » (`escalier`, key `choisir`)

**The unknown:** which quotient links the angle, the known length and the wanted length.

**How Zéro arrives:** on foot, along the field's path to the club's chalet, where the volunteers fix a new handrail
(« main courante ») along its outside stairs.

**The scene:** the stair set seen from the side (exact, 1,8 px per cm; the 300 cm case is 468 × 270 px, its foot at
about (200, 620)): the handrail is the hypotenuse, from its foot on the ground to the post at the top of the stairs;
the stairs' run on the ground (adjacent to the angle at the foot), the stairs' rise (opposite). The angle is marked by
its arc and its value. On the known side: a yellow tape-measure tag with its length; on the wanted side: a tag « ? ».
On the ground beside (x 760–900): a folded grey tarp. On the top line: the three name plates $\cos$, $\sin$, $\tan$,
unlit.

**Objects and gestures:** the tarp is dragged onto ONE side; it unfolds over it (a drop anywhere within 24 px of the
side). The two sides left uncovered say their role aloud (« hypoténuse », « côté opposé »…), and the plate whose
quotient has exactly those two sides lights, with its equality written in the top line. He can lift the tarp and lay
it elsewhere.

**VIVRE, goal 1 — « Le côté de trop ».** Mme Roche: « On connaît la main courante, 300 cm, et l'angle, 30°. On cherche
la hauteur des marches. Couvre le côté dont on n'a pas besoin. »

- On the run: right. The handrail (hypotenuse, known) and the rise (opposite, wanted) stay; $\sin$ lights:
  « $\sin 30^\circ = \dfrac{h}{300}$ ».
- On the handrail: « Sous ta bâche, il y a la seule longueur que tu connais. Il reste deux côtés inconnus. »
- On the rise: « Ta bâche cache la longueur que l'on cherche. »

Cases after it, each a new stair set: run 240 cm known, angle 32°, rise wanted (tarp on the handrail, $\tan$) ; rise
90 cm known, angle 28°, handrail wanted (tarp on the run, $\sin$) ; handrail 260 cm known, angle 35°, run wanted
(tarp on the rise, $\cos$).

**VIVRE, goal 2 — « L'angle d'en haut ».** Lina needs the angle at the TOP, between the handrail and the vertical post,
to cut its fixing: 58°. Known: the run, 240 cm; wanted: the handrail. He lays the tarp on the rise; for the angle at
the top the run is now OPPOSITE: $\sin$ lights, « $\sin 58^\circ = \dfrac{240}{\ell}$ ». If he lays it on the handrail
or the run: the reasons of goal 1.

**DIRE**

1. « Comment as-tu choisi le côté à couvrir ? » Right: « C'est celui que l'on ne connaît pas et que l'on ne cherche
   pas. » Wrong: « C'est toujours l'hypoténuse. » (« Avec la main courante de 300 cm, l'hypoténuse était la longueur
   connue. »), « C'est le plus court. » (« Avec la course de 240 cm connue, on a couvert la main courante, le plus
   long. »).
2. « La bâche posée, comment trouves-tu le quotient ? » Right: « Je nomme, pour l'angle donné, les deux côtés qui
   restent : ils désignent le cosinus, le sinus ou la tangente. » Wrong: « Je prends toujours le sinus. » (« Course
   connue, hauteur cherchée : le sinus contient la main courante, que l'on a couverte. »), « Je regarde la taille de
   l'angle. » (« Avec 30° et 32°, on n'a pas pris le même. »).

**PRÉVOIR.** No tarp now: « Choisis le quotient d'abord. » A new stair set: handrail 280 cm known, angle 25°, run
wanted. He presses $\cos$, $\sin$ or $\tan$; the world lays the tarp on the side HIS quotient leaves out and writes his
equality: with $\sin$, the run is under the tarp — « $\sin 25^\circ = \dfrac{h}{280}$ : la hauteur $h$ n'est ni connue
ni cherchée, et la course cherchée est sous la bâche. » ; with $\tan$: « $\tan 25^\circ = \dfrac{h}{d}$ : deux
inconnues, et la main courante connue est sous la bâche. » Then a new case is dealt: run 180 cm known, angle 30°,
handrail wanted ($\cos$) ; rise 70 cm known, angle 22°, run wanted ($\tan$).

**VARIER**

- **Reverse:** « Pour calculer la hauteur avec la tangente, quelle longueur faut-il mesurer ? » He drags the yellow tape
  measure onto a side: on the run, right; on the handrail, « La tangente ne contient pas l'hypoténuse. » ; on the rise,
  « C'est la hauteur que l'on cherche : on ne peut pas la mesurer d'abord. »
- **The trap — no right angle.** A handrail fixed along the chalet's sloping garden path: the post at its top stands on
  a bank and leans, its angle with the ground is 100°. « Peut-on utiliser le sinus ici ? » Right: « Non : le triangle
  n'est pas rectangle. » Wrong: « Oui, comme pour les marches. » (« Ici, l'angle au pied du poteau mesure 100°, pas
  90°. »). The tarp is refused on every side of it.
- **Noé's mistake** (family `cote-de-trop`): « Dans $ABC$ rectangle en $B$, on connaît l'angle en $A$ et l'hypoténuse,
  on cherche le côté opposé : $\tan 30^\circ = \dfrac{BC}{AB}$. » Right: « La tangente contient $AB$, que l'on ne
  connaît pas et que l'on ne cherche pas. » Wrong: « Il fallait $\dfrac{AB}{BC}$. » (« À l'envers, $AB$ y est
  encore. »), « C'est juste. » (« L'égalité aurait deux inconnues, $BC$ et $AB$. »). He corrects it: the tarp on
  $[AB]$.

**ÉCRIRE — the copy.** « Une main courante de 3,2 m longe un escalier ; elle fait un angle de 38° avec le sol. On veut
la longueur de l'escalier au sol, $d$. 1) Pour l'angle de 38°, quel rôle a la main courante ? et la longueur au sol ?
2) Quel quotient faut-il utiliser ? Écris l'égalité, en cm. »

- « La main courante est [[l'hypoténuse|le côté adjacent|le côté opposé]]. »
- « La longueur au sol est le côté [[adjacent|opposé]] à l'angle de 38°. »
- « $\text{[[cos|sin|tan]]}\ 38^\circ = \dfrac{d}{\text{[[320]]}}$ »

## Place 4 — « La passerelle » (`passerelle`, key `longueur`)

**The unknown:** the length — and whether it is obtained by multiplying or by dividing.

**How Zéro arrives:** on foot to the centre of the field, where the passerelle's frame stands: a flat plank 60 cm high
on its trestles (70 cm long), its two ramps still missing.

**The scene:** two bands. Above (y 110–330), the passerelle from the side, exact at 2,2 px per cm: the plank 132 px
high, the left ramp's ground (184,7 cm at 18°), the plank (70 cm), the right ramp's ground (134,8 cm at 24°) — 857 px
wide; with the left ramp at 16° (PRÉVOIR) 911 px. Below (y 450–700), the saw bench — a plank on a ruler in cm from 0 to
230 (2,2 px per cm, 506 px), a stop that slides, the saw — and, at its right (x 760–940), the club's phone used as a
calculator, set in degrees (a big « DEG » on its screen). The known length is a tag on its piece; the wanted piece is
drawn dashed with « ? ».

**Objects and gestures:** he COMPOSES the calculation on the phone: he drags the known length's tag onto its screen,
presses $\times$ or $\div$, then the key of the quotient ($\sin$, $\cos$, $\tan$ — the angle is already there). The phone
shows the long value (« 194,16… »). Then he TYPES the length to cut, rounded as asked, into the stop's field (or drags
the stop along the ruler: it snaps every millimetre near his number); « Scier » cuts the plank at HIS length, and the
piece is carried by the world and assembled on the passerelle.

- Too short: the board does not reach the plank's edge, the gap is drawn and measured.
- Too long: it sticks out past the edge.
- Right (his typed value is the length rounded to the tenth): it clicks into place, the angle's arc closes exactly.

**VIVRE, goal 1 — « La planche du stock » (multiply).** Mme Roche: « Une planche de 160 cm, posée à 20° sur la petite
haie : à quelle hauteur arrive-t-elle ? Coupe l'étai qui la portera. Au dixième. » 160 × sin 20° ≈ 54,7 cm. He
composes, cuts the prop, the board is laid on it.

**VIVRE, goal 2 — « La rampe de gauche » (divide).** « Le plateau est à 60 cm. La rampe de gauche fait 18° avec le
sol. Quelle longueur de planche ? » $\sin 18^\circ = \dfrac{60}{AC}$: the wanted length is at the bottom:
$60 \div \sin 18^\circ \approx 194{,}2$ cm.

- If he multiplies, the phone shows 18,5…, he cuts 18,5 cm: a little piece lies at the foot of the plank. « Ta
  planche de 18,5 cm est plus courte que la hauteur de 60 cm : l'hypoténuse est le plus long côté. » His piece stays on
  the bench.
- If he divides by the cosine: « Ta planche de 63,1 cm monte bien plus raide que 18° : le côté de 60 cm n'est pas
  adjacent à l'angle de 18°. » (60 ÷ cos 18° ≈ 63,1; laid against the plank's edge it makes about 72° with the ground.)

Then the right ramp, with no length on its board: « Elle fait 24° ; quelle longueur au sol occupe-t-elle ? »
$60 \div \tan 24^\circ \approx 134{,}8$ cm (× gives 26,7 cm: « Ta rampe de 26,7 cm au sol monterait bien plus raide que
24°. »). Last, the ramp of the club's « table »: a board of 200 cm laid at 17°, the length of ground it covers:
$200 \times \cos 17^\circ \approx 191{,}3$ cm (÷ gives 209,1 cm: « Au sol, 209,1 cm : plus long que la planche de 200 cm
qui le couvre. »).

**The beat « arrondir ».** Each cut asks « au dixième » (a millimetre); the phone's long value stays beside the field.
A value rounded down instead of to the nearest (194,1) is cut and leaves a gap of 0,6 mm, drawn big under a loupe
(`h.loupe`): « Ta planche de 194,1 cm laisse un jour : 194,16… est plus près de l'autre dixième. » — the digit to read is
pointed under the loupe, the rounded value is not written.

When the passerelle is whole, Zéro RUNS it, Biscotte behind him: up the left ramp, along the plank, down the right ramp
(the player presses → and jumps the club's two low hurdles with Space: one arcade moment, no question).

**DIRE**

1. « Quand multiplie-t-on ? » Right: « Quand la longueur cherchée est en haut du quotient. » Wrong: « Quand on cherche
   l'hypoténuse. » (« La planche de 194,2 cm était l'hypoténuse, et on a divisé. »), « Quand l'angle est petit. »
   (« 20° et 18° sont proches : une fois on a multiplié, une fois divisé. »).
2. « Comment vérifier une longueur trouvée ? » Right: « L'hypoténuse doit être le plus long côté. » Wrong: « Elle doit
   être un nombre entier. » (« 194,2 cm ne l'est pas, et la planche colle. »), « Elle doit être plus petite que la
   longueur connue. » (« La planche de 194,2 cm est plus longue que les 60 cm de hauteur, et elle colle. »).

**PRÉVOIR.** Rayan lowers the left ramp: plank 60 cm, angle 16°. By eye first: « plus de 2 m » / « moins de 2 m ». He
types; the saw cuts HIS plank, it is laid (fits or not), then the world cuts its own: 217,7 cm. Cases dealt after it:
height 45 cm, angle 15°, board → 173,9 ; board 180 cm, angle 25°, height → 76,1 ; ground 120 cm, angle 21°, height →
46,1 (the tangent).

**VARIER**

- **Reverse:** « Lina a une planche de 2 m et veut une pente de 20°. À quelle hauteur doit être le plateau ? »
  $200 \times \sin 20^\circ \approx 68{,}4$ cm: he cuts the trestles' legs; the board is laid.
- **The trap — rounding too early** (family `arrondi`). Noé: « $\sin 18^\circ \approx 0{,}3$, donc $60 \div 0{,}3 = 200$
  cm. » The world cuts Noé's 200 cm plank and lays it: it sticks out 5,8 cm past the plank's edge. « Qu'a-t-il fait ? »
  Right: « Il a arrondi le sinus avant de diviser. » Wrong: « Il a divisé au lieu de multiplier. » (« Diviser était
  juste : la longueur cherchée est en bas. »), « Rien : 200 cm, c'est assez près. » (« La planche dépasse de 5,8 cm. »).
- **Noé's mistake** (family `operation`): « Sol 120 cm, angle 22° : $AC = 120 \times \cos 22^\circ \approx 111{,}3$ cm. »
  His plank is cut and laid: shorter than the ground it covers. Right: « $AC$ est en bas du quotient : il fallait
  diviser. » Wrong: « Il fallait le sinus. » (« Le sol touche l'angle : c'est bien le cosinus. »), « C'est juste. »
  (« Une planche de 111,3 cm ne couvre pas 120 cm de sol. »). He then cuts the right one himself (129,4 cm).

**ÉCRIRE — the copy.** « Le club construit aussi une petite passerelle pour les chiots. Sa rampe est un triangle $DEF$
rectangle en $E$ : elle occupe $DE = 1{,}3$ m au sol et fait un angle $\widehat{EDF} = 24^\circ$. 1) Quel quotient relie
$DE$, $EF$ et l'angle ? 2) Calcule la hauteur $EF$, en cm, arrondie au dixième. »

- « Dans le triangle $DEF$ rectangle en $E$ : $\text{[[tan|sin|cos]]}\ 24^\circ = \dfrac{EF}{\text{[[130]]}}$ »
- « Donc $EF = 130$ [[×|÷]] [[tan|sin|cos]] $24^\circ$. »
- « La rampe monte à environ [[57,9]] cm. »

## The windows — the four keys

Each window states what its place made him live: icon, title, idea, formula, method (three lines at most), trap, « Au
brevet », and over its larger right half (about 770 × 620 px) the BENCH: the place's own object moved by hand, the rule's
formula following live (`kit2d/bench.js`, data in the world's `labs.js › benchOf`). Wording: the blueprint's keys
(`sheet`, `mistake`) shortened to a card (four lines at most). No window uses a word a later place introduces
(« sinus » and « tangente » are not in window 1; « choisir », the tarp, not in window 2).

| Key        | Formula                                                                                      | Trap                                                        |
| ---------- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `cotes`    | $[AC]$ hypoténuse, $[AB]$ adjacent à $\widehat{BAC}$, $[BC]$ opposé                          | the names kept when the angle changes                       |
| `rapports` | $\cos = \dfrac{\text{adj.}}{\text{hyp.}}$, $\sin = \dfrac{\text{opp.}}{\text{hyp.}}$, $\tan = \dfrac{\text{opp.}}{\text{adj.}}$ | the hypotenuse in the tangent; a quotient upside down |
| `choisir`  | connu + cherché → le quotient qui les contient                                               | a quotient with a side neither known nor wanted              |
| `longueur` | cherchée en haut : $\times$ ; en bas : $\div$                                                | multiplying when the wanted length is at the bottom          |

**`cotes` — bench « La cale ».** The wedge $ABC$ (right angle at $B$), drawn exact at 3 px per cm. He drags the arc of
the angle from $A$ to $C$ (magnetic), or tips the wedge; the three sides recolour and rename live (blue hypotenuse,
green adjacent, orange opposite). Typed: $AB$ and $BC$ from 20 to 150 cm (the hypotenuse follows, Pythagoras written
under it; the largest case is 450 × 450 px). Ready cases: « angle en $A$ » ; « angle en $C$ » ; « le piège :
l'hypoténuse au sol » (the « table basse », right angle up). Challenges: « Fais que $[AB]$ soit le côté opposé » ;
« Fais que le côté adjacent mesure 50 cm ».

**`rapports` — bench « La palissade ».** The palissade at 1,5 px per cm with a handle at the top of its board: he drags
it up or down (the board turns about its foot, the ground stays 200 cm; the handle snaps by whole degrees from 10° to
60°, the height then at most 346,4 cm, 520 px), and slides a prop along the ground. Written live, for the prop's small
triangle AND for the whole palissade: $\cos$, $\sin$, $\tan$ as fractions of their lengths, then their values — always
equal for both. Ready cases: « 3, 4, 5 » (the place's palissade) ; « 45° » (ground = height, $\tan = 1$) ; « le piège :
doubler la hauteur » (the board turns: every quotient changes). Challenges: « Règle la palissade pour que
$\sin = 0{,}5$ » (30°) ; « … pour que $\tan = 1$ » (45°). In the free field, a quotient he types upside down for a sine
or a cosine (above 1) is shown red: « plus grand que 1 ».

**`choisir` — bench « L'escalier ».** The stairs' triangle; he taps a side to mark it « connu » (tape measure), another
« cherché » (« ? »), and drags the tarp; the plate of the quotient lights, or « deux inconnues » is written. He drags
the angle's arc to the top or the foot. Ready cases: « main courante connue, hauteur cherchée » ; « course connue,
hauteur cherchée » ; « le piège : l'angle d'en haut » (the run becomes opposite). Challenge: « Trouve une situation où
la tangente sert, avec l'angle d'en haut ».

**`longueur` — bench « La scie ».** A passerelle ramp; he types the angle (5° to 60°) and the known length (10 to 250 cm,
the drawing's scale adapts so the triangle stays inside 770 × 620), taps which side is known and which is wanted; the
calculation writes itself on the phone (« $h = 160 \times \sin 20^\circ \approx 54{,}7$ », « $AC = 60 \div \sin 18^\circ
\approx 194{,}2$ ») and the piece is drawn at its length. A switch « ×/÷ » lets him force the other operation: the piece
is drawn too, and when it is an hypotenuse shorter than a side of the right angle the bench writes « plus court que le
côté de l'angle droit ». Ready cases: « × sinus » ; « ÷ sinus » ; « ÷ cosinus » ; « le piège : multiplier au lieu de
diviser » (18,5 cm). Challenge: « Trouve l'angle pour lequel la planche mesure deux fois la hauteur » (30°, by trying:
no Arcsin).

**Mistake families** (one repair sentence each):

| Family | What it names |
|---|---|
| `roles` | adjacent and opposite kept when the angle changes |
| `hypotenuse` | the hypotenuse taken where it is not (the side on the ground, the shortest side) |
| `envers` | a quotient written upside down (a sine or a cosine above 1) |
| `tangente-hyp` | the hypotenuse put into the tangent |
| `cote-de-trop` | a quotient that contains a side neither known nor wanted |
| `operation` | multiplying when the wanted length is at the bottom, or dividing when it is at the top |
| `arrondi` | rounding the sine, cosine or tangent before the last operation; rounding down |
| `pas-rectangle` | a line used in a triangle that has no right angle |

## The check-up — knowledge only, easy first, no clock, never evidence

« Dans un triangle rectangle, l'hypoténuse est… » (« le côté en face de l'angle droit » ; wrong « le côté le plus
court », « un côté de l'angle droit ») · « Côtés de l'angle droit 6 cm et 8 cm : l'hypoténuse mesure… » (10 cm ; wrong
14 cm, 48 cm) · « $\dfrac{x}{5} = 0{,}6$, donc $x$ vaut… » (3 ; wrong 0,12 ; 8,3) · « $\dfrac{12}{x} = 0{,}8$, donc $x$
vaut… » (15 ; wrong 9,6 ; 0,8) · « 7,46 arrondi au dixième » (7,5 ; wrong 7,4 ; 7). Topics: « Le théorème de Pythagore »
and « Le cosinus d'un angle aigu (4e) » — names only: both 4e lessons are not built.

## The last round

1. **The parcel run — five questions:** « $ABC$ rectangle en $B$ : le côté opposé à $\widehat{BAC}$ » ($[BC]$ ; wrong
   $[AB]$, $[AC]$) · « La tangente d'un angle aigu est… » (« opposé sur adjacent » ; wrong « adjacent sur opposé »,
   « opposé sur hypoténuse ») · « On connaît l'hypoténuse, on cherche le côté adjacent : on utilise… » (le cosinus ; wrong
   le sinus, la tangente) · « $\sin 30^\circ = 0{,}5$ et $\sin 30^\circ = \dfrac{BC}{8}$ : $BC$ vaut… » (4 ; wrong 16, 8,5) ·
   « $\cos 60^\circ = 0{,}5$ et $\cos 60^\circ = \dfrac{3}{AC}$ : $AC$ vaut… » (6 ; wrong 1,5 ; 3,5).
2. **The sort — four slips**, two trays (« je multiplie », « je divise »): a board of 240 cm at 14°, the height
   (multiply, 58,1 cm) · a height of 50 cm at 15°, the board (divide, 193,2 cm) · a ground of 150 cm at 10°, the height
   (multiply, tangent, 26,4 cm) · a ground of 120 cm at 18°, the board (divide, cosine, 126,2 cm). A wrong slip stays in
   its tray, red: « Ici, la longueur cherchée est en bas du quotient. » (or « en haut »). None of the four (length ;
   angle) pairs was played in a place.
3. **The opening problem as a brevet copy:** « La cale de Rayan est un triangle $ABC$ rectangle en $B$ : la planche est
   $[AC]$, le montant $BC = 45$ cm, et $\widehat{BAC} = 20^\circ$. 1) Nomme l'hypoténuse et le côté opposé à l'angle
   $\widehat{BAC}$. 2) Écris le quotient qui relie $BC$, $AC$ et l'angle $\widehat{BAC}$. 3) Calcule la longueur de la
   planche. Arrondis au centimètre. »

   - « L'hypoténuse est [[$[AC]$|$[AB]$|$[BC]$]] ; le côté opposé à $\widehat{BAC}$ est [[$[BC]$|$[AB]$|$[AC]$]]. »
   - « $\text{[[sin|cos|tan]]}\ \widehat{BAC} = \dfrac{\text{[[BC|AB|AC]]}}{\text{[[AC|AB|BC]]}}$ »
   - « $AC = 45$ [[÷|×]] [[sin|cos|tan]] $20^\circ$, soit environ [[132]] cm. »

**End card:** his opening answer beside the proved one, « environ 132 cm ».

## The numbers — all recomputed

Opening: $45 \div \sin 20^\circ \approx 131{,}6 \to 132$ ; wrong $45 \div \cos 20^\circ \approx 48$, $45 \div \tan 20^\circ \approx
124$. Wedges: 80, 60, 100 (36,9° on its 80 cm side, 53,1° on its 60 cm side) ; 120, 50, 130 (22,6° / 67,4°) ;
« table basse » 60, 80, 100, top 48 cm high. Copy 1: $96^2 + 40^2 = 10\,816 = 104^2$.

Palissade 200, 150, 250 (36,9°, the wedge's angle): props at 40, 120, 160 cm → (30 ; 50), (90 ; 150), (120 ; 200),
quotients 0,6 ; 0,8 ; 0,75 ; at 70 cm → 52,5 and 87,5 ; 50 × 0,5 = 25. Prévoir: board 225 → height 135 (ground 180) ;
board 75 → 45 ; ground 100 → 75 ; board 175 → ground 140 ; prop 105 → 140 cm from the foot. Trap: top 300 → board
360,6, 300 ÷ 360,6 ≈ 0,83, 56,3° ; prop at 40 → 60 under 72,1. Upside down: 250 ÷ 150 ≈ 1,67. Copy 2: 120, 35, 125 →
0,96 ; 0,28 ; 0,29.

Stairs (choice; lengths for the benches and the walk): 300 at 30° → rise 150 ($\sin$) ; run 240 at 32° → rise 150,0
($\tan$) ; rise 90 at 28° → handrail 191,7 ($\sin$) ; handrail 260 at 35° → run 213,0 ($\cos$) ; top angle 58° = 90° −
32°, run 240 → handrail 283,0 ($\sin$) ; handrail 280 at 25° → run 253,8 ; run 180 at 30° → handrail 207,8 ; rise 70 at
22° → run 173,3 ; copy 3: handrail 320 at 38° → run 252,2.

Passerelle: 160 × sin 20° ≈ 54,7 ; 60 ÷ sin 18° ≈ 194,2 (194,16…; × gives 18,5 ; ÷ cos gives 63,1, about 72° with the
ground) ; 60 ÷ tan 24° ≈ 134,8 (× gives 26,7, about 66°) ; 200 × cos 17° ≈ 191,3 (÷ gives 209,1) ; 60 ÷ sin 16° ≈ 217,7 ;
45 ÷ sin 15° ≈ 173,9 ; 180 × sin 25° ≈ 76,1 ; 120 × tan 21° ≈ 46,1 ; 200 × sin 20° ≈ 68,4 ; sin 18° ≈ 0,3, 60 ÷ 0,3 =
200, 200 − 194,16 ≈ 5,8 ; 120 × cos 22° ≈ 111,3, 120 ÷ cos 22° ≈ 129,4 ; round-down gap 194,16 − 194,1 ≈ 0,06 cm =
0,6 mm ; copy 4: 130 × tan 24° ≈ 57,9.

Check-up: 5 × 0,6 = 3 (5 ÷ 0,6 ≈ 8,3 ; 0,6 ÷ 5 = 0,12) ; 12 ÷ 0,8 = 15 (12 × 0,8 = 9,6) ; $\sqrt{6^2 + 8^2} = 10$ ;
7,46 → 7,5. Last round: 8 × 0,5 = 4 ; 3 ÷ 0,5 = 6 ; sort 240 × sin 14° ≈ 58,1 ; 50 ÷ sin 15° ≈ 193,2 ; 150 × tan 10° ≈
26,4 ; 120 ÷ cos 18° ≈ 126,2. Benches: sin 30° = 0,5 ; tan 45° = 1 ; 200 × tan 60° ≈ 346,4.

Scales: the palissade 600 × 450 px at 3 px/cm, its trap 400 × 600 px at 2 px/cm (at 3 px/cm it would be 900 px tall) ;
the wedge 400 × 300 px at 5 px/cm, tipped 300 × 400 ; the long wedge 480 × 200 px at 4 px/cm, tipped 200 × 480 ; the
« table basse » 500 × 240 px ; the 300 cm handrail at 30° 468 × 270 px at 1,8 px/cm ; the passerelle 857 px wide at
2,2 px/cm, 911 px with the 16° ramp (at 2,4 px/cm it would be 994 px: too wide) ; bench « La cale » at most 450 × 450,
bench « La palissade » at most 300 × 520 — all inside the scene (960 × 712) or the bench (770 × 620).

**Collisions (D12).** The script compared every (length ; angle) pair above and the copies' triples with the 50 cases
of this lesson's bank: none is taken. The chapter's two other lessons are being redesigned at the same time:
`world/story.test.js` must call `storiesOf({ unitOf: 'cosinus-sinus-tangente' })` at the build; a pair that collides
then is replaced, and the replacement written here.

## The voice

As in the chapter's lessons: `spoken` on `kit2d/spokenMath.js` (« sinus de vingt degrés », « BC sur AC », « 45 divisé
par sinus de 20 degrés » — never « fin de parenthèse »; « hypoténuse », « adjacent » checked by the ear); never a
question's options; every fixed sentence on screen is a line (the reasons of every wrong drop, tag, tarp and cut above
included); sentences built on HIS number (« Ta planche de 18,5 cm… ») stay text and are listed. `--count` first, later
passes with `--missing`; report the characters. Real CC0 recordings: tape unrolling, a saw, wood laid on wood, a prop's
click, a tarp, footsteps on a wooden plank, a dog's short bark at the end — one `SOURCES.md`.

## The walk — `apps/web/e2e/agility-club.mjs`, 1366×768

On the model of `automata-museum.mjs`, with `AG_FROM=<place>` to start at a place and `AG_NOVOICE=1` to run without the
voice: real mouse gestures (the tapes, the tipping, the props slid, the tarp, the phone composed, the stop and the
saw); a wrong try first in each place, asserting HIS piece / tape / quotient stays and the right value is not on
screen; the prediction run then a new case dealt; each copy with one wrong hole, then right; no formula wider than its
card; the four benches opened from the Fiche, a ready case and a challenge each; the map as a teacher and as a student;
`E2E_RESUME=1` once inside place 2 and place 4; the arcade run on the passerelle; the last round and the end card.

## The files

- World: `apps/web/src/lessons/common/gameworld/agilityClub/` (`AgilityClub.jsx`, `engine.js`, `art.js`, `field.js` —
  the triangles drawn exact, their roles, the props, the tarp, the cuts and their arithmetic —, `labs.js` (the four
  benches), `agilityClub.css`, `agilityClub.test.js`, `places/common.js`, `places/atelier.js`, `places/palissade.js`,
  `places/escalier.js`, `places/passerelle.js`), prefix `ag`, on `kit2d/place.js › placeKit` and the gesture library
  as it lands (the verbs named in the table of the shared rules).
- Lesson: `world/story.js` (the kit2d STORY), `world/story.test.js`, `world/voice.js`, `deck.js`, `deck.test.js`, the
  pack on `agility-club`; the blueprint's `flat` part rewritten (world, worldName « Le club d'agility », modules'
  slugs, titles and descriptions; `keys[*].example` moved from the treetop park to the agility course), then
  `npm run lesson:build -- cosinus-sinus-tangente`. `world/knowledge.js`, `revision.js`, `world/evidence.js`,
  `world/practice.js` are generated: never by hand.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`.
- Today's road (`world/places.js`, `world/yard.js`, `world/waves.js` on `tunable-world`) and their tests leave once
  nothing reads them. The kind `tunable/slope/` STAYS: `calculer-un-angle` and `resoudre-un-triangle-rectangle` still
  use it until they are rebuilt.

## The risks

1. **The chapter's three lessons are designed at the same time.** Their stories now differ (this one: a dog club's
   agility course; `resoudre-un-triangle-rectangle`: a skatepark; `calculer-un-angle`: a sailing base) and their
   (unknown, gesture) rows must not repeat this table's — in particular « tip a piece about a corner » and « drag a
   cover onto a side ». The skatepark's design also has wooden ramps, posts and a carpenter: the two must not end up
   looking alike (here grass, dogs, an A-frame, stairs and a passerelle; no skateboard). Read the three designs side by
   side before building any.
2. **Exact figures.** Every triangle is drawn from its lengths at one scale: the angle on screen must be the angle of
   the statement within 0,5°. A test recomputes each drawn angle from the drawn points.
3. **Place 1 can turn into labelling.** It stays a place because the wedge TIPS and the tapes stay on the wood while
   the roles move; if a playtest shows the tipping is missed, the tags must still not move by themselves.
4. **Place 4's phone does the arithmetic**: the decision (×, ÷, which key) is his, and the cut is judged on the
   assembled passerelle, never by a « juste / faux » banner. The phone is always in degrees; a radian mode is not
   shown. Open: the founder may want the student to type the long value himself instead of reading the phone.
5. **Cosine is a 4e word** whose lesson is not built: place 2 names it as « tu le connais » and the check-up does not
   ask its definition as a quotient; if the founder judges it unknown, window 2 must state it fully (it already does).
6. **No angle is computed here.** The bench challenges (« sin = 0,5 », « deux fois la hauteur ») are found by moving the
   palissade, never by Arcsin, which belongs to `calculer-un-angle`.
7. **A dog club** is a new everyday context; the founder has not yet seen an animal in a lesson world. If he refuses it,
   only the story layer changes (the obstacles stay right triangles of wood); the numbers do not.

**What the check changed (2026-12-11):** the story and world id (collision with `resoudre-un-triangle-rectangle`'s
`skate-park`), the people (Yanis and Malo were in the chapter's other designs; Jade, tried first, is in the sibling's bank), prefix `sk` → `ag`; the tipping pivots
about the right-angle corner (not the foot: about the foot it cannot land on the upright); the palissade's trap zooms
out to 2 px/cm (at 3 px/cm it was 900 px tall); the passerelle's scale 2,4 → 2,2 px/cm with a plank of 70 cm (the 16°
case overflowed at 994 px); the rapports bench scale and degree snap (30° and 45° could not be reached exactly in
cm); the round-down gap 1 mm → 0,6 mm and its line no longer gives the rounded value; place 2's wrong-name and
wrong-fraction lines no longer state where the right side goes; place 3's PRÉVOIR line (it wrote « ? » for a side that
is neither known nor wanted) and the reverse's missing reason on the rise; five copy holes that printed another hole's
answer (copy 1 « $KM^2$ », copy 2 the two printed fractions, copy 3 « $\cos 38^\circ$ », copy 4 « $\tan$ » twice, the
last copy « $\sin$ », « $AC$ » and « 45 »); copy 4's statement (a 1,3 m ground at 24° contradicted the 60 cm
passerelle); the last round's first slip (200 cm at 20° had been played in place 4) → 240 cm at 14°.
