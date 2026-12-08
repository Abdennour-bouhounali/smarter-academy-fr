# 2D rebuild — `modeliser-avec-une-fonction` on its own world « En route pour la fête » (`party-road`)

Design page of the 3e lesson « Choisir une fonction pour résoudre un problème » rebuilt to `GAME_WORLD.md` §0, in the
format of `PILOT_2D_RACINE_DESIGN.md`. Status: DESIGN ONLY — no code, not built, not played by the owner. To be built on
`gameworld/kit2d/` with `npm run world2d:new -- --lesson modeliser-avec-une-fonction --world party-road --name "En route
pour la fête" --keep reglable`. Every choice I am not sure of is marked **à trancher** and listed again at the end.

> **Revised 2026-12-08 — four decisions of the owner, the same day:**
> 1. **The rides between places are Ligne Express's own ride game, identical** (kit2d `ride.js` + `tracks.js`: a
>    designed road, the jump, the turbo, the obstacles, ⚡, the arrival sign). The world draws only Zéro's way of
>    travelling, the tiles and the obstacles. At most two bare calculations per ride are still allowed.
> 2. **The stage-start animation is Ligne Express's** (kit2d `ride.js`: the arrival, then the iris opening on the stage),
>    at every new stage.
> 3. **The check-up and the last round's test are Ligne Express's parcel run**, with answer parcels he jumps to catch,
>    in every lesson. My own carriers (roller skaters with signs) are dropped.
> 4. **EVERY graph is ORTHONORMAL** — one unit drawn the same length on both axes, on a square grid (« the student at
>    3e are new to graphs … they see orthogonal (same unit in both axes) often or even always »). The first draft's three
>    graphs failed this (prices up to 45 € against 15 km; 25 m² against 10 m; 250 °C against 15 min). The situations'
>    numbers were changed so both axes carry comparable ranges, and every number was derived again by hand:
>    - **B — the taxis:** now red f(x) = x + 5 and green g(x) = 1,5x. They meet at 10 km, 15 €. Both axes run 0–14 and
>      0–22.
>    - **C — the garland:** now 12 m long, so A(x) = x(6 − x), with a largest area of 9 m². Both axes run 0–6 and 0–10.
>    - **D — the oven is replaced by the garden's candles:** h(x) = 18 − 1,5x cm after x hours. Both axes run 0–13 and
>      0–19.
>
>    A keeps 2x + 5 because it has no graph.

## What the lesson must teach (`npm run lesson:brief -- modeliser-avec-une-fonction`)

- P1 — write a quantity as a function of another by a formula (the programme's own example: the AREA of a rectangle of
  FIXED PERIMETER; the bank's: tariffs « so much once, then so much per unit »).
- P2 — compare two affine situations, on a graph or by an equation.
- P3 — solve a modelled problem by CHOOSING between the table of values, the graph and the calculation.
- It stands on `notion-de-fonction` (image), `lire-une-fonction` (table, graph), `antecedent-par-le-calcul`,
  `fonction-affine` (the line), and the 4e `formule-d-une-dependance` (not built: « bientôt »). It must not rebuild them:
  what is NEW is the function as a MODEL of a real situation — written, compared, used with the right tool. The bank (50
  sheets, unchanged): tariffs and images (P1, levels 1–2), « même prix » (P2, levels 3–4), a table read or a value
  calculated (P3, levels 2 and 4), the rectangle of fixed perimeter and a whole tariff problem (level 5).

## What is kept (alive) and what is redesigned

Kept: the lesson's OWN story — Léa's party, Zéro on his way there, taxis (the owner asked for the taxis' money context
himself; GAME_WORLD.md « Lesson E »), the blue taxi `2x + 5` (`yard.js › BLEU`) and its night tariffs
(`places.js › TAXI.posters`), the one-launch duels (`DUEL.once`, equations with no graph), the check-up's questions and
skills (`QUIZ`, `SKILLS`), the written answers and the climbing club's brevet problem (`WRITTEN`, `BREVET`) for the last
round and the outings, the three keys and their evidence (`formule`, `comparer`, `choisir`), the compiled bank, knowledge
sheets and revision page (they already carry the rectangle of perimeter 20 cm).

Redesigned — every place (« free means change everything »):
- Today the blue taxi, the green taxi and the duel are ONE scene kind (`meter`) answered through the same bar: ride,
  then type numbers. The taxis stay, but each place now has its own object and gesture. The blue taxi is PAID, with a
  bill and coins that lay out the formula. At the square, he DISPATCHES guests into the cheaper of two other taxis.
- The duel's two taxis change (owner, 2026-12-08: orthonormal graphs). The blue `2x + 5` against the green `3x` reach
  45 € on 15 km: no square grid can show that. The square's rank now holds a red taxi `x + 5` and a green taxi `1,5x`.
  These are ordinary French taxi prices: 1 € to 1,50 € a km.
- The green taxi alone (« the distance a sum pays for ») stops being a place: that reverse question becomes the VARIER
  beat of the blue taxi.
- Léa's KITCHEN SCALE with a bowl and ladles of flour is DROPPED: it is Ligne Express's crêperie (a ladle from the sack,
  a scale, a slate graph, a notebook — part C). The oven I first gave its unknown (the tool, P3) is dropped too: 15 °C a
  minute can never sit on an orthonormal graph. The tool now lives in the GARDEN'S CANDLES at nightfall: a height in cm
  that goes down hour after hour, on a square grid.
- The rectangle of fixed perimeter, the programme's example of P1, never had a place: it gets one, in Léa's garden — the
  dance floor outlined by a garland of 12 m.
- The old road (two taxis, the kitchen scale) stays playable at `?monde=reglable` (`tunable-world`).

## The story and the opening question (A1, A3)

Saturday: Léa celebrates her birthday in her garden, from the afternoon into the night. Zéro helps her with:
- the errands in town by taxi;
- her guests, sent off from the town square;
- the dance floor in the garden;
- the candles of the lanterns at nightfall.

He leaves home on foot and rides the blue taxi as a passenger. He sits, drawn at his standing size inside a taxi drawn
big enough. He gets out in the centre and goes ON FOOT for the rest of the day: the square, the streets, Léa's garden,
the corner shop, the garden again. Left to right, like the kit2d rides.

**L’accroche** (`hook`): « Noé, le cousin de Léa, habite à 14 km de chez elle. Le taxi rouge demande 5 € de prise en
charge, puis 1 € par kilomètre. Le taxi vert demande 1,50 € par kilomètre, sans prise en charge. Quel taxi lui coûte le
moins cher ? » — « Le taxi rouge », « Le taxi vert », « Le même prix », « Je ne sais pas encore ». By instinct most say
the green one (« pas de prise en charge »). But f(14) = 19 € and g(14) = 21 €: the red one is cheaper. Proved at the end
(last round, part 3) with P1 and P2.

## The road

`check` (the prerequisite parcel run) → ride (home → the taxi rank) → **A « Le taxi bleu »** → ride (the centre → the
town square) → **B « Quel taxi pour mes invités ? »** → ride (the square → Léa's street) → **C « La piste de danse »**
→ ride (Léa sends him to the corner shop for candles and back) → **D « Les bougies du jardin »** → ride (the street fills
with guests) → `rush` (the last round in three parts) → end. Every stage — the check-up, each place, the last round —
opens with Ligne Express's stage-start animation (kit2d `ride.js`: the arrival sign, he stops in front of the stage's
landmark, the iris opens on the stage).

### The design table (A4 — one unknown, one gesture, the place's own object)

| Place | Unknown | Object of THIS place | Gesture (mouse, 1366×768) | How Zéro arrives | Beside it (A9) |
|---|---|---|---|---|---|
| A Le taxi bleu | THE FORMULA of a tariff: what is paid ONCE (the number alone) and what is paid AT EACH km (the number that multiplies x) | the blue taxi seen in a cutaway that fills the screen, its meter on the dashboard (« 5,00 € » lit as soon as he sits), Zéro's purse holding ONE 5-€ bill and 2-€ coins, the driver's change tray between the seats, Zéro's notebook | he PAYS each ride: drags the bill, then 2-€ coins, from his purse into the tray until it matches the meter. With one 5-€ bill and coins of 2 €, an odd price can only be paid as « the bill + one coin per km »: the payment IS f(x) = 2x + 5 laid out in money | the ride ends at the rank; he opens the rear door and sits down: no scooter, his standing size | NO graph here (so the orthonormal rule does not bind it); the street outside the windows carries km posts, the notebook's rows (x ; f(x)) fill under the meter |
| B Quel taxi pour mes invités ? | THE COMPARISON: which tariff is cheaper depends on x; where they cost the same | the town square's taxi rank: the red and the green taxis, Léa's guests waiting with their distance on a bubble (« J’habite à 2 km »), the avenue graduated in km, a sign « Même prix » | he DRAGS each guest into the taxi he chooses for her; the taxi drives along the avenue to her km, its meter shows the price, its point lands on its line above. Then he drags the « Même prix » sign along the avenue (estimate), then types x | gets out of the blue taxi at the centre; the ride brings him on foot to the square, on foot from here on | ORTHONORMAL graph, x 0–14 km, y 0–22 €, one unit about 24 px on both axes (336 × 528 px); the avenue IS the x-axis at that scale: a taxi stopped at 12 km is exactly under its point, the link is vertical; the street is painted green before his sign, red after |
| C La piste de danse | A QUANTITY LINKED TO ANOTHER BY A CONSTRAINT (not a tariff): the length 6 − x, then the area x(6 − x) — a model that is NOT a line | Léa's lawn seen as a garden plan, a garland of 12 m with 12 bulbs (one per metre) on four stakes, Zéro holding the free corner stake, the dance floor inside | he DRAGS the corner stake: the garland stays taut and keeps its 12 bulbs, so the stake slides along the diagonal x + (6 − x) = 6 — bulbs flow from one side to the other, the width grows, the length shrinks, the floor's area changes | the ride brings him to Léa's; through her garden gate, on foot on the lawn | ORTHONORMAL graph, x 0–6 m, area 0–10 m², one unit 40 px on both axes (240 × 400 px); the side of the floor along the hedge lies on the x-axis at that scale (40 px a metre): the stake is right under the curve's point, the link vertical; each position leaves its point, the curve draws itself — it rises, then falls |
| D Les bougies du jardin | THE TOOL: the table, the graph or the calculation — the one that gives an EXACT answer here, the quickest | a garden lantern with its tall candle, Léa's note from her last party (heights at 0, 2, 4, 6 h), the graph of the candle's height, her phone's calculator, the RULER OF THE NIGHT's hours (19 h → 8 h) | he BRINGS A DURATION TO THE RULER OF HOURS, from one of three sources: drags a row of the note onto the ruler, or drags the graph's reading point along the line then its foot (on the time axis) onto the ruler, or types a calculation on the phone and drags its result onto the ruler; then « Faire passer le temps ▸ » | the ride brings him back from the corner shop with the candles; on foot in the garden, night falling (pale lavender, never navy) | ORTHONORMAL graph, x 0–13 h, y 0–19 cm, one unit about 24 px on both axes (312 × 456 px); THE CANDLE IS THE y-AXIS: it stands at the graph's left edge, 1 cm of candle = 1 unit, its flame and the point on the line are linked by a horizontal beam while it burns; the ruler of hours lies along the x-axis (vertical link) |

**The no-copy test.** Inside the lesson: four unknowns, four gestures:
- pay a ride with a bill and coins;
- drag a guest into a taxi (and a sign along the avenue);
- pull a garland's stake along its taut diagonal;
- bring a duration from one of three sources to the ruler of hours, and watch a candle burn.

Two places share no (unknown, gesture). None moves to another lesson by changing numbers and nouns:
- Paying with ONE bill and 2-€ coins only works because a pick-up charge is paid once and a coin per km: the formula
  ax + b in money.
- A guest put in the cheaper taxi IS the comparison at her x.
- A garland of fixed length that lends bulbs from one side to the other IS « the length is 6 − x ».
- A burning candle that stands as the y-axis, set from a note, a graph or a calculator, IS the choice of tool, and its
  end at 0 cm IS the model's limit.

Against the chapter:
- `fonction-lineaire` / Ligne Express (a plug into a pack, a throttle and a vertical road, a relay, a ladle and a scale,
  a conveyor belt): nothing shared. Today's kitchen scale is removed for that reason.
- `fonction-affine` keeps its panoramic tower (lifts, cabins, an altimeter); `pourcentage-d-evolution` its poster
  workshop (machines, posters, a print): no lift, no tower, no cabin, no poster, no printing here.

Three risks named:
- The reducer of `pourcentage-d-evolution` today pulls the edge of a poster along a ruler. The garland's stake moves
  along a DIAGONAL (both sides change at once) and its unknown is the formula of a dependence, not a width.
- The pilot `racine-carree-en-probleme` drags a SQUARE frame's corner freely until an area matches. The garland's stake
  cannot move freely (its length is fixed) and its area goes up THEN DOWN.
- D happens at nightfall: the party's night, a garden lit by lanterns. It is not Ligne Express's « evening passes »:
  there are no hour palettes, no street at night, and the hours are only the x-axis.

Against the prototype's part C: no bike, no delivery, no cones-and-grignoteurs scene of a place, no GPS road, no convoy,
no ladle, no tickets on a line, no badges. The rides and the tests ARE the prototype's (owner, 2026-12-08, decisions 1–3
above): that machinery now belongs to kit2d. Against the pilots: no science stand, no robots, no guy-wire. The pilot
`etendue-d-une-serie` is a school fair in a schoolyard; this is a birthday in a private garden and a town, with no stands.

### A — « Le taxi bleu » (🗝 formule, P1)

**Objects and what each one does (A6).**
| Object | Gesture | What it changes in the maths |
|---|---|---|
| the purse's 5-€ bill | drag into the tray (it can go in once per ride) | the « + 5 » of the payment: paid once, whatever the distance |
| the purse's 2-€ coins | drag into the tray, one by one (the longest VIVRE ride is 6 km: 7 drags at most) | one coin per km: « 2 × x » |
| the change tray | tap: the coins line up in a row under the bill, counted « 6 × 2 € » | shows the payment as 5 + 2 × 6 |
| the meter | tap: replays the ride's ticks (5,00 € at 0 km, + 2 € at each km post) | f(0) = 5, then the step + 2 |
| the km posts outside | tap a passed post: the meter shows what it read there | an image f(k) of the ride |
| the notebook's rows | tap a row: the tray shows that ride's payment again | the table x → f(x) |

The ride itself is driven by the driver (Zéro is a passenger): the taxi drives to the errand's stop at its pace and the
street slides behind the windows; the meter ticks at each km post. Labels in KaTeX on what he handles: « $x = 6$ km »
on the dashboard's odometer, « $f(6)$ » on the meter once the ride stops.

**Five beats.**

VIVRE: Léa's errands come by phone: « la boulangerie, à 2 km », « le fleuriste, à 6 km », « le magasin de jeux, à 4 km »
(prices 9, 17, 13 €). At each stop he pays exactly what the meter shows. A right payment gets « Merci, bonne journée ! »
from the driver. A wrong one stays in the tray with « Tu me donnes 15 €, le compteur dit 17 € » (his amount, never what
is missing). The first ride shows the gesture once (a dotted path from the bill to the tray). With coins only he cannot
pay an odd price: the tray says « Avec des pièces de 2 €, tu ne peux pas faire 9 € ».

DIRE: why do 6 km cost 17 € and not 12 €? Three reasons, dealt anew:
- « 5 € une seule fois au départ, puis 2 € à chaque kilomètre »;
- « 5 € et 2 € à chaque kilomètre » (family `allx`);
- « 5 € à chaque kilomètre, 2 € une fois » (family `swap`).

Then the words « $x$ : le nombre de kilomètres » and « $f(x)$ : le prix », and he writes f(x) = [2]x + [5] (two holes,
typed). The word « modèle » is given only in the window.

PRÉVOIR: « Pour 9 km, plus ou moins de 20 € ? » by eye, then « Prépare ta monnaie : f(9) = ? » typed. The taxi drives
9 km and the meter shows its own 23 €; his prepared amount stays in his hand beside it. After a miss a new distance is
dealt.

VARIER:
1. Reverse — the green taxi's old question, moved here: « Il te reste 15 € : jusqu’où peux-tu aller ? » (x typed;
   pool 15 → 5, 19 → 7, 25 → 10). The taxi drives HIS km and the meter shows HIS price.
2. Trap — the airport flat rate « Forfait aéroport : 35 €, quelle que soit la distance ». The meter shows « FORFAIT »
   and does not tick. Which formula: « f(x) = 35 » / « f(x) = 35x » / « f(x) = 2x + 35 »? (family `const`: a price that
   does not depend on x written with x.)
3. Jade's notebook says « f(x) = 7x » (family `allx`). He names the mistake, checks it on his own row (7 × 2 = 14, but
   the bakery cost 9 €) and corrects it.

One launch: the driver's night tariff, from his words only (`TAXI.posters`: 7 € + 3 €/km, 6 € + 4 €/km, 9 € + 6 €/km).
He writes f(x) in one try (evidence `formule`).

ÉCRIRE: the copy opens by itself after the last sentence: « Un taxi demande 5 € de prise en charge, puis 2 € par
kilomètre. On note f(x) le prix, en euros, d’un trajet de x km. 1. Exprimer f(x). 2. Calculer le prix d’un trajet de
8 km. » → « f(x) = [[2]]x + [[5]] ; f(8) = 2 × 8 + 5 = [[21]] : le trajet coûte 21 €. »

**Window « Modéliser une situation par une formule »**
- The idea: what is paid once is the number alone; what is paid at each unit multiplies x.
- The formula f(x) = ax + b.
- The method: find the fixed part, find what repeats, name x.
- The trap: « la prise en charge ne se multiplie pas par x » ; « un forfait ne dépend pas de x ».
- « Au brevet »: the copy above.
- A live lab: the meter and the purse, on any tariff.

Console material: the meter's black case, red LED digits.

### B — « Quel taxi pour mes invités ? » (🗝 comparer, P2)

The two taxis of the rank: the RED one, f(x) = x + 5 (5 € de prise en charge, puis 1 € par km), and the GREEN one,
g(x) = 1,5x (1,50 € par km, sans prise en charge). They meet where x + 5 = 1,5x, so 0,5x = 5 and x = 10 km, at 15 €. On
the orthonormal graph (x 0–14, y 0–22) the red line rises one square per square, the green one three squares for two.
Both stay inside the frame up to 14 km (19 € and 21 €).

**Objects (A6).**
- The guests: drag into a taxi.
- The two taxis: drop targets; tap → the driver says his tariff.
- The avenue's km posts: tap → both meters show their price at that km, as two ghost points.
- The « Même prix » sign: drag along the avenue.
- The graph's points: ring, coordinates and guides to both axes (A10).
- The two lines: drawn once each taxi has two points (two points make an affine line).
- The street's paint: green before his sign, red after.

**Five beats.**

VIVRE: Léa on the phone: « Mes invités arrivent sur la place. Mets chacun dans le taxi le moins cher pour lui. » Four
guests:

| Guest | Distance | Red | Green | Cheaper |
|---|---|---|---|---|
| Chloé | 2 km | 7 € | 3 € | green |
| Malik | 6 km | 11 € | 9 € | green |
| Inès | 12 km | 17 € | 18 € | red |
| Sam | 10 km | 15 € | 15 € | the same |

He drags each guest into a taxi, which drives along the avenue to her km. The chosen taxi's point is drawn solid, the
other's as a ghost at the same x (a fact of the world, not an answer to a question). The guest says « Merci ! » or
« 7 € pour 2 km… c’est le moins cher ? » and walks on: free play, never a failure. At Sam's 10 km both meters read 15 €:
« Pareil ! ».

DIRE: what decides the cheaper taxi?
- « la distance : avant un certain kilomètre le vert, après le rouge »;
- « le vert, toujours : il n’a pas de prise en charge » (family `nofee`);
- « le rouge, toujours : son kilomètre coûte moins » (family `slope`).

PRÉVOIR: he drags the « Même prix » sign where he sees the lines cross (by eye), then types x from x + 5 = 1,5x (field
« $x$ = »). The two points at HIS x are drawn, with their prices on the two meters.
- Equal: the avenue is painted green before his sign and red after.
- Not equal: his sign stays where he put it with the two different prices beside it, and another pair of tariffs is
  dealt.

VARIER:
1. Reverse — « Léa donne 12 € à Tom : quel taxi l’emmène le plus loin ? » He types the two distances (red: 12 − 5 = 7 km;
   green: 12 ÷ 1,5 = 8 km) and decides: the green.
2. Trap — a yellow taxi « 3 € de prise en charge, puis 1 € par kilomètre » beside the red one: « Pour quelle distance
   paie-t-on le même prix ? » — a number, or « jamais » (family `meet`: two tariffs always meet). The lines are parallel
   one square apart: the yellow one is always 2 € cheaper.
3. Malik: « Le vert est toujours le moins cher, il n’a pas de prise en charge » (family `nofee`). He names the mistake and
   shows it false on Inès's ride (17 € against 18 €).

One launch: another town's two taxis, no graph, the equation typed (`DUEL.once`: x = 12, 13, 11; evidence `comparer`).

ÉCRIRE: « f(x) = x + 5 et g(x) = 1,5x. 1. Résoudre f(x) = g(x). 2. Pour 4 km, quel taxi est le moins cher ? » → « x + 5 =
1,5x donne 0,5x = 5, donc x = [[10]] ; f(4) = [[9]] €, g(4) = [[6]] € : le taxi [[vert|rouge]] est le moins cher. »

**Window « Comparer deux situations »**
- The lower line is the cheaper tariff; the lines cross where the prices are equal.
- The method: solve f(x) = g(x), then look at each side of the solution.
- The trap: « pas de prise en charge ne veut pas dire toujours moins cher » ; « deux droites parallèles ne se croisent
  jamais ».
- « Au brevet ».
- A live lab: two taxis on tariffs he sets, on the same square grid.

Console material: the taxi rank's blue enamel board.

### C — « La piste de danse » (🗝 formule, P1 — the programme's example)

The garland is 12 m long with 12 bulbs. Width x (0 to 6 m), length L(x) = 6 − x, area A(x) = x(6 − x):

| x (m) | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| A(x) (m²) | 5 | 8 | 9 | 8 | 5 |

Half metres: 0,5 → 2,75; 1,5 → 6,75; 2,5 → 8,75. The largest floor is 3 m × 3 m = 9 m², a square. On the orthonormal
graph (x 0–6, y 0–10) the curve is an arch that never leaves the frame.

**Objects (A6).**
- The corner stake: drag along its taut diagonal.
- The garland's two sides: tap a side → its bulbs blink one by one and are counted « 2 », « 4 ».
- The floor: tap → « $2 \times 4 = 8$ m² » written on it.
- The graph's point (ring, guides) and the points he left behind (the curve as it grows).
- The hedge (the x-axis): tap a metre → the stake goes there.

The floor is shaded as one surface — no tiles (tiles belong to the pilot's mats).

**Five beats.**

VIVRE: Léa and her friends say what they want: « Une piste de 2 m de large » (the length 4 m, 8 m²), « La plus grande
piste possible » (3 × 3 = 9 m²: a square), « Au moins 8 m² » (any width from 2 to 4). A met wish gets « Parfait, on
danse ! ».

DIRE: first the length when the width is x:
- « 6 − x : deux largeurs et deux longueurs font les 12 m de la guirlande »;
- « 12 − x » (family `half`);
- « toujours 4 m » (family `fixed`).

Then the area:
- « x × (6 − x) »;
- « 2x + 2(6 − x) » (family `perim`: the perimeter, always 12);
- « 6x » (family `line`).

He writes L(x) = [6] − x and chooses A(x) = x(6 − x).

PRÉVOIR: « Pour 1 m de large, plus ou moins de 6 m² ? », then A(1) typed. The stake goes to 1 m by itself and the floor
shows 5 m² beside HIS number. After a miss a new width is dealt (0,5 → 2,75 m², 1,5 → 6,75 m²).

VARIER:
1. Reverse — « Je veux exactement 5 m² ». He has just found 1 m; the world then asks « Il y a une autre largeur » (5 m).
   A model that is not a line can have two inputs for one output.
2. Trap — Malik: « Plus large, c’est forcément plus grand ! Prends 4 m plutôt que 3 m » (family `line`: the area is not
   a line; 8 m² < 9 m²).
3. Tom's plan says « longueur = 12 − x » (family `half`). He names it and corrects it.

One launch: another garland, no graph, only its sketch. The pool is the bank's cases: 20 m and 3 m → 21 m²; 24 m and 5 m
→ 35 m²; 30 m and 6 m → 54 m² (evidence `formule`).

ÉCRIRE: « Un rectangle a pour périmètre 12 m. On note x sa largeur, en mètres. 1. Exprimer sa longueur L(x). 2. Exprimer
son aire A(x), puis calculer A(4). » → « L(x) = [[6]] − x ; A(x) = x(6 − x) ; A(4) = 4 × 2 = [[8]] m². »

**Window « Une grandeur en fonction d’une autre »**
- The idea: one quantity is chosen as x, the others are written with it; the constraint gives the link.
- The formulas L(x) = 6 − x and A(x) = x(6 − x).
- The method: write the constraint, express the second side, then the quantity asked.
- The trap: « plus large n’est pas toujours plus grand : la courbe n’est pas une droite » ; « la longueur n’est pas
  12 − x ».
- « Au brevet ».
- A live lab: any garland, always on a square grid.

It never uses the word « outil » (D's word). Console material: Léa's garden board (painted wood). Layout: the graph on
top (240 × 400 px), the lawn below at the same 40 px a metre (its depth at most 5,5 m = 220 px). That is about 620 px
under the header.

### D — « Les bougies du jardin » (🗝 choisir, P3)

The model, said by Léa: « Mes bougies de jardin mesurent 18 cm, et elles perdent 1,5 cm par heure » — h(x) = 18 − 1,5x,
in cm, x hours after she lights them at 19 h. It holds from 0 to 12 h; at 12 h (7 h du matin) the candle is finished.
Her note from her last party gives h at 0, 2, 4, 6 h: 18, 15, 12, 9.

The ORTHONORMAL graph is graduated every hour and every cm, the same length. The line falls three squares for two, so
it crosses a corner of the grid only at an EVEN number of hours. At an odd number of hours the height ends in ,5 and
lies between two gridlines.

| Hours x | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| h(x) (cm) | 18 | 16,5 | 15 | 13,5 | 12 | 10,5 | 9 | 7,5 | 6 | 4,5 | 3 | 1,5 | 0 |
| exact by | table | calc | table | calc | table | calc | table | calc | graph | calc | graph | calc | graph |

The graph's support is Léa's own graph on squared paper, pinned beside the note (**à trancher**: or the candle box's
leaflet).

**Objects (A6).**
- The note's rows: drag a row onto the ruler of hours.
- The graph's reading point: drag along the line; guides to both axes; « ≈ » shown when it is not on a corner of the grid.
- The point's foot on the time axis: drag onto the ruler.
- The phone's calculator: typed, its result dragged onto the ruler.
- The ruler of hours: drop target; HIS flag at his hour.
- The candle: the y-axis itself; it burns down in a time-lapse, linked to the moving point by a horizontal beam.
- The lantern: « Faire passer le temps ▸ » beside the ruler; the sky darkens to pale lavender, the flame flickers.

**Five beats.**

VIVRE: free time-lapses — any duration to the ruler, the candle burns to h(his x). Léa's questions come one at a time:
- « Quand restera-t-il 12 cm ? » — a row of the note: 4 h;
- « Et 6 cm ? » — a corner of the graph: 8 h;
- « Et 13,5 cm ? » — only the calculation: 3 h.

A met question gets « Merci, je note l’heure ! ». A duration read BETWEEN two gridlines is refused before anything
burns: « Environ 3 h ? Je veux l’heure exacte. » — whatever his x was, so a miss never tells whether his reading was
right.

DIRE: why the calculation for 13,5 cm?
- « 13,5 n’est pas dans le tableau et tombe entre deux graduations : seul le calcul est exact »;
- « le graphique est toujours exact » (family `exact`);
- « on ne peut pas savoir sans le tableau » (family `table`).

PRÉVOIR: « Pour 3 cm, plus ou moins de 8 h ? », then his duration to the ruler by the tool he chooses (the answer is
10 h, a corner of the grid). The candle burns HIS duration and stops at h(his x) beside the 3 cm asked.

VARIER:
1. Reverse — the direct question: « Au bout de 5 h, combien mesure la bougie ? » (h(5) = 10,5 cm, typed).
2. Trap — « Combien mesure-t-elle au bout de 14 h ? » The formula gives 18 − 21 = −3 cm, but the candle went out at 12 h
   (family `domain`: the formula used where the situation has stopped; a candle never measures −3 cm).
3. Sam's note says « 7,5 cm : 7,5 ÷ 1,5 = 5 h » (family `nosub`: the 18 cm of the start forgotten). He names it and
   corrects it: 18 − 1,5x = 7,5, so 1,5x = 10,5 and x = 7 h.

One launch: values only the calculation gives (16,5 cm → 1 h; 4,5 cm → 9 h; 1,5 cm → 11 h; evidence `choisir`).

ÉCRIRE: « Une bougie mesure h(x) = 18 − 1,5x centimètres au bout de x heures. Au bout de combien d’heures est-elle
entièrement consumée ? » → « 18 − 1,5x = 0, donc 1,5x = [[18]] et x = [[12]] : la bougie dure 12 heures. »

**Window « Choisir son outil »**
- The table when the value is in it; the graph for the look, and for a value on a corner of the grid; the calculation
  for an exact value anywhere.
- The method: look in the table, then the graph, then solve.
- The trap: « entre deux graduations, le graphique ne donne qu’une valeur approchée » ; « une formule ne vaut que là où
  la situation existe : la bougie s’arrête à 0 cm ».
- « Au brevet ».
- A live lab: the candle on any duration.

« Ton exemple » says the tool of his last right answer (as today's `ctx.lived`). Console material: a garden table's
painted tray under the lantern's light.

### Inventory of what is lived, then stated (A7)

| Word or notation | Lived in | Stated in |
|---|---|---|
| « prise en charge », f(x) = ax + b, « modéliser », « forfait » | A | window A |
| « la droite la plus basse », « même prix », f(x) = g(x), parallel lines | B | window B |
| « contrainte », L(x) = 6 − x, A(x) = x(6 − x), « pas une droite » | C | window C |
| « tableau / graphique / calcul », « valeur exacte / approchée », the model's limit | D | window D |

No window uses a later place's word (unit test on the windows' text, as in the function lessons' `places.test.js`).

### Rides between places (A14) — Ligne Express's ride game, from kit2d (owner, 2026-12-08)

Every ride is kit2d's `ride.js › rideScene` with its `tracks.js` formations, the very game of Ligne Express. What it
gives as it is:
- a DESIGNED road on three lanes: rows and zigzags of ⚡, gates with one lane open, a jump over an arc of ⚡, ramps and a
  flip, a car to overtake, things to stomp, boost pads, a jackpot;
- ↑ ↓ change lane, → ← the speed (never under the ride's own pace), Space jumps;
- the turbo meter (filled by pickups, 5 s of turbo when full); a bump costs nothing, it only slows him;
- the ⚡ counter;
- at most two bare calculations, TYPED at a red light, a wrong result told by HIS number;
- the arrival sign (« ⚡ got / worth · sans accroc ! »), the brake in front of the next stage's landmark, the iris
  opening on the stage.

What THIS world draws, and nothing else:
- **Zéro's way of travelling:** on foot, running, on every ride. The rider is kit2d's `riderLayers` with the world's
  on-foot art.
- **The tiles:** the town's pale pavement and shop fronts, then Léa's street with its hedges, then the garden path at
  nightfall (pale lavender sky).
- **The obstacles** (`K.thingArt(kind)` for the road's cones, bots and cars):
  - `cone` — a fallen scooter, a stack of fruit crates, a café chair;
  - `bot` — a pigeon to jump over or stomp, which flies off;
  - `car` — a delivery tricycle, never a bike;
  - `ramp` — a skate ramp of the square.
- **The landmarks:** the taxi rank's sign, the square's fountain, Léa's gate, the corner shop, the lanterns.

Each ride has its own script (`spec.scripts`):
- to A: jumps;
- to B: traffic;
- to C: a ramp in the square;
- to D: pigeons at dusk;
- to the last round: everything.

Bare calculations, from the lesson's own computations, two at most per ride:

| Ride | Calculations |
|---|---|
| before A | « 2 × 6 = ? », « 12 + 5 = ? » |
| before B | « 1,5 × 4 = ? », « 6 + 5 = ? » |
| before C | « 6 − 2 = ? », « 2 × 4 = ? » |
| before D | « 18 − 6 = ? », « 12 ÷ 1,5 = ? » |
| before the last round | « 21 − 19 = ? », « 1,5 × 10 = ? » |

A wrong result is told by HIS number (« 2 × 6 ne fait pas 8 : 2 + 6 = 8, mais 2 × 6 = 6 + 6 »), never the right one.

### The tests (A14) — Ligne Express's parcel run (owner, 2026-12-08)

The check-up and the last round's road questions are Ligne Express's parcel run, identical, from kit2d (`testRun.js`):
- a short stretch of road with obstacles between questions;
- three answer parcels that fly in and TRAVEL WITH HIM until he jumps to catch one (or clicks it, or presses 1 2 3);
- a wrong parcel turns red, loses its balloon and drops behind — the right one never shown — and he chooses again;
- only the first try counts; no clock, no speed control; « Tests sans obstacles » in the pause.

The world draws only Zéro on foot and its street obstacles. The roller skaters with signs of the first draft are
dropped. (This reuse is the owner's decision, so the parcels no longer count as Ligne Express's alone — GAME_WORLD.md
§0 C must be corrected when it is built.)

- **Check-up** (eight questions, easy first, never evidence). The report links each weak skill to its lesson:
  `notion-de-fonction`, `lire-une-fonction`, `antecedent-par-le-calcul`, `fonction-affine`, and the 4e
  `formule-d-une-dependance` « bientôt ». The questions:
  - the six of `yard.js › QUIZ`: an image, g(6), 2x + 5 = 21, the antecedent of 24 by 3x, an image and an antecedent read
    in a table;
  - an image read on an ORTHONORMAL graph (the line of x + 2 through (0 ; 2) and (3 ; 5): f(3) = 5);
  - where the line of f(x) = x + 4 cuts the y-axis (at 4).
- **Last round:**
  1. Five parcel-run questions on the road:
     - a formula from a sentence (« 3 € de location, puis 4 € l’heure »: 4x + 3 / 3x + 4 / 7x);
     - an image of the garden's model (A(2) = 8);
     - a meeting point (4x = 2x + 10, x = 5);
     - an image of the candle's model (h(2) = 15);
     - an antecedent (2x + 5 = 19, x = 7).
  2. THE SORT — four of Léa's candle questions sorted to « le tableau », « le graphique », « le calcul »: 15 cm → the
     table (2 h); 0 cm → the graph (12 h); 16,5 cm → the calculation (1 h); the height at 7 h → the calculation
     (7,5 cm). Then why, with reasons dealt anew.
  3. The opening problem as a brevet copy: « f(14) = [[19]] € ; g(14) = [[21]] € : le taxi [[rouge|vert]] est le moins
     cher ; il le devient au-delà de [[10]] km ». His first answer is shown beside it.

### Mistake families and repairs (A8)

| Family | The mistake |
|---|---|
| `allx` | the pick-up charge multiplied by x: f(x) = 7x |
| `swap` | a and b exchanged: 5x + 2 |
| `const` | a flat rate written with x |
| `nofee` | no pick-up charge = always cheaper |
| `slope` | only the price per km decides |
| `meet` | two tariffs always meet |
| `half` | the length 12 − x |
| `fixed` | the length does not change |
| `perim` | the area written as the perimeter |
| `line` | the area grows with the width, a straight line |
| `exact` | a reading between two gridlines taken as exact |
| `table` | no answer without the table |
| `nosub` | the start forgotten: 7,5 ÷ 1,5 |
| `domain` | the formula used where the situation has stopped |

Repair gestures (on HIS numbers) exist for three families:
- `allx`: the taxi at the rank, 0 km. HIS formula says 0 €; the meter already says 5,00 €.
- `half`: the garland laid with HIS sides 2 and 10. It needs 24 bulbs and has 12: the bulbs run out halfway.
- `nosub`: the candle burns HIS 5 h and stops at 10,5 cm, not 7,5 cm.

The other families keep their reason only (`Planned`).

### The header and after (A16)

- The brand mark and the title « Choisir une fonction pour résoudre un problème ».
- « 🗺️ Le plan »: check-up, A, B, C, D, last round.
- ⚡ collected.
- « 📘 Fiche »: four windows.
- « 🧪 Labo »: today the unit's shared workbench, since the lesson has no atelier of its own
  (`lessonlab/workbench/tools.js › UNIT_8`). Its own atelier is owed (checklist line 19 — **à trancher**: « L’atelier
  des modèles », with the meter and purse, the two taxis, the garland and the candle, free, every graph orthonormal,
  `Planned`).
- ⛶ 🔊 🎵 🗣 ✕.

Then the revision page (it exists) and the end screen.

### Voice and sounds (A13)

One line per fixed sentence in `world/voice.js`, generated with Cloud TTS Puck (`scripts/voice/generate-voice.mjs`,
free under 1 M characters a month); the characters sent are reported. The rides and the parcel run keep kit2d's sounds.
The places' sounds match their material, CC0 and credited: the meter's tick, coins on a tray, a car door, footsteps on
gravel, a bulb's click, a match struck, a candle's soft crackle. Music: the kit's default until the owner says otherwise.

## Kept worlds

`?monde=reglable` keeps `tunable-world` and the story road « En route pour la fête » as built on 2026-12-04/06 (the
taxis and the kitchen scale on kind `meter`); its walk `e2e/lessons/modeliser-avec-une-fonction.tunable.mjs` is
unchanged. The new world opens by default.

## The existing data reused (the lesson's folder)

| Data | Where | Used in the new world |
|---|---|---|
| `BLEU` (2x + 5) | `world/yard.js` | A (no graph) |
| `TAXI.posters` (night tariffs), `TAXI.example` | `world/places.js` | A's one launch, A's copy |
| `DUEL.once` (equations, no graph) | `world/places.js` | B's one launch |
| `RETOUR.reverse` (27, 42, 36 € on the old green taxi 3x) | `world/places.js` | outings (J+1…), with no graph |
| `QUIZ`, `SKILLS`, their `no` sentences | `world/yard.js` | the check-up |
| `WRITTEN` (bike rental, laser game, rain tank), `BREVET` (climbing club) | `world/yard.js` | the last round's questions and the outings, with no graph |
| keys `formule`, `comparer`, `choisir`; `evidence.js`; `numbersOf` | `world/` | the one launches' evidence |
| `TOOL_WORDS` | `world/places.js` | D's « Ton exemple » |
| the compiled bank (50 sheets), `knowledge.js`, `revision.js`, `practice.js` | lesson folder | unchanged (they already hold the rectangle of perimeter 20 cm) |
| NEW: `RANK` (red x + 5, green 1,5x, guests 2, 6, 12, 10 km, the yellow x + 3, budget 12 €) | `world/story.js` | B |
| NEW: `GARLAND` (12 m, widths 0,5–5,5, wishes, reverse 5 m², pool `[[20, 3], [24, 5], [30, 6]]`) | `world/story.js` | C |
| NEW: `CANDLE` (18 − 1,5x, note rows 0–6 h, grid 1 h × 1 cm, questions, pool) | `world/story.js` | D |
| DROPPED from the new world: `VERT` (3x) and `DUEL.best` (off a square grid), `BOL` and `CUISINE` (the kitchen scale — Ligne Express's crêperie) | `world/` | kept for `?monde=reglable` |

Every number of `RANK`, `GARLAND` and `CANDLE` is computed again by a test, as `places.test.js` does today. A unit test
also checks that each graph's unit is the same length on both axes (`graph.js` given one scale, not two).

## À trancher (the owner's word)

1. Paying coin by coin in A (at most 7 drags a ride). The payment is the formula; if he finds it slow, the coins could
   go by stacks of two.
2. The duel's taxis are now RED and GREEN (x + 5, 1,5x), other companies than A's blue one (2x + 5), so that the graph
   can be orthonormal.
3. D's graph: Léa's squared paper or the candle box's leaflet.
4. The lesson's own atelier « L’atelier des modèles », or the unit's workbench kept.
5. C's lawn drawn as a plan from above with Zéro drawn upright on it (the only way the hedge lies along the graph's
   x-axis with the depth fitting under it).

## The checklist (GAME_WORLD.md §0) — design answers; the walk and the eye answer the rest when built

| # | Design answer |
|---|---|
| 1 | one Saturday, forward: on foot, seated in the taxi, on foot again; every change of place lived through kit2d's ride and stage-start animation |
| 2 | each place fills the screen (the taxi's cutaway, the square, the lawn, the garden at night); pale town, garden and lavender night; to check: walk, eye |
| 3 | the hook (Noé at 14 km) comes back as the last round's copy, his two answers side by side |
| 4 | four unknowns, four gestures, the no-copy test above (lesson, chapter, part C, pilots) |
| 5 | A's first mission: one bill, one tray, one dotted path, the meter already at 5,00 € |
| 6 | each place's objects are listed above; no decor handle |
| 7 | five beats in each place; an inventory of words; a window after each place |
| 8 | wrong answers stay (his payment, his sign, his width, his duration); families and three repairs; choices dealt anew |
| 9 | the avenue = B's x-axis; the hedge = C's x-axis; the candle = D's y-axis, the ruler of hours = D's x-axis; EVERY graph orthonormal (B 0–14 × 0–22, C 0–6 × 0–10, D 0–13 × 0–19, square grids) |
| 10 | ring, step, guides, ghosts in B, C, D; « ≈ » between gridlines in D; to check: walk |
| 11 | each place's console material is named; Zéro's card docked; to check: walk `noCover` |
| 12 | numbers typed (longest answer: 4 characters, « 16,5 »); drags counted (A: 7 at most); KaTeX on every label |
| 13 | voice lines in `world/voice.js`; sounds listed; to check: walk, ear |
| 14 | check-up and last round on Ligne Express's parcel run (kit2d), no clock; kit2d's ride between every two places, ≤ 2 calculations |
| 15 | four copies, each opening by itself after the place's last sentence |
| 16 | the header as above; the lab is the unit's workbench until line 19 is answered |
| 17 | to check: walk at 1366×768 (C: 400 px of graph + 220 px of lawn; B: 528 px of graph + the avenue) |
| 18 | skills `formule` (A, C), `comparer` (B), `choisir` (D) recorded by form; outings on `RETOUR`, `WRITTEN`, `BREVET` |
| 19 | NO today — owed (à trancher 4) |
| 20 | nothing imported from `ligneExpress/places/`, `art.js` (but `graph`), `city.js`, `tracks.js` of `ligneExpress/`; the ride and the parcel run come from kit2d; to check: `grep` |
