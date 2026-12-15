# 2D design — `conversions-grandeurs-composees` on its own world « Le service des eaux » (`water-service`)

**Status:** designed on 2026-12-11 by the main session. Not validated by the founder. Every number below was
recomputed by a script the same day (`conversions-grandeurs-composees-nums.mjs`, kept in the session's scratchpad: 202
checks, it ends on « every line ok »; it also reads this lesson's bank through `kit/authoring/test/bank.js` and the
two other lessons of the chapter for collisions), then again by an independent adversarial script
(`conversions-grandeurs-composees-check.mjs`, 118 checks, « every line ok », with D12 run against the two sibling
DESIGN pages); `world/story.test.js` must recompute them again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** the
lessons already moved from `tunable-world` to kit2d — `histogramme` (`gameworld/schoolbagDay/`: a strip CUT into
pieces) and `trouver-le-pgcd` (`gameworld/nestBoxes/`, its `labs.js › benchOf` for the benches). The world it leaves,
`tunable-world` and its chapter story « Le centre aquatique » (the slide's radar, the pump room, the tiling and the
tank), stays reachable with `?monde=reglable` until nothing reads it.

## The brief — each skill and where it is taught

| Learning point                                                 | Key (id kept)                                  | Place                 |
| -------------------------------------------------------------- | ---------------------------------------------- | --------------------- |
| P1 — a speed between km/h and m/s                              | `K.vitesse` « Des km/h aux m/s »               | 1. La piste           |
| P2 — a flow in another unit (m³/h, L/min, L/s)                 | `K.debit` « Un débit, une autre unité »        | 2. Le banc des pompes |
| P3 — areas and volumes with powers of 10 ($1$ m³ $= 10^6$ cm³) | `K.puissance` « Aires et volumes »             | 3. La réserve         |

The three keys, their order and their ids stay (`lesson.blueprint.mjs › keys`, `world/yard.js › K`,
`world/knowledge.js`: `regle-*`, `erreur-*`, `exemple-*`, memos `vitesse`, `debit`, `puissance`): three places. The
modules of `lesson.config.js` keep their ids and numbers (01 `vitesse`, 02 `debit`, 03 `puissance`); their slugs,
titles and descriptions are rewritten (« La piste », « Le banc des pompes », « La réserve »), and so are the three
`exemple-*` cards and the blueprint's `keys[].example`, which still name the pool.

**Why three places, not four (A4bis).** The programme's second item, `3e.m3.r05` (« il vérifie la cohérence des
résultats du point de vue des unités »), has no situation of its own: it is the reflex of every conversion. It is a
BEAT in each place — the eye estimate of PRÉVOIR always asks « plus grand ou plus petit ? » before the number — and the
sort of the last round (« on multiplie / on divise »). Area and volume share one place because they share one gesture
(a sweep adds one direction, so one factor) and one unknown (the exponent).

## The story — its own, logical

Saturday of the open day at the **service des eaux** of a small town (the town's water service: its depot, its pump
test bench, the room where visitors learn what the town's reservoir holds — such open days are a real habit of French
towns). Zéro and a group of collégiens visit with the agent who guides them: the depot's track and its speed sign, the
pumps' test bench, the « mètre cube de démonstration » that shows what a cubic metre of water is. A calm visit: no
flood, no emergency, no work in progress.

- **Zéro** walks inside the depot (on foot in the yard, by the bench, in the visitors' room). The ride between two
  places is the kit's (A20), identical; at its arrival sign Zéro leaves the bike at the depot's gate and walks in.
- **People:** Nadia, the agent who guides the visit (she sets the goals), Inès and Malik (two collégiens of the
  visit), Bastien (the visitor whose mistakes are discussed). Not the sibling lesson's names (Agathe Morel, Clara,
  Yanis, Théo).
- **Words before the first window:** « vitesse », « km/h », « m/s » read « mètres par seconde » (lesson 2 of the
  chapter); « la bande de l'heure » (the GPS's printed strip) and « la pièce d'une seconde » are shown before being
  used. « Débit » is said from place 2 only; « puissance de 10 », « exposant » from place 3 only.
- No money, no brand, no ticket, no emergency.

**Used elsewhere, so not here:** the fire station and its JSP (`grandeurs-composees`, this chapter's lesson 2, designed
the same day — this page first told the same story and was moved), the chocolate workshop (`volume-boule-et-assemblages`),
cargo-bike deliveries, food truck, rocket club, snow week, orchard, panoramic tower,
party road, posters, BD festival, cake frame, judo, talent show, science stand, schoolbags, honey harvest, nest boxes,
mural, automata museum, pyramids, treetop park, the swimming pool (this lesson's old story, and the chapter's),
school fair, shared garden, film club, juice bar, canal lock and market, print workshop, hike, tower's lifts. **The
bank** speaks of cars, buses, trains, a cheetah, a falcon, a dolphin, garden taps, a shower, cellar pumps, tablecloths,
fields, a terrace, a leaking tap: its stories are not used, and none of its pairs (the script, above).

## The opening question

**Asked at the start, by instinct:** « Dans la cour du dépôt, un panneau limite la vitesse à $20$ km/h. Le petit
chariot électrique des agents roule à $6$ m/s. Dépasse-t-il la limite ? » Answers (shuffled): « Non : $6$ est bien plus
petit que $20$ », « Oui », « On ne peut pas comparer des m/s et des km/h ».

**Proved at the end** as a brevet copy: in one hour, $6 \times 3\,600 = 21\,600$ m, so $21{,}6$ km/h; $21{,}6 > 20$:
the cart goes over the limit. The end card shows his opening answer beside « Oui : $21{,}6$ km/h ».

## Rules shared by the three places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale (the depot's walls pale stone and
  sky blue, never a saturated wall), shapes and handles brand blue.
- The formula line is at the top, centred, in KaTeX; units are text inside the formula (`\text{ m/s}`), thousands
  spaced (`43\,200`), decimals with a comma (`43{,}2`).
- **The world judges.** What he sets is RUN: the piece is laid on the track and the truck drives one second, the water
  pours for the time he wound, the bricks fill the cage. What he set stays on screen.
- A card's formula fits the card: one `$…$` per « = ». Formulas are read through `kit2d/spokenMath.js`; « km/h » is
  read « kilomètres par heure », « m³/h » « mètres cubes par heure », « $10^6$ » « dix puissance six ».
- A number is typed (`43,2` and `43.2` both accepted, spaces in `500 000` too). A wrong answer keeps his value, says
  what is wrong with HIS answer, never the right one, never « faux ». A prediction is run, then a new case is dealt.
  Choices are shuffled at display.
- **No line of a copy prints the answer of another hole**: the same number asked twice is a hole twice. A test checks
  it for the four copies.
- A drop is accepted anywhere on the object he sees; a refused piece glides back. Every drag snaps (ticks, edges) —
  no fine motor skill is ever the obstacle.
- A beat's final answer stays at least 2.5 s on screen when the voice is off.
- **One unknown per place:** the DISTANCE OF ONE SECOND (or of one hour) — place 1; the VOLUME OF ONE NEW UNIT OF TIME
  — place 2; the EXPONENT of 10 between two units of area or volume — place 3.

| Place | Unknown | Gesture | Object |
| --- | --- | --- | --- |
| La piste | the metres of one second (km/h → m/s), the km of one hour (m/s → km/h) | CUT a strip at every tick (one drag of the cutter along the ticks; library: split-into-equal-parts `split`), then REPEAT a piece along a ruler (stamp-repeated-images `repeat`) | the GPS's « bande de l'heure », the track's plan, the truck |
| Le banc des pompes | the litres of one second, the m³ of one hour | ROTATE a clock hand about its centre (wind the clock; library: rotate-about-a-pivot `turn`, snapped to 60 steps a turn): the water runs as long as he wound | the station's clock, the nozzle, the 10 L bucket, the 1 m³ cages |
| La réserve | the exponent of 10 | SWEEP: drag a row sideways into a layer, drag the layer up into a cube (extrude; library: stretch-to-length `stretch` on each edge, the bricks drawn by the world as in stack-cubes `cubes`) | the demonstration cage of 1 m³, the one-litre bricks, the loupe |

## Place 1 — « La piste » (`piste`, key `K.vitesse`)

**The unknown:** how many metres in ONE second — the same speed, told per second; and back, how many km in one hour.

**The scene:** the depot's track along the yard, seen at life size in the lower half (the truck, the agents'
electric cart, Inès, Malik, Zéro, the yard's speed sign « 20 »). Above it, two strips across the scene:

- **« La bande de l'heure »** (y ≈ 90): the GPS's printed strip for one hour of driving, 840 px. Top edge: the
  distance, in metres; bottom edge: the duration, with a tick every minute (60 ticks, 14 px apart).
- **The track's plan** (y ≈ 250): the track seen from above, 0 to 84 m at 10 px per metre, a post every 12 m, the
  truck's icon at 0. A piece laid on it shrinks to this scale with a visible slide (its label stays) — the plan is the
  only place where a length is measured.

**VIVRE, goal 1 — « Couper l'heure ».** Nadia: « Le camion-citerne sort à $43{,}2$ km/h. Combien de mètres avance-t-il à
chaque seconde ? » The truck's dashboard (its GPS) shows « 43,2 km/h »; the strip reads « $43\,200$ m » over « $1$ h ». First time
only, a dotted path shows the gesture. He drags the cutter along the strip: it clicks at each minute tick and cuts
there. A cut strip lies in thin parts; he drags ONE part down: it opens to the full width and reads « $720$ m » over
« $1$ min », now with a tick every second. He cuts again; one part reads « $12$ m » over « $1$ s ». He lays it on
the plan: it covers 120 px. The truck drives: at every second of the clock it advances exactly one piece; after 7 s it
has crossed the 84 m. « $43{,}2$ km/h, c'est $12$ m à chaque seconde : $12$ m/s. »

- He stops the cutter half-way: the parts on the left last one minute each, the rest is one long part. He picks the
  long one: « Ta part dure $30$ min : elle ne dit pas ce que fait le camion en une minute. »
- He lays the one-minute part on the plan: it runs off the plan; the truck moves one piece's worth in one SECOND of
  the clock only if the piece is of one second: « Ta pièce dure une minute : le camion met $60$ s à la parcourir. »

**VIVRE, goal 2 — « Recoller l'heure ».** « Malik arrive à vélo à $3{,}5$ m/s. Le tableau de la cour affiche des
km/h. » A piece « $3{,}5$ m » over « $1$ s » lies at the left end of a rail drawn where the hour's strip was (y ≈ 90, 840 px,
a tick every second, 14 px apart). He drags it to the right: one copy
is laid at each tick; at the 60th the copies fuse into « $210$ m » over « $1$ min ». The rail now ticks every minute (the same 14 px); he drags that one along the minute
ticks: « $12\,600$ m » over « $1$ h », that is « $12{,}6$ km ». The yard's board lights « $12{,}6$ km/h ».

- He stops at 59 copies: « Ta bande dure $59$ s : il manque une seconde pour faire une minute. »

**DIRE**

1. « Pour passer de $43{,}2$ km/h aux m/s, on a… » Right: « écrit la distance en mètres et la durée en secondes, puis
   divisé. » Wrong: « divisé par $1\,000$. » (« $43{,}2 \div 1\,000 = 0{,}0432$ : le camion n'avancerait que de $4{,}32$ cm par
   seconde. »), « divisé $43\,200$ par $60$. » (« $720$ m, c'est la pièce d'une minute, pas d'une seconde. »).
2. « Une pièce de $1$ m par seconde, recollée sur une heure, fait… » Right: « $3\,600$ m, soit $3{,}6$ km/h. » Wrong:
   « $60$ km/h. » (« Une heure n'a pas $60$ secondes : la bande s'arrête à une minute. »), « $3\,600$ km/h. » (« Ta
   pièce fait $1$ m, pas $1$ km : recollée, elle donne des mètres. »).

**PRÉVOIR.** « Sur la route, le camion roule à $63$ km/h. » First by eye (r05): « En m/s, le nombre sera… plus grand que
$63$ / plus petit que $63$ ». Then he types the metres of one second; HIS piece is laid on the plan, then the truck
drives one second from the same start: its advance (17,5 m, 175 px) is drawn beside his piece. A new case is dealt:
$27$ km/h → $7{,}5$ ; $81$ km/h → $22{,}5$ ; $9$ km/h (Malik jogging) → $2{,}5$.

**VARIER**

- **The other way:** « Le drone qui inspecte le château d'eau vole à $17$ m/s. En km/h ? » He may glue the piece or use $3{,}6$:
  $17 \times 3{,}6 = 61{,}2$ km/h. His typed number lights the board; the drone crosses the plan.
- **The trap — an « allure »:** Inès's running watch reads « $5$ min/km ». Bastien: « Je fais $5 \times 3{,}6 = 18$
  km/h. » « Que fait vraiment Inès en une heure ? » A piece « $1$ km » over « $5$ min » is glued along the hour: 12
  pieces. He types $12$ km/h. Wrong $18$: « $18$ km/h, ce serait $1$ km toutes les $3$ min $20$ s. » « Une allure n'est
  pas une vitesse : c'est une durée pour une distance. »
- **Bastien's mistake:** « $43{,}2$ km/h $= 43\,200 \div 60 = 720$ m/s. » « Qu'a-t-il oublié ? » Right: « Il a divisé une
  seule fois par $60$ : $720$ m, c'est une minute de trajet. » Wrong: « Il fallait diviser par $1\,000$. » (« $43\,200
  \div 1\,000 = 43{,}2$ : on revient aux kilomètres. »), « Rien. » (the world lays his 720 m piece: 7 200 px, more than
  eight plans: « En une seconde, son camion sortirait de la ville. »). Then he corrects: he types the second division.

**ÉCRIRE — the copy.** « Sur la route de l'exercice, le GPS du camion indique une vitesse moyenne de $64{,}8$ km/h. La
rue du dépôt mesure $180$ m. 1) Combien de mètres le camion parcourt-il en une heure ? 2) Convertis sa vitesse en
m/s. 3) En combien de secondes parcourt-il la rue ? »

- « En une heure, il parcourt [[64800]] m. »
- « Une heure dure [[3600]] s, donc sa vitesse est de [[18]] m/s. »
- « Il parcourt la rue en [[10]] s : on [[divise|multiplie]] la distance par la vitesse. »

## Place 2 — « Le banc des pompes » (`pompes`, key `K.debit`)

**The unknown:** the volume that flows during ONE unit of the new duration (a second, an hour), in the new unit of
volume.

**The scene:** the pumps' test bench in the yard. On the left (x 20–200), the pump panel and its plate « Pompe n° 3 :
$450$ L/min ». In the middle (x ≈ 300), the nozzle on its stand above a graduated 10 L bucket (60 × 80 px, a line every
litre). Over the bench, the depot's big clock (centre (300, 170), radius 90), its second hand at 12; a minute hand joins
in goal 2. On the right, the yard (x 430–934, y 260–652) where 1 m³ cages (the transparent cubes of the depot, 56 px
each) wait in rows of 9: 7 rows fit, enough for the 60 cages of VARIER. The formula line: « $450$ L en $1$ min ».
The bucket and the cages are a REPLAY of the dial, not a simulation: what they hold is always the flow times the
duration the hands show (turning a hand back lowers the water); the goal is judged when he lets go of the hand.

**VIVRE, goal 1 — « Une seconde ».** Nadia: « La fiche de la nouvelle pompe compte en litres par seconde. »
He turns the clock's second hand (it snaps to each second): the valve opens as long as he winds, the water falls in
the bucket and its level line follows. He lets go at 1 s: the bucket holds $7{,}5$ L (room left: $2{,}5$ L). The plate gains
a line « $7{,}5$ L/s ».

- He winds a whole turn with the bucket under: the bucket is full at $1{,}3$ s (between the 1st and the 2nd
  snap), the rest runs to a cage: $10$ L in the bucket, $440$ L in the cage, $450$ L in $60$ s. « En une minute, il coule $450$ L : le seau ne suffit plus. »

**VIVRE, goal 2 — « Une heure ».** « La réserve se compte en mètres cubes par heure. » The minute hand joins; he winds
it: each minute pours 450 L into the cages, a cage that fills (at minutes 3, 5, 7, 9, 12, 14…: the $k$-th at
$\lceil 1\,000k / 450 \rceil$) writes « $1$ m³ $= 1\,000$ L » and closes. A full turn:
27 cages, 3 rows of 9 — « $27\,000$ L en $1$ h, soit $27$ m³/h. »

**DIRE**

1. « De $450$ L/min aux L/s, on… » Right: « divise par $60$ : en une seconde, il coule $60$ fois moins. » Wrong:
   « multiplie par $60$. » (« $27\,000$ L en une seconde : le seau déborderait $2\,700$ fois. »), « divise par $100$. »
   (« Une minute ne dure pas $100$ secondes. »).
2. « $27\,000$ L/h, c'est $27$ m³/h. Pourquoi ? » Right: « Un mètre cube contient $1\,000$ litres. » Wrong: « On a
   divisé par $60$. » (« La durée n'a pas changé : c'est toujours une heure. »), « On a changé les heures en minutes. »
   (« Le m³/h compte encore par heure. »).

**PRÉVOIR.** « La motopompe vide une cave inondée à $42$ m³/h. Nadia veut des L/min. » First by eye: « En une minute,
plus ou moins qu'une cage de $1$ m³ ? ». Then he types; the clock runs one minute and HIS level line is drawn on the
cage beside the real one ($700$ L). Cases dealt after it: $33$ m³/h → $550$ L/min ; $1{,}2$ m³/min → $20$ L/s ;
$13$ L/s → $46{,}8$ m³/h (here both units grow: the hour is longer, the m³ is bigger — the eye estimate asks which wins).

**VARIER**

- **The other way:** « Le poteau incendie de la rue débite $1\,000$ L/min. Le règlement compte en m³/h. » He winds the
  hour: $60$ cages. He types $60$ m³/h.
- **The trap — a volume, not a flow:** « Le camion emporte $3{,}5$ m³ d'eau. Bastien veut l'écrire en L/min. » Three
  cards: « $3\,500$ L/min », « $58{,}3$ L/min », « On ne peut pas : c'est un volume ». The clock is wound: the truck's
  tank does not pour by itself — no duration, no flow. Right: the third; then « $3\,500$ L » typed.
- **Bastien's mistake:** « $42$ m³/h $= 42\,000$ L/min. » « Qu'a-t-il oublié ? » Right: « Il a converti le volume, pas
  la durée : $42\,000$ L, c'est en une heure. » Wrong: « $1$ m³ ne fait pas $1\,000$ L. » (« Une cage de $1$ m³ contient
  bien $1\,000$ L. »), « Rien. » (the clock runs one minute with HIS flow: 42 cages fill in that minute and the yard
  floods: « Avec ton débit, $42$ cages en une minute : en une heure, $2\,520$ cages. »). He corrects.

**ÉCRIRE — the copy.** « La citerne du camion contient $3{,}3$ m³ d'eau. La pompe n° 1 la vide à $660$ L/min. 1) Convertis
le volume de la citerne en litres. 2) En combien de minutes la pompe vide-t-elle la citerne ? 3) Exprime le débit de la
pompe en L/s. »

- « $1$ m³ $= 1\,000$ L, donc la citerne contient [[3300]] L. »
- « Elle est vidée en [[5]] min. »
- « En une seconde, il coule $60$ fois [[moins|plus]] qu'en une minute : le débit est de [[11]] L/s. »

## Place 3 — « La réserve » (`reserve`, key `K.puissance`)

**The unknown:** the exponent of 10 between two units of area or of volume.

**The scene:** the visitors' room. For the open day the agents build « le mètre cube de démonstration »: an empty cage of 1 m
edge, drawn in cavalier perspective (1 m = 300 px, a ruler of 10 dm on each edge), a pile of one-litre bricks (each a
cube of 1 dm, 30 px), the cage's front face at x 60–360, y 300–600, its cavalier depth 150 px at 45°;
and, at x 600–900, y 220–520, a loupe on a stand (inside it, one brick seen at 300 px, with a ruler of 10 cm). On the wall,
the plate of the town's reservoir, « Réservoir du quartier », still blank. The formula line: « $1$ m $= 10$ dm ».

**VIVRE, goal 1 — « Le fond ».** Malik: « D'abord le fond de la cage : combien de carrés d'un décimètre ? » He drags a
first brick to the corner, then drags its right side along the bottom edge: a brick is laid at each dm tick — a row of
10, « $\times 10$ ». He drags the row backwards across the floor: a row at each tick — the floor is covered,
« $10 \times 10 = 10^2$ ». The floor is 1 m²: « $1$ m² $= 10^2$ dm² ». Then the loupe: on one floor square of 1 dm², he
sweeps a row of 10 cm and a layer: « $1$ dm² $= 10^2$ cm² ». The floor's plate: « $1$ m² $= 10^2 \times 10^2 = 10^4$
cm² ».

- He stops the floor at 8 rows: « Le fond n'est pas couvert : il reste une bande de $2$ dm. »

**VIVRE, goal 2 — « Remplir la cage ».** « Maintenant le mètre cube. » He drags the floor layer up: a layer at each dm
tick, 10 layers: « $10 \times 10 \times 10 = 10^3$ briques d'un litre » — $1$ m³ $= 10^3$ dm³ $= 10^3$ L. In the loupe,
one brick swept the same way: $10^3$ cm³. The plate: « $1$ m³ $= 10^3 \times 10^3 = 10^6$ cm³ ». Three sweeps, three
factors: the exponent counts the directions, each times the exponent of the length.

**DIRE**

1. « Pourquoi $1$ m² $= 10^4$ cm², et pas $10^2$ ? » Right: « $100$ cm dans un sens et $100$ cm dans l'autre :
   $100 \times 100$. » Wrong: « Parce que $1$ m $= 100$ cm. » (the world lays his $100$ cm²: a strip 1 m long and 1 cm
   wide on the floor: « $100$ cm², c'est cette bande. »), « Parce qu'un carré a $4$ côtés. » (« Les côtés ne
   s'additionnent pas : l'aire compte deux directions. »).
2. « $1$ m³ $= 10^{?}$ L » Right: « $3$ : un litre est un décimètre cube, et il y a $10$ dm dans chaque direction. »
   Wrong: « $6$ » (« $10^6$, ce sont des cm³ : un litre est bien plus gros. »), « $2$ » (« $10^2$ briques couvrent le
   fond : la cage n'est pas remplie. »).

**PRÉVOIR.** « Pour la démonstration, un bac contient $0{,}5$ m³. Combien de cm³ ? » First by eye: « plus ou moins d'un
million ? » Then he types; the cage fills to half its height and the count beside it reads HIS number, then the real
one ($500\,000$). Cases dealt after it: $7$ m² → cm² ($70\,000$) ; $3{,}2$ dm³ → cm³ ($3\,200$) ; $2$ km² → m²
($2\,000\,000$: the loupe turned the other way, a km is $10^3$ m, two directions, $10^6$).

**VARIER**

- **The other way:** « La bâche du camion mesure $35\,000$ cm². En m² ? » Toward a bigger unit, the number shrinks: he
  types $3{,}5$. His bâche is laid on the floor grid: three and a half floors.
- **The trap — a length:** « Un tuyau mesure $40$ m. En cm ? » Only the row is swept: one direction, $10^2$: $4\,000$
  cm. Wrong $400\,000$: « Tu as balayé un fond : un tuyau n'a qu'une direction. »
- **Bastien's mistake:** « $4$ m² $= 400$ cm². » « Qu'en dis-tu ? » Right: « Il a converti l'aire comme une longueur :
  il faut $10^4$. » Wrong: « Il fallait $4 \times 10^6$. » (« $10^6$, c'est pour un volume. »), « C'est juste. » (his
  $400$ cm² laid as a strip of 4 m by 1 cm on the 4 m² floor). He types $40\,000$.

**ÉCRIRE — the copy.** « Le réservoir du quartier contient $175$ m³ d'eau. Sa bâche de couverture a une aire
de $70$ m². 1) Combien de litres contient la réserve ? 2) Exprime l'aire de la bâche en cm². »

- « $1$ m³ $= 10^{[[3]]}$ L, donc la réserve contient [[175000]] L. »
- « $1$ m² $= 10^{[[4]]}$ cm² : vers une unité plus petite, on [[multiplie|divise]]. »
- « La bâche mesure [[700000]] cm². »

## The windows — the three keys

Each window states what its place made him live: icon, title, idea, formula, method (three lines), trap, « Au brevet »,
and on its larger right half the BENCH — a live manipulation of the rule's own unknown, about 770 × 620 px, its formula
line on top, centred, following his hand. A bench shows, it never marks him; it is never on the resume tape. Wording
from the blueprint's `keys[].sheet` and `world/knowledge.js`, shortened to a card, its examples rewritten to the depot.

| Key           | Formula                                                                              | Trap                                                   |
| ------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------ |
| `K.vitesse`   | $43{,}2$ km/h $= \dfrac{43\,200 \text{ m}}{3\,600 \text{ s}}$ $= 12$ m/s              | converting the distance and forgetting the duration; an hour taken as 60 s |
| `K.debit`     | $450$ L/min $= \dfrac{450 \text{ L}}{60 \text{ s}}$ $= 7{,}5$ L/s                     | multiplying toward a shorter duration; forgetting $1$ m³ $= 1\,000$ L |
| `K.puissance` | $1$ m³ $= 10^3$ dm³ $= 10^6$ cm³ ; $1$ m² $= 10^4$ cm²                               | converting an area or a volume like a length           |

**Window 1 — 🚚 « Des km/h aux m/s ».** Idea: « Une vitesse en km/h donne les kilomètres d'une heure. Pour la dire en m/s,
j'écris la distance en mètres, la durée en secondes, et je refais le quotient. La vitesse ne change pas : seule son
unité change. » Method: 1. Les mètres d'une heure : $\times 1\,000$. 2. Une heure $= 3\,600$ s : je divise. 3. Dans
l'autre sens, les mètres d'une heure ($\times 3\,600$), puis des km. Repère : $1$ m/s $= 3{,}6$ km/h. Au brevet: the
copy of place 1, in its words.

**Bench 1 — « La bande de l'heure ».** Top, centred: $\dfrac{d \text{ m}}{t \text{ s}} = v \text{ m/s}$, live. The
strip (700 px) whose distance he sets by dragging its right end (0 to $129{,}6$ km/h, 144 snaps of $0{,}9$ km/h,
so every ready case and challenge falls on a snap) or types; the cutter
he drags along the ticks (cuts at every minute, then at every second of a part); a part pulled onto an 84 m plan where
the truck runs one second per piece; « Recoller »: a piece of $v$ m in 1 s (typed) dragged along the second ticks,
then the minute ticks. Ready cases: « Le camion : $43{,}2$ km/h », « $1$ m/s » (→ $3{,}6$ km/h), the trap « Couper une seule
fois » (the piece of 1 min: the formula reads « m/min », and the truck needs 60 s to cover it), « L'allure : $5$ min/km »
(12 pieces in an hour). Challenges: « Une pièce de $16$ m par seconde : quelle vitesse en km/h ? » ($57{,}6$), « Règle
la bande pour que la pièce d'une seconde ait la longueur du camion, $8$ m » ($28{,}8$ km/h).

**Window 2 — 💧 « Un débit, une autre unité ».** Idea: « Un débit se convertit comme une vitesse : je convertis le
volume ($1$ m³ $= 1\,000$ L), puis la durée ($1$ h $= 60$ min, $1$ min $= 60$ s), et je refais le quotient. » Method:
1. Le volume dans la nouvelle unité. 2. Vers une durée plus courte, il coule moins : je divise ; plus longue, je
multiplie. 3. J'écris le résultat avec ses deux unités. Trap: « $42$ m³/h $= 42\,000$ L/min : le volume converti, la
durée oubliée. » Au brevet: the copy of place 2.

**Bench 2 — « L'horloge des pompes ».** Top, centred: « $V$ L en $t$ s » → « $\dfrac{V}{t}$ L/s », live. The clock he
winds (second hand, minute hand; snaps to whole seconds and minutes), the nozzle, the bucket and the cages; the flow
typed, its unit chosen by tapping the plate (L/s, L/min, m³/h). Ready cases: « $450$ L/min », « $27$ m³/h », « Le
poteau : $1\,000$ L/min », the trap « $\times 60$ vers la seconde » (the bucket overflows: the formula shows $27\,000$
L in $1$ s). Challenges: « Règle un débit qui remplit exactement une cage de $1$ m³ en $8$ min » ($125$ L/min),
« $0{,}6$ m³/min : combien de litres par seconde ? » ($10$ L/s).

**Window 3 — 🧊 « Aires et volumes ».** Idea: « Dans $1$ m il y a $10^2$ cm. Une aire a deux directions : $1$ m²
$= 10^2 \times 10^2 = 10^4$ cm². Un volume en a trois : $1$ m³ $= 10^6$ cm³. Le litre est le décimètre cube :
$1$ m³ $= 10^3$ L. » Method: 1. L'exposant de la longueur ($1$ m $= 10^2$ cm). 2. Fois $2$ pour une aire, fois $3$
pour un volume. 3. Vers une unité plus petite je multiplie, vers une plus grande je divise. Trap: « $4$ m² $= 400$ cm² :
une aire convertie comme une longueur. » Au brevet: the copy of place 3.

**Bench 3 — « Le cube à balayer ».** Top, centred: $1 \text{ m}^3 = 10^2 \times 10^2 \times 10^2 = 10^6 \text{ cm}^3$,
live, its exponents lighting as he sweeps. A cage whose edge is one big unit (km, m, dm or cm, chosen on a dial) and
its small unit (m, dm, cm or mm); he drags a row, sweeps it into a layer, raises the layer into a cube; each sweep
writes « $\times 10^k$ » on the cage's edge; a value typed under the cage is converted live, with « on multiplie / on
divise ». Ready cases: « m² → cm² », « m³ → L », « m³ → cm³ », the trap « Une longueur : le tuyau de $40$ m » (one sweep
only, $10^2$), « dm³ → L » (the same cube: $10^0$). Challenges: « $1$ km² $= 10^{?}$ m² » ($6$), « $1$ cm³ $= 10^{?}$
mm³ » ($3$).

**Mistake families** (named in `story.js`, one repair sentence each; the second of a family since the last repair opens
a repair on HIS numbers, A8): `duree` (converts the distance or the volume, forgets the duration — repair: his strip
cut on the top edge only; he cuts the bottom edge and watches the piece shrink), `soixante` (an hour taken as 60 s, or a
minute as 100 s — repair: the clock wound one hour, the seconds counted on its dial), `sens` (multiplies toward a
smaller number — repair: one second of water and one minute of water side by side, he says which bucket holds more,
then ONE choice between two writings « $450 \div 60$ » / « $450 \times 60$ »), `volume` (forgets $1$ m³ $= 1\,000$ L),
`ligne` (an area or a volume converted like a length — repair: his strip of 1 cm laid on the floor he swept), `allure`
(a min/km taken for a km/h). Repair gestures are designed for `duree`, `soixante`, `sens` and `ligne`; `volume` and
`allure` keep their reason only (`Planned`).

## The check-up — knowledge only, easy first, no clock, never evidence

« $1$ h, c'est… » ($60$ min ; wrong $100$ min « Une heure n'est pas coupée en centièmes. », $24$ min « $24$, ce sont
les heures d'une journée. ») · « $1$ h, c'est… » ($3\,600$ s ; wrong $360$ s « $360$ s, ce sont $6$ minutes. », $60$ s
« $60$ s, c'est une minute. ») · « $7$ km, c'est… » ($7\,000$ m ; wrong $700$ m « $700$ m, c'est moins d'un kilomètre. »,
$70\,000$ m « $70\,000$ m, ce sont $70$ km. ») · « $1$ m³ d'eau, c'est… » ($1\,000$ L ; wrong $100$ L « $100$ L tiennent
dans une baignoire à moitié pleine. », $10$ L « $10$ L, c'est un seau. ») · « $10^4$ vaut… » ($10\,000$ ; wrong $40$
« $40$, c'est $10 \times 4$. », $1\,000$ « $1\,000$, c'est $10^3$. »). Topics: « Changer d'unité : km/h, m/s, L/min »
and « Puissances de 10 et préfixes » (names: the 4e lessons are not built), « Vitesse, débit, masse volumique » (link).

## The last round

1. **The parcel run — five questions:** « $32{,}4$ km/h, c'est… » ($9$ m/s ; wrong $540$ m/s « $32\,400 \div 60$ : les
   mètres d'une minute. », $116{,}64$ m/s « Une seconde est plus courte qu'une heure : le nombre ne peut pas grandir. »)
   · « $11$ m/s, c'est… » ($39{,}6$ km/h ; wrong $660$ km/h « $11 \times 60$ : les mètres d'une minute. », $39\,600$ km/h
   « $39\,600$, ce sont des mètres. ») · « $390$ L/min, c'est… » ($6{,}5$ L/s ; wrong $23\,400$ L/s « Plus en une seconde
   qu'en une minute ? », $3{,}9$ L/s « Une minute ne dure pas $100$ secondes. ») · « $1$ m³ $=$ … cm³ » ($10^6$ ; wrong
   $10^2$ « $10^2$ : les centimètres d'UN côté. », $10^3$ « $10^3$ cm³, c'est un litre. ») · « $2{,}5$ m², c'est… »
   ($25\,000$ cm² ; wrong $250$ cm² « Une aire convertie comme une longueur. », $2\,500\,000$ cm² « $10^6$, c'est pour un
   volume. »).
2. **The sort — four notebooks,** two trays « on multiplie », « on divise » (r05: the direction before the number):
   $75{,}6$ km/h en m/s (divise, $21$) · $14$ m/s en km/h (multiplie, $50{,}4$) · $840$ L/min en L/s (divise, $14$) ·
   $0{,}8$ m³ en L (multiplie, $800$).
3. **The opening problem as a brevet copy:** « Dans la cour du dépôt, la vitesse est limitée à $20$ km/h. Le
   chariot électrique des agents roule à $6$ m/s. 1) Quelle distance parcourrait-il en une heure à cette vitesse ?
   2) Exprime sa vitesse en km/h. 3) Dépasse-t-il la limite ? »

   - « En une heure : $6 \times 3\,600 =$ [[21600]] m. »
   - « Sa vitesse est de [[21,6]] km/h. »
   - « Il [[dépasse|ne dépasse pas]] la limite de $20$ km/h. »

**End card:** his opening answer beside the proved one, « Oui : $21{,}6$ km/h ».

## The numbers — all recomputed

Speeds: $6$ m/s → $21\,600$ m → $21{,}6$ km/h $> 20$ · $43{,}2$ km/h → $43\,200$ m → $720$ m/min → $12$ m/s ($43\,200
\div 3\,600$ too) ; $84 \div 12 = 7$ s ; the half-cut part lasts $30$ min · $3{,}5$ m/s → $210$ m/min
→ $12\,600$ m/h → $12{,}6$ km/h · $1$ m/s → $3{,}6$ km/h · $43{,}2 \div 1\,000 = 0{,}0432$ · $63$ → $17{,}5$ ; $27$ → $7{,}5$ ;
$81$ → $22{,}5$ ; $9$ → $2{,}5$ · $17$ m/s → $61{,}2$ km/h · $5$ min/km → $60 \div 5 = 12$ km/h ; $18$ km/h → $1$ km in
$200$ s $= 3$ min $20$ s ; $5 \times 3{,}6 = 18$ · $720 \div 84 \approx 8{,}6$ plans · $64{,}8$ km/h → $64\,800$ m → $18$ m/s ;
$180 \div 18 = 10$ s.

Flows: $450$ L/min → $7{,}5$ L/s ($10 - 7{,}5 = 2{,}5$ L of room ; full at $10 \div 7{,}5 \approx 1{,}3$ s ; $440$ L to the
cage) ; cages close at minutes $\lceil 1\,000k/450 \rceil$ = 3, 5, 7, 9, 12, 14 … 60 ; → $27\,000$ L/h $= 27$ m³/h, $27 = 3 \times 9$ cages ·
$450 \div 100 = 4{,}5$ · $42$ m³/h → $700$ L/min $< 1\,000$ ; $33$ → $550$ ; $1{,}2$ m³/min → $20$ L/s ; $13$ L/s →
$46{,}8$ m³/h · $1\,000$ L/min → $60$ m³/h ($60$ cages: 7 rows of 9, $392$ px) · $3{,}5$ m³ $= 3\,500$ L · $42\,000$ L $= 42$ cages · $3{,}3$ m³ $= 3\,300$ L ;
$3\,300 \div 660 = 5$ min ; $660 \div 60 = 11$ L/s.

Areas and volumes: $10 \times 10 = 10^2$ ; $10^2 \times 10^2 = 10^4$ ; $10^3 \times 10^3 = 10^6$ ; $10 - 8 = 2$ dm ·
$0{,}5$ m³ $= 500\,000$ cm³ $< 10^6$ ; $7$ m² $= 70\,000$ cm² ; $3{,}2$ dm³ $= 3\,200$ cm³ ; $2$ km² $= 2\,000\,000$ m² ·
$35\,000$ cm² $= 3{,}5$ m² · $40$ m $= 4\,000$ cm · $4$ m² $= 40\,000$ cm² · $175$ m³ $= 175\,000$ L ; $70$ m² $= 700\,000$
cm² ; depth $175 \div 70 = 2{,}5$ m.

Benches: $16$ m/s → $57{,}6$ km/h ; $8$ m/s → $28{,}8$ km/h (both, $43{,}2$, $3{,}6$ and $129{,}6$ are multiples of the $0{,}9$ snap) ; $1\,000 \div 8 = 125$ L/min ; $0{,}6$ m³/min → $10$ L/s ;
$1$ cm³ $= 10^3$ mm³. Check-up: $60$, $3\,600$, $7\,000$, $1\,000$, $10\,000$ ; $360$ s $= 6$ min ; $70\,000$ m $= 70$
km. Last round: $32{,}4$ → $9$ (wrong $540$, $116{,}64$) ; $11$ → $39{,}6$ (wrong $660$, $39\,600$) ; $390$ → $6{,}5$
(wrong $23\,400$, $3{,}9$) ; $2{,}5$ m² → $25\,000$ (wrong $250$, $2\,500\,000$) ; sort $75{,}6 \div 3{,}6 = 21$,
$14 \times 3{,}6 = 50{,}4$, $840 \div 60 = 14$, $0{,}8 \times 1\,000 = 800$.

Scales: plan $840 \div 84 = 10$ px/m ; $12$ m → $120$ px ; $17{,}5$ m → $175$ px ; Bastien's $720$ m → $7\,200$ px ;
the strip $840 \div 60 = 14$ px a minute ; cage $1$ m $= 300$ px, $1$ dm $= 30$ px ; loupe $1$ dm $= 300$ px, $1$ cm $= 30$
px ; 27 cages of 56 px in rows of 9: $504$ px. No graph in this lesson: A9 and A19 do not apply; the only measured
lengths are on the plan and in the cage, each at one scale.

**Collisions (D12).** Every pair the story plays (opening, places, benches, last round, sort — 43 pairs) is played once,
and no pair of two numbers ≥ 10 stands on one line of the bank (`readBank`, `linesWithBoth`); none stands on one line
of the two other lessons of the chapter (`grandeurs-composees`, `volume-boule-et-assemblages`: their `world/*.js` and
blueprints as they were on 2026-12-11 — both are being redesigned the same day: re-read at the build). Replaced on the
way: the bank's 72/20 and 36/10 (benches → 16/57,6 and 8/28,8), and headline numbers the bank writes (240, 14 400,
350, 480, 2 000, 120, 150, 200, 250, 300 → Malik's 3,5 m/s, 33 m³/h, 660 L/min (was 420, then taken by `grandeurs-composees`), the 40 m hose, the 175 m³ reserve,
125 L/min, 0,8 m³). `world/story.test.js` must read the same sources again; a pair that collides at the build is
replaced, and the replacement written here.
**Cross-check with the chapter's two new pages (2026-12-11, evening).** `grandeurs-composees` (« Les jeunes
sapeurs-pompiers ») plays a fourgon at 750 m/min, 750 L in 5 min and the bâche's 2 100 L ÷ 420 L/min = 5 min: the
truck's 45 km/h (45 000 m → 750 m/min → 12,5 m/s) became 43,2 km/h (43 200 m → 720 m/min → 12 m/s; the plan 84 m at
10 px/m, crossed in 7 s; Bastien's 720 m piece 7 200 px), the drone 12 m/s → 43,2 km/h became 17 m/s → 61,2 km/h,
and copy 2's 2,1 m³ at 420 L/min (5 min, 7 L/s) became 3,3 m³ at 660 L/min (5 min, 11 L/s). The pump's 450 L/min stays
here: the sibling's last-round item 2 700 L at 450 L/min was moved there (3 900 L at 650 L/min). Checked with
`scripts/lesson-bank-numbers.mjs --check` (a 120 m plan was refused: 120 is in the bank).

**Presses:** the longest typed answer is « 2 000 000 » (7 digits); no − / + anywhere; every drag snaps to ticks.

## The voice

As in the chapter's other kit2d lessons: `spoken` on `kit2d/spokenMath.js` (units read in full: « kilomètres par
heure », « litres par minute », « mètres cubes », « dix puissance quatre »; « 43,2 » read « quarante-trois virgule deux »); never
a question's options; every fixed sentence on screen is a line (`sound/lessonVoice.test.js`); `--count` first, later
passes with `--missing`. Sentences built on HIS number (his piece, his level line) stay text. Real CC0 recordings,
one `SOURCES.md`: a truck's diesel idling, a cutter through paper, water into a metal bucket, a clock's ratchet, a
brick set on a brick, a valve opened on the bench.

## The walk — `apps/web/e2e/water-service.mjs`, 1366×768

On the model of `schoolbag-day.mjs`: real mouse gestures (the cutter along the ticks, the piece dragged and repeated,
the clock hand wound, the row, the layer and the cube swept); a wrong try first in each place (the half-cut strip, 59
copies, the overflowing bucket, the floor at 8 rows); the prediction run then a new case dealt; each copy with one wrong
hole, then right; no formula wider than its card; the map as a teacher and as a student; a place left by the map says
nothing more; the three benches each driven once; the last round and the end card. `WS_FROM=<stop>` starts at a stop,
`WS_NOVOICE=1` skips the voice waits; `E2E_RESUME=1` compares a place left and resumed, node by node.

## The files

**Start with** `npm run world2d:new -- --lesson conversions-grandeurs-composees --world water-service --name "Le
service des eaux" --keep reglable` (it registers the world in `worlds.js`, `worldKinds.js`,
`worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`, and retargets the blueprint), then `npm run lesson:build --
conversions-grandeurs-composees`.

- World: `apps/web/src/lessons/common/gameworld/waterService/` — `WaterService.jsx`, `engine.js` (`mountWaterService`,
  sounds `water-service`), `field.js` (the drawings, prefix `ws`, and the pure maths: `cutStrip` (a strip and the ticks
  passed → its parts), `gluePiece` (a piece and the copies laid → the strip), `pourFor` (a flow, a wound duration → the
  litres, the bucket's level, the full cages), `sweep` (a big unit, a small unit, the directions swept → the exponent),
  `planPx`), `art.js` (Zéro on foot, the truck, the people), `labs.js` (`benchOf`: `bande`, `horloge`, `cube`),
  `places/common.js` (`placeKit({ prefix: 'ws' })`), `places/piste.js`, `places/pompes.js`, `places/reserve.js`,
  `waterService.css`, `waterService.test.js`.
- Lesson: `world/story.js` (the kit2d STORY), `world/voice.js`, `world/story.test.js`, later `deck.js` and `deck.test.js`.
  To change: `lesson.blueprint.mjs` (the `flat` part, the modules' slugs and titles, `keys[].example`), then the
  generated files by the build; `world/knowledge.js`'s three `exemple-*` cards (titles and texts, ids kept). Kept for
  `?monde=reglable`: `world/yard.js`, `world/places.js`, `world/waves.js`, `world/places.test.js`. `revision.js`,
  `practice.js`, `evidence.js` stay; their texts corrected where they name the pool.
- Also: `apps/web/public/sounds/water-service/` (`SOURCES.md`, `voice/conversions-grandeurs-composees/`); the section in
  `GAME_WORLD.md`; the row in `docs/FRANCE_REBUILD_PLAN.md`.

`world/story.test.js` recomputes every number of this page with its own oracle, and holds these rules:
- `storyErrors` is empty, and the windows are `vitesse`, `debit`, `puissance` in that order;
- the words « débit » (before place 2) and « puissance », « exposant » (before place 3) appear in no earlier text — the
  check-up's topic names (lesson titles: « Vitesse, débit, masse volumique », « Puissances de 10 et préfixes ») are
  exempt, they are names, not the lesson's words;
- no right option is among the wrong ones, and no sentence says « faux »;
- no copy line prints the answer of another hole;
- every pair is played once and collides with neither the bank nor the chapter's stories (D12);
- the opening verdict flips if the hour is taken as $60$ s ($6 \times 60 = 360$ m, $0{,}36$ km/h $< 20$).

## The no-copy test

| Other worlds | Here |
| --- | --- |
| this lesson's old road (`convert` kind of « Le centre aquatique »: a radar, a pump room's dials, a tiling, a tank, numbers set by − / +) | a strip cut at its ticks, a clock wound, a cage swept full: no − / + anywhere |
| the schoolbags' strip cut by scissors into bars (`histogramme`) | here the strip has TWO scales cut together — the distance and the duration — and a piece is laid on a plan and RUN by the truck |
| the treetop park, the swimming pool (this chapter's lessons 1–2 before their redesign) | no pool, no water slide, no tree: a water service's depot, its pump bench, its visitors' room |
| the fire station of `grandeurs-composees` (this chapter's lesson 2: a ladder, a hose, sandbags, a magnetic board) | no fire station, no JSP: a water service visited on its open day; no ladder, no sandbag |
| shared, by rule: the ride, the stage start, the parcel run, the fiche, the map, `place.js` | identical, from kit2d |

No two places share a manipulation: « La piste » CUTS and REPEATS along ticks; « Le banc des pompes » ROTATES a hand;
« La réserve » SWEEPS (extrudes) a row into a layer into a cube.

## The proofs built with pieces

- The hour's strip cut at its 60 minute ticks, then a minute at its 60 second ticks: the piece of one second IS the
  speed in m/s, and the truck covers exactly one piece per second on the plan.
- 60 copies of a one-second piece make a minute, 60 minutes an hour: $1$ m/s glued over an hour is $3\,600$ m $= 3{,}6$
  km.
- 27 cages fill in one turn of the minute hand: $27\,000$ L is $27$ m³ because each cage closes at $1\,000$ L.
- A row of 10, swept into 10 rows, raised into 10 layers: $10^3$ bricks of a litre fill a cubic metre; the same three
  sweeps inside one brick give $10^3$ cm³, so $10^6$ cm³ in the cage.
- Bastien's $400$ cm² laid on the 4 m² floor is a strip one centimetre wide.

## The risks

1. **Cutting into 3 600:** no strip of 3 600 lines is ever drawn: the cut is made in two steps of 60 (minutes, then
   seconds of ONE part). A student who knows « $\div 3\,600$ » uses it in PRÉVOIR, where he types.
2. **Two scales in place 1:** the strip is not to the plan's scale (43,2 km against 84 m). A piece slides and shrinks
   onto the plan with its label kept; only the plan measures. Check by eye that the shrink is seen, not a jump.
3. **The clock runs fast:** an hour of water in about six seconds; the hands snap to whole seconds and whole minutes,
   and `pourFor` must give whole cages at every minute of goal 2 ($450$ L a minute: a cage closes at minutes $3$, $5$,
   $7$… — the count shown is $\lfloor 450 m / 1\,000 \rfloor$ full cages and one partial).
4. **Decimals typed:** « 17,5 », « 17.5 », « 500 000 » and « 500000 » are all accepted; « 17,50 » too.
5. **The trap of place 2** (a volume is not a flow) must not read as a trick question: the truck's tank is drawn
   closed, and the clock wound beside it pours nothing.
6. **A water service must stay a visit:** no flood shown, no emergency, no work in progress — an open day. The
   motopompe and the flooded cellar of PRÉVOIR are told, not drawn. If the founder finds the place dull, the same
   three gestures fit another open day with new numbers.
7. **The chapter's two other lessons were designed the same day** by other sessions: `grandeurs-composees` took the
   fire station (written a minute before this page, which told the same story and was moved to the water service on
   the adversarial check), `volume-boule-et-assemblages` the chocolate workshop. D12 was run against both DESIGN pages
   (no pair of two numbers ≥ 10 on one of their lines); it is run again at the build.
