# 2D design — `equation-produit-nul` on its own world « La place aux jets d'eau » (`water-jets`)

**Status:** designed on 2026-12-11 by the main session. Not validated by the founder. Every number below was
recomputed by a script the same day (`equation-produit-nul-nums.mjs`, « every line ok »), then checked adversarially by
a second, independent script (`equation-produit-nul-check.mjs`: polynomials expanded as coefficients, the bank's cases
re-read from `bank.blueprint.mjs`; 214 checks, all ok after the corrections of the review below); `world/story.test.js`
must recompute them again with its own oracle.

**Review of 2026-12-11 (corrections made in this page):** the place-3 card $8x - 2x^2$ (feet 0 and 4) collided with
the bank's thrown balls $k\,t(4 - t)$ → $6x - 4x^2$; the vertical jet $10t - 5t^2$ repeated the answer 2 of Hugo's
jet just before it → $12t - 5t^2$; the bank's form $a^2x^2 - b^2$ was never met → the last card is $9 - 4x^2$; every
copy now says « si et seulement si l'un au moins » (« si l'un de ses facteurs est nul » is the wrong direction for
solving); the last round's first line printed the answer of its own hole; the reverse arch's wrong program was
described upside down; the strip under the floor cannot show −5 m (72 px): values are clipped and written; the benches
were 800 px wide in a 770 px bench → 40 px per metre; positions given for the carpet, the basket of lamps and the card;
one wrong reason that did not refute its choice replaced; the check-up's module `00` named.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model of the format:**
`DESIGN_2D_MULTIPLES_ET_DIVISEURS_COMMUNS.md`. **Model to read in code:** the last kit2d lesson committed on `dev`
(`gameworld/muralWall/` or `gameworld/honeyHarvest/`), for `placeKit`, the copies, the windows and their labs.

Today the lesson plays « Le ciné-club » on `tunable-world` (kind `screen`: an image's width × height, a remote whose
one number drives two motors, film cards to factorise). The learning is kept; the world, the story and every gesture
are new.

## The brief — each skill and where it is taught

| Learning point                                                        | Key (id kept)                         | Place                 | As               |
| --------------------------------------------------------------------- | ------------------------------------- | --------------------- | ---------------- |
| P1 — a product is 0 if and only if one at least of its factors is 0   | `K.nul` `produit-nul`                 | 1. Le tapis de jets   | STAGE (module 1) |
| P1 — the value of a product for a given x (bank level 1)              | `K.nul`                               | 2. Les arches (VIVRE) | BEAT             |
| P2 — solve $(ax + b)(cx + d) = 0$: each factor gives its own equation | `K.resoudre` `resoudre`               | 2. Les arches         | STAGE (module 2) |
| P3 — reach a zero product by a common factor first                    | `K.factoriser` `factoriser`           | 3. Le grand jet       | STAGE (module 3) |
| P3 — reach a zero product by $a^2 - b^2$ first (also $a^2x^2 - b^2$)   | `K.factoriser`                        | 3. Le grand jet       | BEAT (goal 2, VARIER) |
| P3 — never divide by x (the solution 0 is lost)                       | `K.factoriser`                        | 3. Le grand jet       | BEAT (VARIER)    |

The three keys, their order and their ids stay (`world/yard.js › K`: `produit-nul`, `resoudre`, `factoriser`): three
places (stages fit the lesson — P3's two ways of factorising share ONE unknown, the factorised form, so they are two
goals of one place, not two places). The modules of `lesson.config.js` keep their ids and numbers (`00 echauffement` — the check-up —, `01 produit-nul`,
`02 deux-solutions`, `03 factoriser-d-abord`, `04 la-fiche`, `05 defi-brevet`, `06 evaluation`); their titles and
descriptions are rewritten (« Le tapis de jets », « Les arches », « Le grand jet »). The emoji 🎬 becomes ⛲.

**Definitions, words and notations — each lived, then stated** (A7):

| What                                                    | Lived in                                         | Stated in window |
| ------------------------------------------------------- | ------------------------------------------------ | ---------------- |
| « facteur », « produit » (6e–5e words, recalled)        | place 1, the counter « rangées × colonnes »      | `produit-nul`    |
| « un produit est nul si et seulement si… »              | place 1, the lid and the pause                   | `produit-nul`    |
| « l'un AU MOINS » (both may be 0; three factors)        | place 1, the general tap                         | `produit-nul`    |
| « équation produit nul », « solution »                  | place 2, the lamps                               | `resoudre`       |
| « une équation produit nul a (au plus) deux solutions » | place 2, DIRE 2                                  | `resoudre`       |
| « se ramener à un produit égal à 0 », « factoriser »    | place 3, the program cards                       | `factoriser`     |
| never divide by $x$                                     | place 3, Hugo's notebook                         | `factoriser`     |

No window uses a word a later place introduces: window 1 never says « solution » or « équation » (place 2's words).

## The story — its own, logical

The town's **water square** (« la place aux jets d'eau », a flat paved square whose floor hides nozzles, as in many
French towns in summer) reopens for the summer. Tonight is its first evening show, « Les arches de lumière »: jets of
water drawn as arches, each lit from the floor where the water comes out and where it falls back.

- **Zéro** walks on the wet paving, on foot, in yellow boots (indoors-like: no vehicle on the square). The ride
  between two places is the kit's (A20): the evening city on the cargo bike, then he leaves the bike at the square's
  edge and walks in.
- **People:** Mme Rocher (the town's fountain technician, her weatherproof control box on a post), Inès and Tom (two
  pupils of 3e who help as summer volunteers), Hugo (the volunteer whose mistakes are discussed), « les petits » (young
  children who play in the jets, seen, never asked anything).
- **The square's ruler:** a line of brass nozzle discs crosses the square, one every metre, numbered from the centre
  plate 0: to the right 1, 2, 3…, to the left −1, −2, −3… (a thermometer lying down, Mme Rocher says). « Abscisse » is
  never needed: « le point $x$ » is a disc of the ruler.
- **Why heights are products (said once, place 2):** Mme Rocher's box draws each arch from its PROGRAM, a formula in $x$:
  above the disc $x$, the water passes at $h$ metres. A program written as a product can be read by the lamps' module;
  a program written as a sum cannot (place 3's problem).
- No money, no brand, no ticket.

**Used elsewhere, so not here:** deliveries, food truck, rocket, snow, orchard, tower, party, posters, BD, cake frame,
judo, talent show, science stand, schoolbags, honey, nest boxes, mural, automata, pyramids, treetop park, swimming pool,
school fair, shared garden, film club (this lesson's own old world), juice bar, canal and market, print workshop, hike,
lifts. The bank's ball and tennis ball thrown upwards are not the story; the square's vertical jet (place 3) has its own
numbers.

## The opening question

**Asked at the start, by instinct, nothing judged:** « Le grand jet de ce soir sort du sol un peu à gauche du centre.
Au-dessus du point $x$ de la règle, l'eau passe à $h = 9 - (x - 2)^2$ mètres. Les petits posent un seau là où l'eau
retombe, à droite du centre. À combien de mètres du centre ? » Answers (shuffled): « À 3 m » (the root of 9, the shift
forgotten), « À 5 m », « À 9 m » (the 9 read as a distance).

**Proved at the end** as a brevet copy: $9 - (x - 2)^2 = (3 - (x - 2))(3 + (x - 2)) = (5 - x)(x + 1)$, a zero product:
$x = 5$ or $x = -1$. The bucket is at 5 m to the right; the jet leaves the floor 1 m to the left. The top: 9 m above
the disc 2.

## Rules shared by the three places

- Scene 960 × 712 beside the 380 px console, edge to edge (`bleed`); one screen, nothing scrolls; decor PALE (sand
  paving, thin grey joints, a pale evening sky turning lavender), shapes brand blue; the water a light cyan with a
  darker edge, the lamps warm yellow, the numbers dark ink.
- **The square is drawn to scale, the same both ways: 50 px per metre** across and up (A19: the scene shares the axis).
  The ruler runs from −8 to 8 (800 px); the floor line at y = 640; the highest water of the lesson, 10,125 m (place 3's
  copy), reaches y = 134, under the formula line (y ≤ 60). Every arch is the true graph of its program on this lattice:
  the arch IS the curve, its feet ARE the solutions on the axis. Ruler px: $x$ ↦ $480 + 50x$ (−8 at 80, 8 at 880).
- **Under the floor** a pale strip y 640–700 shows 1,2 m below the floor; a negative height (the probe's pole, a dashed
  curve « sous le sol ») is drawn down to y = 700 and CLIPPED there, its value written beside the cut (« −5 m »).
- **The lamps** wait in a basket at the ruler's right end (px 905, y 600); a lamp is dragged from it onto the ruler; a
  typed lamp position accepts a signed decimal from −8 to 8 (outside: the field's rule « un nombre de −8 à 8 », no
  judgement) and flies there exactly, even off the half metre.
- The formula line is at the top, centred, KaTeX: the current program, $h = (x + 4)(2 - x)$.
- **The machine judges.** What he set is RUN: the valves spray, the lid lifts, the water rises from the floor, the lamps
  light. What he set stays on screen (his lamp on its disc, his valve turned).
- A number is TYPED (« ⌨ tape le nombre », caret visible); a lamp is DRAGGED along the ruler and snaps to the half metre
  (the longest drag is one gesture, no press-by-press). A wrong answer keeps his value, says what is wrong with HIS
  answer, never the right one, never « faux ». A prediction is run (the real arch appears), then a NEW program is dealt.
  Choices are shuffled at display.
- **No line of a copy prints the answer of another hole**: the same number asked twice is a hole twice (checked by a
  test on the five copies).
- A drop is accepted anywhere on the ruler; a refused piece (place 3) glides back to its term.
- A beat's final answer stays at least 2.5 s on screen when the voice is off.
- **One unknown per place:** WHICH FACTOR is 0 when the product is 0 (place 1), the TWO VALUES of $x$ (place 2), the
  FACTORISED FORM (place 3).

**The no-copy test (A4), against the chapter.** Place → unknown → gesture → object:

| Place            | Unknown                    | Gesture                                          | Object                                   |
| ---------------- | -------------------------- | ------------------------------------------------ | ---------------------------------------- |
| Le tapis de jets | which factor is 0          | press to toggle (valves, switches, a lid lifted) | a 6 × 8 carpet of floor nozzles          |
| Les arches       | the two solutions          | drag along a ruler (a lamp onto a disc)          | the square's ruler and its arches        |
| Le grand jet     | the factorised form        | pull a shared piece out of two groups; split a square into two equal pieces; drop into a mould | the program card's terms |

**Gestures → the library** (`GESTURE_LIBRARY_DESIGN.md`): press to toggle (valves, switches, general tap) → `h.tap`
mode `many`; drag along a ruler with a half-metre snap (Zéro with the probe, a lamp, a bench lamp) → `h.slide` with a
`zone` (a press on the ruler sets it) and its typed twin; a lamp from the basket to the ruler → `h.carry`; pull a shared
piece out of two terms (both twins lift) → `h.pairUp` in `tap` + `drag` mode, the match judged by the card; split a
square number into two equal pieces → `h.stack` `split`; drop pieces into the mould's two slots → `h.slots`; drag a
term across the « = » (its sign flips) → `h.balance` `move`; every typed number → `twin` / `h.ask`. Where the library
lacks a verb at build time, the place codes it on `core/session` and reports it.

None is the film club's (an image's sides, a remote, plates on motors). The chapter's other lessons are being
redesigned at the same time: the reviewer compares this table with theirs before the build.

## Place 1 — « Le tapis de jets » (`tapis`, key `K.nul`)

**The unknown:** when a product is 0, which of its factors is 0 — and that ONE suffices.

**The scene:** the corner of the square where the little ones play: a carpet of 6 rows × 8 columns of flush floor
nozzles, seen slightly from above (rows going back, columns across). On the left edge, the 6 **row valves** (wheels on
the water pipe of each row). Along the front edge, the 8 **column switches** (round floor buttons: the electric control
of each column). A nozzle sprays when its row has water AND its column is switched on. On Mme Rocher's post, the
**counter**: « $r$ rangées × $c$ colonnes = $N$ jets », written live in KaTeX. One gesture: a press on a valve or a
switch toggles it (a squeak of the wheel, the click of the button, the row's water rushing). Every valve, switch and
nozzle answers the hand; nothing else does. **Positions (scene units):** the carpet a trapezoid, its back row y = 300
(8 nozzles, pitch 56 px, x 316–708), its front row y = 560 (pitch 72 px, x 260–764), 6 rows 52 px apart; the row
valves (wheels Ø 40) at x = 190 on each row's line; the column switches (discs Ø 44) at y = 615 under each front
column; the switches' lid a grey bar x 230–800, y 590–645; Mme Rocher's post and counter at x 830–950, y 110–300;
the general tap (VARIER only) on the pipe's entry at (110, 250). A hit pad of at least 44 px round each control.

**VIVRE, goal 1 — « Douze jets pour les petits ».** Everything is closed: $0 \times 0 = 0$. Mme Rocher: « Les petits
arrivent : il me faut exactement 12 jets. » He opens valves and switches; the nozzles at the crossings spray.

- 15 jets ($3 \times 5$): « 3 rangées × 5 colonnes = 15 jets : 3 de trop pour les petits. » (free play: asked again)
- 12 jets: « Parfait ! » Then Inès: « Et autrement ? Encore 12, mais pas avec les mêmes nombres. » A second pair.
  The four pairs that give 12 on this carpet: $2 \times 6$, $3 \times 4$, $4 \times 3$, $6 \times 2$. His two pairs
  stay written on the post (they serve in DIRE 2).

**VIVRE, goal 2 — « La pause ».** All open: $6 \times 8 = 48$ jets. Mme Rocher: « Pause goûter : plus un seul jet, en
touchant le moins de commandes possible. » A tap counter counts his presses.

- 3 rows and 4 columns closed: « $3 \times 4 = 12$ : il reste 12 jets. »
- All 8 switches (8 presses): « Plus un jet : $6 \times 0 = 0$. Mais on pouvait toucher moins de commandes. »
- All 6 valves (6 presses): « Plus un jet, et tes 8 colonnes sont toujours allumées : $0 \times 8 = 0$. Un seul des
  deux nombres à 0 suffit. »

**DIRE**

1. « Le compteur affiche 0 jet. Que sait-on ? » Right: « Le nombre de rangées ouvertes est 0, ou le nombre de colonnes
   allumées est 0. » Wrong: « Les deux nombres sont 0. » (« À la pause, tes 8 colonnes étaient allumées et il n'y
   avait aucun jet. »), « Le nombre de rangées est 0. » (« $6 \times 0 = 0$ aussi : les colonnes peuvent suffire. »).
2. « Le compteur affiche 12 jets. Sait-on combien de rangées sont ouvertes ? » Right: « Non : plusieurs produits
   donnent 12. » Wrong: « Oui, 3 rangées. » (« Tout à l'heure, tu as fait 12 avec [the one of his two pairs whose rows are not 3]. » —
only one pair of 12 has 3 rows, so one of his two never does), « Oui, 12 rangées. »
   (« Le tapis n'a que 6 rangées. »).

**PRÉVOIR — the disjunction of cases, lived.** Mme Rocher puts the cover on the switches (a grey lid over the front
edge): he sees the valves, not the switches. « Le compteur affiche 0. Tu vois 5 rangées ouvertes. Combien de colonnes
sont allumées ? » He types; the lid lifts (the run): 0. If he typed 3: « $5 \times 3 = 15$ : le compteur afficherait
15. » Then « Pourquoi forcément 0 ? » Right: « 5 n'est pas 0, donc c'est l'autre nombre qui vaut 0. » Wrong:
« Parce que $5 \times 0 = 5$. » (« $5 \times 0 = 0$ : c'est pour ça que le compteur affiche 0. »), « Parce qu'on ne voit
pas les colonnes. » (« Le compteur suffit : $5 \times c = 0$. »). Cases dealt after it: 4 rows open → 0 columns; then
0 rows open, the counter at 0 → a choice « 0 colonne », « 8 colonnes », « on ne peut pas savoir »; right « on ne peut
pas savoir », the lid lifts on 3 columns on ($0 \times 3 = 0$).

**VARIER**

- **The trap (family `pas-zero`):** Hugo: « Le compteur affiche 6 jets, donc 6 rangées sont ouvertes. » « Montre-lui
  qu'il se trompe. » He builds 6 jets with another number of rows on the carpet: $1 \times 6$, $2 \times 3$ or
  $3 \times 2$ (and $6 \times 1$ is refused: « Là, Hugo aurait raison : 6 rangées. Trouve un tapis où il a tort. »).
  Zéro: « Seul un produit égal à 0 oblige un facteur à valoir 0. »
- **Three factors (« l'un au moins »):** the general tap appears at the pipe's entry: $g = 1$ open, $g = 0$ closed. All
  open, $6 \times 8 \times 1 = 48$. « Éteins tout d'un seul geste. » He closes the general tap: $6 \times 8 \times 0 = 0$.
- **Beyond counting:** Mme Rocher's box multiplies any numbers, negative or decimal. Three quick cards to complete by
  typing: $(-7) \times 0 = ☐$ (0) ; $0{,}5 \times ☐ = 0$ (0) ; $(-3) \times ☐ \times 4 = 0$ (0). Each answer is run on
  the box's screen.

**ÉCRIRE — the copy.** « Le compteur d'un tapis de jets affiche le produit $r \times c$. 1) Ce soir, il affiche 0 et 5
rangées sont ouvertes. Combien de colonnes sont allumées ? Justifier. 2) Mme Rocher programme $A = (x - 7)(x + 1)$.
Calculer $A$ pour $x = 7$, puis pour $x = -1$. »

- « $5 \times c = 0$ et $5 \neq 0$, donc $c$ = [[0]] : [[aucune|une|cinq]] colonne n'est allumée. »
- « Pour $x = 7$ : $A$ = [[0]] × [[8]] = [[0]]. »
- « Pour $x = -1$ : $A$ = [[-8]] × [[0]] = [[0]]. »

## Place 2 — « Les arches » (`arche`, key `K.resoudre`)

**The unknown:** the two values of $x$ where an arch touches the floor: the solutions of its program equal to 0.

**The scene:** the whole square seen from the side, to scale: the ruler of brass discs from −8 to 8 across the floor,
the centre plate at 0, the evening sky above (no water yet). Mme Rocher's box on its post shows the program at the top:
« Arche 1 : $h = (x + 1)(3 - x)$ ». Zéro stands on the ruler carrying two floor lamps (round, warm yellow). Under the
floor line, a thin strip shows where the box's curve would go « sous le sol » (dashed, pale: no water there).

**VIVRE, goal 1 — « Chercher avec la sonde ».** Mme Rocher hands Zéro the probe: « Là où tu te tiens, la sonde calcule
les deux facteurs du programme et leur produit : la hauteur où passera l'eau au-dessus de toi. » He DRAGS Zéro along
the ruler (snap to the half metre). Above him, a dotted pole rises to the height; the box writes live: at $x = 2$,
« $x + 1 = 3$ ; $3 - x = 1$ ; $h = 3 \times 1 = 3$ m ». At $x = 0$: $1 \times 3 = 3$ m ; at $x = 1$: 4 m ; at $x = 4$:
$5 \times (-1) = -5$, the pole goes down into the floor strip, « sous le sol : pas d'eau ici ». (This is bank level 1:
the value of a product for a given $x$.) He presses ⬇ « Poser une lampe » where he wants. Two lamps placed, « Ouvrir
l'eau ▸ »: the arch rises from the floor and falls back.

- A lamp on $x = 2$ (dry floor): « Ta lampe en $x = 2$ éclaire le sol sec : là, l'eau passe à 3 m. »
- Both on $-1$ and $3$: the water leaves the floor in the first lamp's light and falls into the second's. « L'arche
  touche le sol là où un facteur vaut 0. »

**VIVRE, goal 2 — « Sans la sonde ».** Mme Rocher takes the probe back: « Arche 2 : $h = (x + 4)(2 - x)$. Pose les
lampes d'abord, j'ouvre l'eau ensuite. » He drags the two lamps directly onto the ruler (no reading under them). The
water is run.

- A lamp on 4 (the sign copied, family `signe`): the arch rises from −4 to 2; his lamp shines on the floor at 4: « En
  $x = 4$ : $x + 4 = 8$ et $2 - x = -2$, le produit vaut $-16$, pas 0. » A new program is dealt: $h = (x - 1)(6 - x)$
  (feet 1 and 6, top 6,25 m).
- Right: « Deux facteurs, deux petites équations : $x + 4 = 0$, $2 - x = 0$. »

**DIRE**

1. « Pourquoi l'arche 2 touche-t-elle le sol en $x = -4$ ? » Right: « Là, $x + 4 = 0$ : le produit vaut 0. » Wrong:
   « Parce que 4 est écrit dans le programme. » (« Le programme porte $+ 4$ : en $x = 4$, $x + 4 = 8$. »), « Parce que
   $2 - x$ vaut 0 en $-4$. » (« En $x = -4$, $2 - x = 6$. »).
2. « Combien de fois une arche touche-t-elle le sol ? » Right: « Deux fois : une par facteur. » Wrong: « Une fois, là
   où l'eau retombe. » (« Elle sort aussi du sol : l'autre facteur y vaut 0. »), « Trois fois : au départ, en haut et à
   l'arrivée. » (« En haut, l'eau de l'arche 2 passe à 9 m : là, le produit vaut 9, pas 0. »).

**PRÉVOIR — a coefficient.** « Arche 3 : $h = (2x - 2)(4 - x)$. » First, by eye: « Le pied de gauche est-il à gauche ou
à droite du centre ? » (two answers, judged by the run). Then he types the two feet; his two lamps fly to HIS values;
the water runs (feet 1 and 4, top 4,5 m). Then « Pourquoi 1 ? » Right: « $2x - 2 = 0$ donne $2x = 2$, puis $x = 1$. »
Wrong: « $2x - 2 = 0$ donne $x = 2$. » (family `coef`: « En $x = 2$, $2x - 2 = 2$. »). Programs dealt after it, one by
one: $h = (5 - 2x)(x + 1)$ (feet −1 and 2,5: a half metre, the lamp snaps there; top 6,125 m),
$h = (3x + 6)(1 - x)$ (feet −2 and 1; top 6,75 m), $h = (4x - 8)(5 - x)$ (feet 2 and 5; top 9 m). The question asks in
turn for the smaller foot, the greater, both, so no position is learnt by heart.

**VARIER**

- **The reverse:** « Pour la fin du spectacle, l'arche doit sortir en $x = -3$ et retomber en $x = 2$. Écris son
  programme. » The box shows $h = (x + ☐)(☐ - x)$; he types the two numbers; the box draws HIS arch. Right:
  $(x + 3)(2 - x)$ (top 6,25 m). His $(x - 3)(2 - x)$ is drawn as it is: a tiny arch between 2 and 3 (top 0,25 m), the rest of its
  curve under the floor (« Ton programme ne sort pas du sol en $-3$ : en $x = -3$, $x - 3 = -6$. »).
- **The trap (family `pas-zero`):** Hugo, on arch 1 ($h = (x + 1)(3 - x)$): « Pour que l'eau passe à 5 m au-dessus
  d'une lampe : $x + 1 = 5$ ou $3 - x = 5$, donc $x = 4$ ou $x = -2$. » His two lamps are placed; a 5 m mark hangs on
  the pole. The water runs: the arch tops at 4 m above the disc 1; at 4 and at −2 the box reads $-5$, under the floor.
  « Qu'en dis-tu ? » Right: « La règle ne marche que pour un produit égal à 0 : ici, l'eau ne monte jamais à 5 m. »
  Wrong: « Il a raison. » (« En $x = 4$ : $5 \times (-1) = -5$, pas 5. »), « Il a juste oublié une lampe. » (« Ses deux
  lampes sont posées, et aucune n'est sous l'eau. »).
- **A teammate's mistake (family `signe`):** Hugo's notebook: « $(x + 3)(1 - x) = 0$ : $x = 3$ ou $x = 1$. » He names
  it (« il a recopié le signe de $+ 3$ »), then drags Hugo's wrong lamp to its disc; the water checks it (feet −3 and 1).

**ÉCRIRE — the copy.** « Sur la place, au-dessus du point $x$ de la règle, l'eau d'une arche passe à
$h = (3x + 3)(2 - x)$ mètres. 1) Résoudre l'équation $(3x + 3)(2 - x) = 0$. 2) En déduire la distance entre les deux
pieds de l'arche. »

- « Un produit est nul si et seulement si [[l'un au moins de ses facteurs|chacun de ses facteurs|la somme de ses
  facteurs]] est nul. »
- « $3x + 3 = 0$ donne $x$ = [[-1]] ; $2 - x = 0$ donne $x$ = [[2]]. »
- « Les pieds sont à [[3]] m l'un de l'autre. »

## Place 3 — « Le grand jet » (`grandjet`, key `K.factoriser`)

**The unknown:** the factorised form of a program written as a sum — the step that comes BEFORE the rule.

**The scene:** the centre of the square: the big round plate with its central nozzle at 0, the ruler, Zéro with his two
lamps. Mme Rocher's box now receives the show's last programs from the town hall, written developed. Its lamps module
has two slots joined by « × »: « Je ne lis que les produits. » The PROGRAM CARD is large, on the box's screen beside the
plate: each term is a small row of factor PIECES (tokens) — $5x$ is [5][x], $x^2$ is [x][x], $6x$ is [2][3][x],
$4x^2$ is [2][2][x][x], $10x$ is [2][5][x], $9x$ is [9][x], $2x^2$ is [2][x][x], $2x$ is [2][x]; in an umbrella
card a square number is ONE piece that a tap splits into two equal pieces ([4] → [2][2], [9] → [3][3]); a bracket can
be ONE piece ([x + 3]). Every piece can be grabbed. **Card position:** the box's screen, upper left, x 20–370,
y 72–312 (pieces 40 × 40, terms on two rows, the mould or the product's slots on a third): every arch of this place
passes right of it or under it (the check script asserts it), so the card never hides the water.

**VIVRE, goal 1 — « Sortir le facteur commun ».** « Programme : $h = 5x - x^2$. » Mme Rocher: « Mets-le sous forme de
produit, sinon les lampes ne s'allument pas. » He drags a piece out of a term to the front of the bracket:

- He drags [5]: it is not in $x^2$; it glides back: « 5 n'est pas un facteur de $x^2$. »
- He drags [x]: its twin in the other term lifts with it; they land together in front; the bracket keeps what is left:
  $x(5 - x)$. The box develops it back, piece by piece: « $x \times 5 - x \times x = 5x - x^2$ : c'est le programme. »
- The slots read $x$ and $5 - x$; he types the two lamp positions (the skill of place 2, typed, no new unknown): 0 and
  5. The water leaves the centre nozzle and falls at 5 (top 6,25 m).
- Second card: $h = 6x - 4x^2$ (a low jet for the little ones). Pulling [x] alone gives $x(6 - 4x)$; pulling [2] and
  [x] gives $2x(3 - 2x)$; the box accepts both (it develops each), and the lamps go to 0 and 1,5 either way (top
  2,25 m above the disc 0,75). « Les deux produits sont justes. »

**VIVRE, goal 2 — « Le parapluie ».** A new kind of jet: the « parapluie », water rising from the plate and falling on
both sides. « Programme : $h = 4 - x^2$. » Mme Rocher puts the mould from the chapter's lesson on the box:
« $a^2 - b^2 = (a - b)(a + b)$ ». He taps [4] → [2][2] ($x^2$ is already [x][x]), and drops one piece of each into the mould's slots $a$ and $b$:
$(2 - x)(2 + x)$. The box develops it: $4 + 2x - 2x - x^2 = 4 - x^2$ ✓. Lamps: 2 and −2 (typed). The umbrella opens
(top 4 m).

- Dropped the wrong way, $(x - 2)(x + 2)$: the box develops: « $x^2 - 4$ : c'est le programme à l'envers, l'eau
  passerait sous le sol. »
- Second card: $h = 4 - (x + 3)^2$, an umbrella centred on the disc −3. The bracket is ONE piece: [x + 3][x + 3].
  The mould gives $(2 - (x + 3))(2 + (x + 3))$; the box asks to remove the brackets (a skill of chapter 2): he types
  $(☐ - x)(x + ☐)$: $(-1 - x)(x + 5)$. Lamps −5 and −1 (top 4 m above −3).

**DIRE**

1. « Pourquoi une lampe au centre, en $x = 0$, pour $5x - x^2$ ? » Right: « $x$ est un facteur de $x(5 - x)$ : en
   $x = 0$, le produit vaut 0. » Wrong: « Il n'en faut pas : le jet ne sort pas du centre. » (« Il sort de la buse
   centrale : regarde le départ de l'eau. »), « Parce que $5 - 5 = 0$. » (« Ça, c'est la lampe en $x = 5$. »).
2. « Avant d'utiliser la règle du produit nul, il faut… » Right: « un produit d'un côté et 0 de l'autre. » Wrong:
   « développer le programme. » (« $5x - x^2$ est déjà développé : c'est justement ce que les lampes ne lisent pas. »),
   « diviser par $x$. » (« La lampe du centre disparaîtrait : on le verra avec Hugo. »).

**PRÉVOIR.** « Programme : $h = 10x - 4x^2$. » By eye: « Ce jet retombe-t-il plus près ou plus loin que celui de
$5x - x^2$ (qui retombait en 5) ? » Then he factorises it on the card (any right product: $2x(5 - 2x)$ or
$x(10 - 4x)$) and types where it falls back; his lamp flies to HIS value; the water runs (falls at 2,5; top 6,25 m).
« Pourquoi 2,5 ? » Right: « $5 - 2x = 0$ donne $x = 2{,}5$. » Wrong: « $10 - 4 = 6$. » (« En $x = 6$,
$10x - 4x^2 = 60 - 144$ : bien sous le sol. ») — the reasons are dealt anew. Cases dealt after it: $h = 1 - (x - 4)^2$
(a small umbrella on the disc 4: feet 3 and 5, top 1 m), $h = 2{,}25 - (x - 5)^2$ (feet 3,5 and 6,5, top 2,25 m), $h = 6x - 4x^2$
again, factorised the OTHER way than in goal 1 (falls at 1,5).

**VARIER**

- **The trap (family `divise-x`):** Hugo's notebook: « $x^2 = 2x$ : je divise par $x$, donc $x = 2$. » His one lamp is
  placed at 2; the small jet $h = 2x - x^2$ runs (top 1 m): it leaves the centre nozzle in the dark. « Qu'a-t-il
  perdu ? » Right: « La solution 0 : il faut écrire $x^2 - 2x = 0$, puis $x(x - 2) = 0$. » Wrong: « Rien : 0 n'est pas
  une solution. » (« $0^2 = 0$ et $2 \times 0 = 0$ : 0 vérifie l'égalité. »), « Il fallait diviser par 2. » (« $x^2$
  divisé par 2 n'est pas $x$. »). Then he moves everything to one side on the card (drag $2x$ across the « = »: it
  changes sign) and pulls out [x]; the second lamp lights the centre.
- **Another letter: the vertical jet.** In the middle of the plate a jet shoots straight up. « Une goutte est à
  $h = 12t - 5t^2$ mètres au bout de $t$ secondes. Quand retombe-t-elle ? » The card: $12t$ is [12][t], $5t^2$ is
  [5][t][t]; he pulls out [t]: $t(12 - 5t)$; types 2,4 s. A stopwatch runs with the drop (drawn on the plate's
  vertical, 50 px per metre): up to 7,2 m at 1,2 s, back on the plate at 2,4 s. « $t = 0$ : c'est le départ. »
- **$a^2x^2 - b^2$ without the mould:** a last card, $h = 9 - 4x^2$ (the bank's form $a^2x^2 - b^2$), solved from start
  to end with the mould hidden: an empty frame « ( − )( + ) »; he splits [9] → [3][3] and [4] → [2][2], and drops [3]
  and [2][x] into it himself: $(3 - 2x)(3 + 2x)$, then types the lamps −1,5 and 1,5 (top 9 m). His $(3 - 4x)(3 + 4x)$
  (the 4 not split) is developed: « $9 - 16x^2$ : ce n'est pas le programme. » (family `carre`)

**ÉCRIRE — the copy.** « Le dernier jet de la soirée part du centre de la place. Au-dessus du point $x$, l'eau passe à
$h = 9x - 2x^2$ mètres. 1) Factoriser $9x - 2x^2$. 2) Résoudre $9x - 2x^2 = 0$. 3) À quelle distance du centre le jet
retombe-t-il ? »

- « $9x - 2x^2 = x \times$ ( [[9]] $- 2x$ ). »
- « Un produit est nul si et seulement si l'un au moins de ses facteurs est nul : $x$ = [[0]] ou $x$ = [[4,5]]. »
- « Le jet retombe à [[4,5]] m du centre de la place. »

(Its top: 10,125 m above the disc 2,25 — the tallest water of the lesson, drawn to scale behind the copy.)

## The windows — the three keys, each with its bench

Each window states what its place made him live: icon, title, idea, formula, method, trap, « Au brevet ». Wording:
today's `world/yard.js` keys and `world/knowledge.js` (both generated from `lesson.blueprint.mjs`: reword there, then
`npm run lesson:build -- equation-produit-nul`), shortened to a card (four lines at most). The window is the bigger
version (owner, 2026-12-11): text and voice on the left; on the right a **BENCH**, ~770 × 620 px, the place's own
object moved by hand, the rule's formula live at its top. A bench never saves and is never on the resume tape.
**The benches' lattice** (the place's 50 px per metre would need 800 px): 40 px per metre both ways, the ruler −8 … 8
over 640 px (bench x 65–705), the floor at bench y 560, the sky up to y 80 (12 m); a top above 12 m (a lamp dragged
far) is clipped at the edge with its value written; below the floor, the same clipped strip as in the places.

| Key            | Formula                                                   | Trap                                               |
| -------------- | --------------------------------------------------------- | -------------------------------------------------- |
| `produit-nul`  | $A \times B = 0$ si et seulement si $A = 0$ ou $B = 0$     | $A \times B = 6$ does not give $A = 6$ or $B = 6$  |
| `resoudre`     | $(x + 4)(2 - x) = 0$ : $x = -4$ ou $x = 2$                 | the sign copied: $x + 4 = 0$ gives $-4$, not 4     |
| `factoriser`   | $5x - x^2 = x(5 - x)$ : $x = 0$ ou $x = 5$                 | dividing by $x$ loses the solution 0               |

**`produit-nul`** 🎛️ « Quand un produit vaut zéro »
- idea: « Un produit est nul si et seulement si l'un au moins de ses facteurs est nul. Si un facteur n'est pas nul,
  c'est l'autre qui l'est. »
- method: « Je regarde chaque facteur. » / « Un seul facteur nul suffit. » / « Pour un produit qui ne vaut pas 0, la
  règle ne dit rien. »
- « Au brevet »: « $A = (x - 7)(x + 1)$. Calculer $A$ pour $x = 7$. » → « $0 \times 8 = 0$. »
- **BENCH « Le tapis »:** the 6 × 8 carpet, its 6 valves, 8 switches and general tap, all pressable; at the top
  « $r \times c \times g = N$ » live. Ready cases (buttons): « 3 × 4 » ; « 0 × 8 » ; « 6 × 0 » ; « le couvercle »
  (5 rows open, counter 0, switches hidden: he types $c$, the lid lifts) ; **the trap** « 6 jets » (Hugo's claim: the
  carpet sets $2 \times 3$, the label « 6 rangées ? » is crossed out by the count of open rows). Challenges: « Depuis
  $6 \times 8$, éteins tout en une seule pression » (the general tap) ; « Fais 0 jet en gardant 5 rangées ouvertes ».

**`resoudre`** 💡 « Résoudre une équation produit nul »
- idea: « Pour résoudre $(ax + b)(cx + d) = 0$, j'écris que chaque facteur vaut 0 : deux petites équations, deux
  solutions. »
- method: « $x + 4 = 0$ ou $2 - x = 0$. » / « $x = -4$ ou $x = 2$. » / « Je vérifie : chaque solution annule un
  facteur. »
- « Au brevet »: « Résoudre $(2x - 2)(4 - x) = 0$. » → « $2x - 2 = 0$ ou $4 - x = 0$ » / « $x = 1$ ou $x = 4$. »
- **BENCH « L'arche »:** the ruler −8 … 8 on the benches' lattice, an arch drawn from $h = (ax + b)(cx + d)$, and its
  two lamps. He DRAGS either lamp along the ruler (half-metre snap): the arch follows (the program is rewritten live,
  $a$ and $c$ kept, $b = -a\,x_1$ and $d = -c\,x_2$ recomputed from the lamps $x_1$, $x_2$), and the two small equations and their solutions are written at the top. Or he types $a, b, c, d$: the
  lamps go to the feet. Ready cases: $(x + 1)(3 - x)$ ; $(2x - 2)(4 - x)$ ; $(5 - 2x)(x + 1)$ (a half metre) ; **the
  trap** « $h = 5$ » on arch 1: a 5 m line across the sky, Hugo's lamps at 4 and −2 under the floor, the top at 4 m.
  Challenges: « Fais une arche qui sort en $-2{,}5$ et retombe en 1 » (e.g. $(2x + 5)(1 - x)$, top 6,125 m) ; « Fais une
  arche dont une lampe est au centre ».

**`factoriser`** 🧩 « Se ramener à un produit nul »
- idea: « Si l'équation n'est pas un produit égal à 0 : tout d'un côté, 0 de l'autre, puis je factorise — par un
  facteur commun, ou par $a^2 - b^2$. Je ne divise jamais par $x$. »
- method: « $x^2 = 5x$ devient $x^2 - 5x = 0$. » / « $x(x - 5) = 0$. » / « $x = 0$ ou $x = 5$. »
- « Au brevet »: « Résoudre $x^2 - 49 = 0$. » → « $(x - 7)(x + 7) = 0$ » / « $x = 7$ ou $x = -7$. »
- **BENCH « La carte du programme »:** the program card with its pieces (pull a shared piece out, split a square, the
  mould $a^2 - b^2$), the box developing his product back live, and the ruler below where the lamps of HIS product are
  placed and the jet drawn. Ready cases: $5x - x^2$ ; $6x - 4x^2$ ; $4 - (x + 3)^2$ ; $9 - 4x^2$ ; **the trap** « $x^2 = 2x$, divisé
  par $x$ » (one lamp, the centre dark). Challenges: « Factorise $10x - 4x^2$ de deux façons » ($x(10 - 4x)$ and
  $2x(5 - 2x)$) ; « Trouve un programme dont le jet ne part pas du centre » (any $a^2 - x^2$).

**Mistake families** (named in `story.js`, one repair sentence each, the second of a family opens a short repair on his
own numbers): `signe` (copies the sign: $x + 4 = 0$ → 4), `un-seul` (gives one solution only), `coef` (forgets to divide
by the coefficient: $2x - 2 = 0$ → 2), `pas-zero` (uses the rule for a product that is not 0), `divise-x` (divides by
$x$, loses 0), `carre` ($a^2 - b^2$ written $(a - b)^2$, or the mould reversed), `facteur` (pulls out a piece that is
not in both terms; the development does not give the program back), `deux-nuls` (believes both factors must be 0).

## The check-up — knowledge only, easy first, no clock, never evidence

Five questions on what the lesson stands on, each with two wrong answers and their reason: « Solution de $x + 5 = 0$ »
($-5$ ; wrong 5, 0) · « Solution de $2x - 8 = 0$ » (4 ; wrong 16, $-4$) · « $(-3) \times (-2) = $ » (6 ; wrong $-6$,
$-5$) · « $4x + 12$ se factorise en… » ($4(x + 3)$ ; wrong $4(x + 12)$, $4x \times 3$) · « $x^2 - 25 = $ »
($(x - 5)(x + 5)$ ; wrong $(x - 5)^2$, $(x - 25)(x + 25)$). Topics, each a link: « Mettre un problème en équation »,
« Développer un produit de deux sommes », « Factoriser une différence de deux carrés ».

## The last round

1. **The parcel run — five questions:** the smaller solution of $(x - 7)(x + 3) = 0$ ($-3$ ; wrong $-7$, 3) · the
   positive solution of $(2x - 9)(x + 4) = 0$ (4,5 ; wrong 9, $-4$) · the solutions of $x^2 - 10x = 0$ (0 and 10 ;
   wrong « 10 seulement », « $-10$ et 10 ») · the solutions of $x^2 - 36 = 0$ ($-6$ and 6 ; wrong « 6 seulement »,
   « $-36$ et 36 ») · the solutions of $(x - 1)^2 - 16 = 0$ ($-3$ and 5 ; wrong « $-15$ et 17 », « $-4$ et 4 »).
2. **The sort — four program cards**, two trays (« prêt pour la règle », « à factoriser d'abord »):
   $(2x - 6)(x + 4) = 0$ (ready) · $x^2 = 13x$ (factorise first) · $3x(x + 7) = 0$ (ready) · $(x + 2)^2 - 36 = 0$
   (factorise first). Played as the kit's sort; a card in the wrong tray glides back with its reason.
3. **The opening problem as a brevet copy:** « Au-dessus du point $x$ de la règle, l'eau du grand jet passe à
   $h = 9 - (x - 2)^2$ mètres. 1) Montrer que $9 - (x - 2)^2 = (5 - x)(x + 1)$. 2) Résoudre $(5 - x)(x + 1) = 0$.
   3) À combien de mètres du centre faut-il poser le seau, à droite ? »

   - « $9 - (x - 2)^2$ est de la forme $a^2 - b^2$, avec $a$ = [[3]] et $b = x - 2$. »
   - « Donc $9 - (x - 2)^2 = (a - b)(a + b)$ ; dans $a - b$, le signe « − » devant $(x - 2)$
     [[change les signes|garde les signes]] : on obtient $5 - x$. » (no line prints $a$'s value: the hole of line 1 stays
     a hole; the statement already prints $(5 - x)(x + 1)$, so no number of it is a hole)
   - « Un produit est nul si et seulement si l'un au moins de ses facteurs est nul : $x$ = [[5]] ou $x$ = [[-1]]. »
   - « Le seau est à [[5]] m à droite du centre ; le jet part à [[1]] m à [[gauche|droite]] du centre. »

**End card:** his opening answer beside the proved one, « À 5 m », the grand jet lit between its two lamps.

## The numbers — all recomputed

**Place 1:** $6 \times 8 = 48$ · 12 jets: $2 \times 6$, $3 \times 4$, $4 \times 3$, $6 \times 2$ (the only four on the
carpet) · $3 \times 5 = 15$, 3 too many · pause: $0 \times 8 = 0$ (6 presses), $6 \times 0 = 0$ (8 presses),
$3 \times 4 = 12$ · lid: $5 \times 0$, $5 \times 3 = 15$, $4 \times 0$, $0 \times 3 = 0$ · 6 jets: $1 \times 6$,
$2 \times 3$, $3 \times 2$, $6 \times 1$ · $6 \times 8 \times 0 = 0$ · copy: $(7 - 7)(7 + 1) = 0 \times 8$,
$(-1 - 7)(-1 + 1) = -8 \times 0$.

**Place 2 (feet ; top in m, at 50 px per metre):** $(x + 1)(3 - x)$: −1, 3 ; 4 (probe: 3 at 2 and at 0, 4 at 1, −5 at 4
and at −2) · $(x + 4)(2 - x)$: −4, 2 ; 9 (at 4: $8 \times (-2) = -16$) · $(x - 1)(6 - x)$: 1, 6 ; 6,25 ·
$(2x - 2)(4 - x)$: 1, 4 ; 4,5 · $(5 - 2x)(x + 1)$: −1, 2,5 ; 6,125 · $(3x + 6)(1 - x)$: −2, 1 ; 6,75 ·
$(4x - 8)(5 - x)$: 2, 5 ; 9 · $(x + 3)(2 - x)$: −3, 2 ; 6,25 · $(x + 3)(1 - x)$: −3, 1 ; 4 (Hugo's 3: $6 \times (-2)
= -12$) · copy $(3x + 3)(2 - x)$: −1, 2 ; 6,75 ; 3 m apart.

**Place 3:** $5x - x^2 = x(5 - x)$: 0, 5 ; 6,25 · $6x - 4x^2 = 2x(3 - 2x) = x(6 - 4x)$: 0, 1,5 ; 2,25 at 0,75 ·
$4 - x^2 = (2 - x)(2 + x)$: −2, 2 ; 4 · $4 - (x + 3)^2 = (-1 - x)(x + 5)$: −5, −1 ; 4 ·
$10x - 4x^2 = 2x(5 - 2x)$: 0, 2,5 ; 6,25 (wrong 6: $60 - 144$) · $1 - (x - 4)^2 = (5 - x)(x - 3)$: 3, 5 ; 1 ·
$2{,}25 - (x - 5)^2 = (6{,}5 - x)(x - 3{,}5)$: 3,5, 6,5 ; 2,25 · $9 - 4x^2 = (3 - 2x)(3 + 2x)$: −1,5, 1,5 ; 9 (his $(3 - 4x)(3 + 4x) = 9 - 16x^2$) ·
$2x - x^2 = x(2 - x)$: 0, 2 ; 1 · $12t - 5t^2 = t(12 - 5t)$: 0 s, 2,4 s ; 7,2 m at 1,2 s · copy
$9x - 2x^2 = x(9 - 2x)$: 0, 4,5 ; 10,125 (y = 134 px, under the formula line).

**Opening:** $9 - (x - 2)^2 = (5 - x)(x + 1)$: −1, 5 ; 9 at the disc 2 ; $\sqrt 9 = 3$ (wrong « 3 m »).

**Benches, check-up, last round:** $(2x + 5)(1 - x)$: −2,5, 1 ; 6,125 · $10x - 4x^2 = x(10 - 4x)$ · $4x + 12 = 4(x + 3)$
· $x^2 - 25 = (x - 5)(x + 5)$ · $(x - 7)(x + 3)$: −3, 7 · $(2x - 9)(x + 4)$: −4, 4,5 · $x^2 - 10x$: 0, 10 ·
$x^2 - 36$: −6, 6 · $(x - 1)^2 - 16 = (x - 5)(x + 3)$ · $(2x - 6)(x + 4)$: −4, 3 · $x^2 - 13x$: 0, 13 ·
$3x(x + 7)$: −7, 0 · $(x + 2)^2 - 36 = (x - 4)(x + 8)$.

Every arch opens upward between its feet, its feet lie on the ruler (−8 … 8) on a half metre, and its top fits the
scene (≤ 11,6 m): the script asserts it for each.

**Collisions (D12, same chapter only).** The script compared every pair of solutions above with the bank's 50
exercises (`bank.blueprint.mjs`: $(x - r)(x + s)$, the coefficient cases, $x^2 \pm kx$, $x^2 = kx$, $x^2 - r^2$,
$a^2x^2 - b^2$, $(x + a)^2 - b^2$, the thrown balls $k\,t(T - t)$, $E = (x - a)^2 - b^2$): none is taken, and no two
pairs of the lesson repeat. Six were replaced while designing: $(x + 2)(3 - x)$ (the bank's −2 and 3) →
$(x + 3)(2 - x)$ ; $6x - x^2$ (the bank's $x^2 = 6x$) → $5x - x^2$ ; $3x(x - 8)$ (the bank's $x^2 - 8x$) → $3x(x + 7)$ ;
$(x + 2)^2 - 49$ (the bank's) → $(x + 2)^2 - 36$ ; at the review, $8x - 2x^2$ (0 and 4, the bank's ball $5t(4 - t)$
and shuttlecock $3t(4 - t)$, missed by the first script) → $6x - 4x^2$ ; $10t - 5t^2$ (0 and 2, Hugo's jet just
before) → $12t - 5t^2$. **Decided at the chapter's cross-check (2026-12-11, evening):** the sibling `equation-x-carre-egal-a` opens on
$x^2 = 9$ (±3, its big bowl): the PRÉVOIR case $9 - x^2$ became $2{,}25 - (x - 5)^2 = (6{,}5 - x)(x - 3{,}5)$ (feet 3,5 and 6,5,
top 2,25 m) and the window's $x^2 - 9$ became $x^2 - 49$ (±7). The alternates first written here were checked and
refused: $4 - (x - 5)^2$ (its root 7 and top 4 stand together in the bank's $(x - 4)(x + 7)$) and $x^2 - 100$ (the
bank's « 100 celui de 10 »). $4 - x^2$ is kept: the sibling meets $x^2 = 4$ only as a length
(one root, 2 m); $1 - x^2$ was refused (the sibling's first height, 1 → ±1, is its place 1). The class test, the
class board and the three other stories of the chapter are being rewritten today: `world/story.test.js` must read
them again with `storiesOf({ unitOf: 'equation-produit-nul' })`; a pair that collides at the build is replaced, and the
replacement written here.

## The voice

As in the chapter's kit2d lessons: `spoken` on `kit2d/spokenMath.js` (« $(x + 4)(2 - x)$ » is read « x plus 4, le
tout multiplié par 2 moins x »; « $x^2$ » « x au carré »); never a question's options; « Bonne réponse ! » and every
wrong reason voiced; every fixed sentence on Zéro's card is a line; `--count` first, later passes with `--missing`, the
characters and their cost reported. Real CC0 recordings, one `SOURCES.md`: a valve wheel's squeak, a floor button's
click, water rushing in a pipe, a jet rising and falling into a puddle, a lamp switched on, a light splash for the
umbrella. Music: the shared « Quiet Study Groove » (SOUND.md).

## The walk — `apps/web/e2e/water-jets.mjs`, 1366×768

On the model of the last committed kit2d walk; `WJ_FROM=<place>` starts at a place, `WJ_NOVOICE=1` skips the voice
waits, `E2E_RESUME=1` checks the resume tape. Real mouse gestures: valves and switches pressed, Zéro dragged along the
ruler with the probe, lamps dragged onto discs, pieces pulled out of the card, a square split, pieces dropped into the
mould. A wrong try first in each place (15 jets; the lamp on 4; the piece [5] refused; Hugo's ÷ x); the prediction run
then a new program dealt; each copy with one wrong hole (red, his value kept), then right; every window's bench driven
once (a ready case, the trap, one challenge); no formula wider than its card; `noCover` on every place; the map as a
teacher (no stop disabled, none done) and as a student; a place left by the map says nothing more; the check-up and the
last round with a wrong answer first; the end card.

## The files

- World: `apps/web/src/lessons/common/gameworld/waterJets/` (`WaterJets.jsx`, `engine.js`, `art.js` — the square, the
  carpet, the box, Zéro on foot in boots, the lamps, the water —, `field.js` — the carpet's count, the arches' programs,
  their feet and tops on the 50 px-per-metre lattice, the card's pieces and the development back —, `labs.js` — the
  three benches —, `waterJets.css`, `waterJets.test.js`, `places/common.js`, `places/tapis.js`, `places/arche.js`,
  `places/grandjet.js`), prefix `wj` (unused so far), on `kit2d/place.js › placeKit` and the gesture library's hand
  mechanics where they exist (press to toggle, drag along a ruler with a snap, pull a shared piece, split a piece, drop
  into a mould, type a number).
- Lesson: `world/story.js` becomes the kit2d STORY, `world/voice.js`, `deck.js`, `deck.test.js`, the pack on
  `water-jets`. `board/`, `practice.js`, `evidence.js`, `knowledge.js` and `revision.js` stay; their texts are reworded
  in `lesson.blueprint.mjs` where they name the screen, the remote or the film card (then `npm run lesson:build --
  equation-produit-nul`). `world/places.js`, `world/index.js` on `tunable-world` and their tests leave once nothing
  reads them.
- **Do not delete** `tunable/screen/` with it: `equation-x-carre-egal-a` (« the club's square screen ») still reads the
  kind `screen` today; list what reads it, and report it.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`; the lesson config's
  subtitle, emoji and module titles rewritten; the work is done on `dev`.

## The risks

1. **The arch must BE the graph.** Every arch drawn from its program at 50 px per metre both ways; its feet exactly on
   the discs. A test samples each program and compares the path with $h(x)$; another refuses a top above y = 60.
2. **The probe gives place 2's answer away if left too long.** It exists only in goal 1; from goal 2 on, no reading of
   $h$ under a lamp before the water runs.
3. **A prediction run shows the real feet.** That is the rule for a prediction (A8); a new program is ALWAYS dealt
   after it, and a lamp he set stays where he put it during the run.
4. **The carpet's logic must be readable:** water in the rows, electricity in the columns; the first screen shows only
   the valves, the switches and the counter (A5), the general tap appears only in VARIER.
5. **Piece gestures (place 3) are new for the gesture library:** « pull a shared piece out of two groups » lifts BOTH
   twins; a piece absent from one term glides back; the box accepts every right product (it develops HIS), never only
   the one in the text.
6. **The next lesson's word:** $x^2 = 9$ solved by « $x = 3$ ou $x = -3$ » directly is `equation-x-carre-egal-a`'s rule.
   Here $4 - x^2$ and $x^2 - 36 = 0$ are always factorised first; no window states « $x^2 = a$ ».
7. **Signs on the ruler:** a lamp left of the centre is a negative number; the ruler's numbers are written with their
   sign (−3, not 3 to the left) from the first screen.
