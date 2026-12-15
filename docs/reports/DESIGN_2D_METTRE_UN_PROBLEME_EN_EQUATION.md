# 2D design — `mettre-un-probleme-en-equation` on its own world « La recyclerie du quartier » (`reuse-workshop`)

**Status:** designed on 2026-12-11 by the main session; checked adversarially the same day (see « The check of
2026-12-11 » at the end). Not validated by the founder. Every number below was recomputed twice by two independent
scripts (`mettre-un-probleme-en-equation-nums.mjs`, 81 pairs compared with the bank, the class test and the class
board; `mettre-un-probleme-en-equation-check.mjs`, 97 checks by brute force and simulated pieces, « every line ok »);
`world/story.test.js` must recompute them again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** the last
kit2d lessons of the platform (`automataMuseum/` once built, `honeyHarvest/`, `muralWall/`). **Replaces:** the
lesson's road on `tunable-world` (« Du canal au marché »: the lock, the market's two-pan balance, the control
weighing). The learning is kept; the canal, the barge, the balance and the sacks are not reused.

## The brief — each skill and where it is taught

| Learning point                                                                         | Key (id kept)                            | Place                  |
| -------------------------------------------------------------------------------------- | ---------------------------------------- | ---------------------- |
| P1 — choose an unknown and translate a statement into an equation                       | `traduire` « la clé de l'inconnue »      | 1. La grande allée     |
| P2 — solve with the unknown in both members, brackets developed first                    | `resoudre` « la clé des deux côtés »     | 2. L'étagère en parpaings |
| P3 — check a solution in both members, answer the question asked, in context            | `verifier` « la clé de la réponse »      | 3. Le mur à vélos      |

The three keys, their order and their ids stay (`world/places.js › K` today: `traduire`, `resoudre`, `verifier`;
`lesson.pack.js › coach` keeps `P1 → traduire`, `P2 → resoudre`, `P3 → verifier`). Three places, one per key: the
brackets (P2, bank level 4) are not a fourth place — they are place 2's VARIER and its second goal would repeat the
same unknown with the same gesture (A4, A4bis). The modules of `lesson.config.js` keep their ids and numbers (00
échauffement, 01 traduire, 02 la-balance, 03 verifier-et-repondre, 04 la-fiche, 05 defi-brevet, 06 evaluation);
titles and descriptions are rewritten (01 « La grande allée », 02 « L'étagère en parpaings », 03 « Le mur à vélos »),
the slug `la-balance` stays (progress is stored by it). Words: « l'inconnue », « membre », « solution », « vérifier »;
never « faux ».

**Inventory of what is stated (A7):** « choisir une inconnue » and « traduire » (lived in place 1, stated in window
1) · « membre », « la même opération sur les deux membres », « développer d'abord » (lived in place 2, window 2) ·
« solution », « vérifier », « répondre à la question posée », « une solution qui n'a pas de sens » (lived in place 3,
window 3). Window 1 never says « membre » (place 2's word): it says « les deux côtés de l'égalité ».

**One word, one object.** « latte » is only place 2's wooden slat of 10 cm; « rangée » is only place 3's row of
hooks; « étagère » is only place 2's shelf; « caisse » is only place 1's 1 m crate. No word names two things.

## The story — its own, logical

The town lends an old warehouse to the quarter: it becomes « la recyclerie », where volunteers repair bikes,
furniture and toys and lend them again. Saturday is its fitting-out day, with Yanis, the coordinator. The furniture
arrives in kits; the delivery notes are lost or wet, so every length, every height and every count must be found from
what the people say.

- **Zéro** lives in the recyclerie on foot (he works there: he carries, lays, stacks). The ride between two places is
  the kit's (A20: Ligne Express's road and cargo bike, pure play); he arrives at the warehouse's big door, gets off,
  walks in.
- **People:** Yanis (the coordinator, who asks), Nora and Sami (two teenage volunteers who build), Enzo (the one whose
  mistakes are discussed), Lou (Sami's little sister, 3, on her balance bike — the opening only).
- **Words before the first window:** « rayonnage » (a shelving unit), « établi », « caisse », « comptoir »,
  « présentoir », « parpaing », « latte », « cale », « caniveau », « cordeau », « feuillard », « rangée », « patère »
  are shown on the object the first time they are said.
- No money, no brand, no ticket, no price: the recyclerie lends, it does not sell (the old lesson's tariffs and the
  bank's « salle de sport », « bowling », « patinoire » are not used).

**Used elsewhere, so not here:** every story of the list of 2026-12-11 (deliveries, food truck, rocket club, snow
week, orchard, panoramic tower, party road, posters, BD festival, cake frame, judo, talent show, science stand,
schoolbags, honey, nest boxes, mural, automata museum, pyramids, treetop park, swimming pool, school fair, shared
garden, film club, juice bar, canal lock and market, print workshop, hike, tower lifts), and the stories of the
chapter designed the same day: the SKATEPARK (`equation-x-carre-egal-a`, world `skate-park`, prefix `sp` — this page's
first draft had taken it too, and gave it up) and the water-jets square (`equation-produit-nul`). Their people (Inès,
Hugo, Malik, Tom, Mme Ferrand, Mme Rocher) are not used here. **The bank and the class test** speak of cards shared
out, a rectangular field, calculation programmes, a sports hall, a rink, a bowling, a climbing wall, a media library:
their stories are not used.

## The opening question

**Asked at the big door, by instinct:** Lou wants to repair bikes with her brother. Sami: « J'ai 16 ans, tu en as 3.
Un jour, j'aurai juste le double de ton âge. » « Dans combien d'années Sami aura-t-il le double de l'âge de Lou ? »
Answers (dealt anew): « Dans 10 ans », « Dans 5 ans » (16 ÷ 2 = 8, and 8 − 3: only Lou gets older), « Jamais :
l'écart reste de 13 ans ». Nothing is judged.

**Proved at the end** as a brevet copy: $x$ = the number of years; $16 + x = 2(3 + x)$; $16 + x = 6 + 2x$; $x = 10$;
check: 26 and 13, $26 = 2 \times 13$. The gap of 13 indeed never changes: it is WHY the double comes when Lou is 13.
It uses the three keys and the brackets.

## Rules shared by the three places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale (the warehouse's concrete a light
  grey-lilac, its brick walls a pale peach, the sky of the lesson palette through the high windows), the pieces he
  handles in brand blue with dark outlines; `x` and `n` in KaTeX on every piece that carries them.
- **Scene coordinates** below are in the scene's own box (0, 0 top left; 960 × 712). The band y 0–64 is the formula
  line, at the top, centred, in KaTeX: it writes what his hands did, one step per line (the last two shown), never
  ahead of them.
- **The world judges.** What he laid is measured end to end (place 1), the shelf's spirit level reads the two supports
  (place 2), the wall rack is filled two ways (place 3). What he set stays on screen.
- A card's formula fits the card: a chain is cut into one `$…$` per « = » (`$3x + 10 = x + 50$` `$3x = x + 40$`…);
  formulas are read through `kit2d/spokenMath.js` (« trois, le tout multiplié par x plus vingt »).
- A number is typed; an expression `ax + b` is typed in two small fields `$\square x + \square$` in the console (a
  sign key beside the second; an empty field counts as 0). A wrong answer keeps his value, says what is wrong with HIS
  answer, never the right one, never « faux ». A prediction is run, then a new case is dealt. Choices are shuffled at
  display.
- **No line of a copy prints the answer of another hole, nor a number from which it is read at once** (the same
  number asked twice is a hole twice). A test checks it for the four copies.
- A drop is accepted anywhere on the object he sees; a refused piece glides back. A beat's final answer stays at least
  2.5 s on screen when the voice is off.
- **One unknown per place:** the WRITING of the two members (place 1), the VALUE of the unknown (place 2), the ANSWER
  to the question asked, checked (place 3).

| Place | Unknown | Gesture (library names) | Object |
| --- | --- | --- | --- |
| 1. La grande allée | the writing (each member, then the equation) | tag an object with a letter; lay pieces end to end on a strip (snap in a row) | the rayonnages, the known pieces, the two walls' rows |
| 2. L'étagère en parpaings | the value of $x$ | drag a piece off a stack; slide a piece under a stack; open a bundle (cut a strap); cut into equal parts (split two stacks at once) | two supports, the shelf, its spirit level |
| 3. Le mur à vélos | the answer to the question, checked | drag a handle to set a count (add rows); fill slots two ways | the wall rack of bikes, its rows of hooks |

Against the chapter: `calculer-avec-des-fractions`, `equation-produit-nul`, `equation-x-carre-egal-a` are being
designed now by other sessions; none of these gestures may be theirs on the same unknown — the orchestrator compares
the four tables (`equation-x-carre-egal-a` has a saw and « cut »: its unknown is a side, not the value of a first-degree
equation's $x$, but the orchestrator decides).

## Place 1 — « La grande allée » (`allee`, key `traduire`)

**The unknown:** how to WRITE a length nobody knows, then the equality the people say.

**The scene:** the warehouse's long aisle seen from above, edge to edge: two floor bands along the two walls, « mur
nord » (y 200–260) and « mur sud » (y 330–390), each from x = 60 to x = 900, no graduation (the lengths are what the
people say, not what a tape reads). Scale 40 px a metre (840 px = 21 m, the longest line). Under each band, its
writing in KaTeX (y 270 and y 400). At the bottom, the delivery pallet « réserve » (y 520–690): one dispenser per
kind of piece, each drawn at scale, a new piece appearing when one is taken — the rayonnages (all identical, wrapped,
their length unknown; 200 px, the true 5 m — never said in this place), the établi 2 m (80 px), the caisse 1 m
(40 px), the table 3 m (120 px), each known piece with its length printed on it; the comptoir 12 m (480 px) lies alone
on a second row of the pallet in the beats that need it. The « $x$ » tag and the « $=$ » sign sit at the pallet's right
(x 840–940).

**The gesture « lay end to end »:** a piece dropped anywhere on a band snaps to the band's right end (the row is filled
from x = 60, no gap); a piece dragged from a row back to the pallet leaves and the row closes up; a row longer than 840
px is refused (glides back, « Le mur s'arrête là. »). The writing under a row is written as the pieces snap, in the
order laid ($x + x + x + 2$).

**VIVRE, goal 1 — « Nommer ce qu'on ne connaît pas ».** The first screen has one handle: the blue tag « $x$ ». Yanis:
« Le bon de livraison est mouillé : personne ne connaît la longueur d'un rayonnage. » He drops the tag: on a
rayonnage, every rayonnage wears « $x$ m » (they are identical). On the établi: « L'établi, on le connaît : 2 m. » —
the tag glides back.

**VIVRE, goal 2 — « Poser ce qu'on dit ».** Nora reads the plan: « Mur nord : trois rayonnages à la suite, puis un
établi de 2 m. » He lays the pieces on the north band; as they snap the line under it writes them: $x + x + x + 2$.
Then he types the reduced writing in $\square x + \square$: $3x + 2$.

- Two rayonnages laid, then « c'est fini » pressed: the row stays, « Nora a dit trois rayonnages : il en manque un sur
  ta ligne. »
- Typed 5 and 0 (or 5 and an empty field): « $3x$ et $2$ ne s'ajoutent pas : le rayonnage est inconnu, l'établi fait
  2 m. » (family `melange`)
- Then the south band: « Un rayonnage, puis le comptoir de 12 m. » → $x + 12$. The two rows lie one above the other:
  their right ends are exactly aligned (a light vertical line drops between them at x = 740). Nora: « Les deux murs
  sont garnis sur la même longueur. » He drags the sign « $=$ » onto the gap between the two writings: the formula line
  shows $3x + 2 = x + 12$. « C'est une équation : une égalité où $x$ est inconnu. »

**VIVRE, goal 3 — « Le même motif trois fois ».** The bands are cleared. « Pour le fond de l'allée : trois fois de
suite le même motif, un rayonnage suivi d'une caisse de 1 m. » He lays rayonnage, caisse, rayonnage, caisse,
rayonnage, caisse: $x + 1 + x + 1 + x + 1$, then picks the writing between $3(x + 1)$, $3x + 1$, $x + 3$, then types
the reduced $3x + 3$.

- Three rayonnages then one caisse: his row stays, « Nora veut une caisse après CHAQUE rayonnage : ta ligne s'écrit
  $3x + 1$. » (family `parentheses`)

**DIRE**

1. « Pourquoi met-on $x$ sur le rayonnage ? » Right: « Sa longueur est ce qu'on ne connaît pas. » Wrong: « C'est la
   plus grande pièce. » (« Le comptoir de 12 m est plus long, et il s'écrit 12. »), « On met $x$ sur toutes les
   pièces. » (« L'établi est connu : il s'écrit 2. »).
2. « Trois rayonnages et un établi de 2 m : pourquoi pas $5x$ ? » Right: « $3x$ et $2$ ne s'ajoutent pas : l'un est
   inconnu. » Wrong: « Parce que l'établi est plus court. » (« Même plus long, il s'écrirait sans $x$. »), « $5x$
   marche aussi. » (« Si le rayonnage faisait 3 m : $5x$ ferait 15 m, la ligne 9 + 2 = 11 m. »).

**PRÉVOIR.** « Mur est : quatre rayonnages, puis une caisse. Écris sa longueur avant de la poser. » By eye first:
« plus longue ou plus courte que la ligne du mur nord ? » Then he types $\square x + \square$; the world lays the
pieces as said on the cleared north band and writes the row; his writing stays beside it ($4x + 1$). Cases dealt after
it: « deux fois (un rayonnage et un établi) » → $2x + 4$ · « un rayonnage, puis deux fois (un rayonnage et une table de
3 m) » → $3x + 6$ · « deux rayonnages, puis une table » → $2x + 3$.

**VARIER**

- **Reverse** (from the writing to the line): the plan says only « $2(x + 3)$ ». He lays it: two motifs rayonnage +
  table. He may lay rayonnage, rayonnage, table, table on the other band: the two rows end together, and the world
  writes $2x + 6$ under both. « Le même nombre de mètres, deux écritures. »
- **The trap** (a second unknown that is not one): « Le présentoir mesure 3 m de plus qu'un rayonnage. » A new tag
  « $y$ » lies on the pallet. Dropped on the présentoir: « Le présentoir se dit avec le rayonnage : pas besoin d'une
  autre lettre. » He builds the présentoir's length from a rayonnage and a table: $x + 3$. One letter is enough when
  everything is said from it.
- **Enzo's mistake:** « Yanis veut trois fois de suite un rayonnage et un établi. Enzo écrit $3x + 2$. » « Qu'en
  dis-tu ? » Right: « Il manque les parenthèses : chaque motif a ses 2 m, $3(x + 2)$. » Wrong: « Il fallait écrire
  $x + 6$. » (« Les trois rayonnages comptent : $3x$. »), « C'est juste. » (« Enzo n'a compté qu'un établi ; Yanis en
  veut un après chaque rayonnage. »). Then the world lays Enzo's line on one band and Yanis's on the other: they do not
  end at the same place.

**ÉCRIRE — the copy.** « Dans la recyclerie, le mur nord est garni de quatre rayonnages identiques et d'une table de
3 m. Le mur sud est garni de deux rayonnages et d'un comptoir de 11 m. Les deux murs sont garnis sur la même longueur.
On note $x$ la longueur d'un rayonnage, en mètres. 1) Exprime la longueur garnie de chaque mur en fonction de $x$.
2) Écris l'équation qui traduit l'énoncé. »

- « Mur nord : [[4]]$x$ + [[3]] »
- « Mur sud : [[2]]$x$ + [[11]] »
- « L'énoncé se traduit par [[$4x + 3 = 2x + 11$|$4x + 3 + 2x + 11$|$6x = 14$]]. »

(Its solution, 4, is not asked here: solving is place 2's.)

## Place 2 — « L'étagère en parpaings » (`etagere`, key `resoudre`)

**The unknown:** the value of $x$ — the height of a parpaing.

**The scene:** the workshop's corner, full screen, seen from the front: a concrete slab whose top is at y = 660. Two
supports stand on it, left centred at x = 300, right at x = 660, each 120 px wide; a support is a stack of grey
parpaings (identical, « $x$ cm ») and wooden lattes of 10 cm (and cales of 5 cm when a case needs them). One vertical
scale, 4 px a centimetre (the tallest support, 120 cm, is 480 px: top at y = 180). The shelf — a long board, x 200–760
— rests on the two tops and pivots about its middle; a spirit level is fixed on its middle, its bubble big (a 160 px
vial) and centred when the shelf is level. A stock of lattes lies at the bottom left (x 40–180, y 600–650), a stock of
parpaings at the bottom right (x 780–920); a drop zone « reprise » is at the foot of each support (the stock beside
it). The shelf tilts by the true difference of heights: the world plays the physics, not a verdict.

**The gestures:** « drag a piece off a stack » — he grabs any piece of a support; the pieces above it slide down to
close the gap; a piece dropped back on a support goes on top. « Slide a piece under a stack » — a latte dragged from
the stock and dropped on a support is inserted at its foot; the support rises. « Cut into equal parts » — the
cordeau (a chalk line, its blue handle at x 40, y 140) is dragged down across BOTH supports; released over both, a
small field « en [[ ]] parts égales » opens on it; he types the number; each stack splits into that many equal piles
that slide aside, and the shelf comes down onto one pile of each. Released over one support only: it glides back,
« Le cordeau partage les deux supports à la fois. »

**VIVRE, goal 1 — « L'étagère reste droite ».** Sami built the left support with 3 parpaings and one latte; Nora the
right one with 1 parpaing and 5 lattes. The shelf is level. Yanis: « Il me faut la hauteur d'un parpaing pour en
commander d'autres. » The formula line: $3x + 10 = x + 50$. He drags pieces OFF the supports:

- A latte off the left: the shelf tilts, the bubble runs, Sami: « Elle penche ! » — it STAYS tilted until he takes a
  latte off the right too: level again, the formula line writes $3x = x + 40$.
- A parpaing off the left and a latte off the right (the wrong pair): the shelf tilts (50 cm against 60 cm at the true
  height): « À gauche tu as retiré un parpaing, à droite une latte : on ne sait pas si un parpaing fait 10 cm. »
  (family `un-cote`) He puts them back or completes the pair.
- A parpaing off both: $2x = 40$.
- Then the cordeau across both supports, typing the number of parts (2): one pile of each stays under the shelf:
  1 parpaing against 2 lattes, level. $x = 20$. « Un parpaing mesure 20 cm. » The cordeau used while parpaings still
  stand on both sides: the split is made, and Sami: « Il reste des parpaings des deux côtés : on ne lit pas encore un
  parpaing seul. »

**VIVRE, goal 2 — « Le caniveau ».** A new shelf by the yard's drain: the left support stands IN the caniveau, 10 cm
deep (the slab dips 40 px under it): its top is $4x - 10$; the right is 2 parpaings and 3 lattes: $4x - 10 = 2x + 30$.
He slides a latte under the left support (it fills the caniveau: $4x$): the shelf tilts; one under the right too:
level, $4x = 2x + 40$. Then the moves of goal 1: $x = 20$ — the same parpaings, which proves nothing new about them but
shows « ajouter » works like « retirer ».

**DIRE**

1. « Pourquoi l'étagère est-elle restée droite ? » Right: « On a retiré la même hauteur des deux supports. » Wrong:
   « On a retiré une pièce de chaque côté. » (« Un parpaing à gauche, une latte à droite : l'étagère a penché. »),
   « Les deux supports ont autant de pièces. » (« Au départ, 4 pièces à gauche, 6 à droite, et l'étagère était
   droite. »).
2. « Deux parpaings font 40 cm. Que fait-on ? » Right: « On partage les deux côtés en 2 parts égales. » Wrong: « On
   retire 2 des deux côtés. » (« Il resterait deux parpaings moins 2 cm, pas un parpaing seul. »), « On double les
   deux côtés. » (« Quatre parpaings feraient 80 cm : on s'éloigne d'un parpaing seul. »).

**PRÉVOIR.** New supports, other blocks (briques pleines): $5x + 15 = 2x + 60$. By eye first: « une brique : plus ou
moins haute que deux lattes ? » Then he types the height; HIS bricks are built on both supports at his height and the
shelf shows what they do (tilted or level), then the world plays the moves itself, line after line, and the right
height is the world's own result (15 cm); a new case is dealt. Cases: $4x + 5 = x + 80$ → 25 (heights 105) ·
$6x - 10 = 2x + 30$ → 10 (a caniveau) · $7x + 10 = 2x + 75$ → 13 (heights 101).

**VARIER**

- **Brackets first:** the parpaings arrive strapped, each bundle one parpaing and two lattes (a blue feuillard around
  each): left, 3 bundles; right, 1 parpaing and 10 lattes: $3(x + 20) = x + 100$. Dragging a latte off a bundle: « Le
  paquet est cerclé : coupe d'abord le feuillard. » He cuts the three straps (open a bundle: the cutter dragged across
  each feuillard): the pieces settle in place, the formula line writes $3x + 60 = x + 100$ (« développer »), then the
  moves: $2x = 40$, $x = 20$. Heights 120.
- **Reverse:** Sami's notebook shows two lines, $5x + 20 = 2x + 50$ then $3x + 20 = 50$. « Qu'a-t-il retiré ? » He
  does the move on the supports that turns the first state into the second: two parpaings off each. ($x = 10$ there,
  heights 70 then 50.)
- **The trap:** « 3 parpaings et 10 cm de lattes d'un côté, 3 parpaings et 30 cm de l'autre. » The shelf tilts from
  the start. He removes three parpaings from both: $10 = 30$ is written and the shelf still tilts. « Aucune hauteur de
  parpaing ne rend cette étagère droite : cette équation n'a pas de solution. » He says it (pick « aucune solution » /
  « $x = 0$ » / « $x = 20$ »): $x = 0$ is answered by « Avec $x = 0$ : 10 cm contre 30 cm. », $x = 20$ by « Avec
  $x = 20$ : 70 cm contre 90 cm. »
- **Enzo's mistake:** « $3x + 10 = x + 50$, donc $3x = x + 60$. » Right: « Il a retiré 10 à gauche mais ajouté 10 à
  droite. » Wrong: « Il devait écrire $3x = x + 50$. » (« Là, il n'aurait retiré qu'à gauche : l'étagère penche. »),
  « C'est juste. » (« Avec 20 cm : $3 \times 20 = 60$ à gauche, $20 + 60 = 80$ à droite. »). (family `un-cote`)

**ÉCRIRE — the copy.** « Une étagère repose sur deux supports. Le premier : 5 briques identiques sur 6 cm de cales. Le
second : 2 briques sur 54 cm de lattes. L'étagère est horizontale. On note $x$ la hauteur d'une brique, en cm.
1) Écris l'équation. 2) Résous-la. »

- « L'équation : [[$5x + 6 = 2x + 54$|$5x + 2x = 6 + 54$|$5x \times 6 = 2x \times 54$]] »
- « On retire $2x$ aux deux membres : $3x + 6$ = [[54]]. »
- « On retire 6 aux deux membres : $3x$ = [[48]]. »
- « On divise les deux membres par 3 : une brique mesure [[16]] cm. »

(Heights 86 cm. Line 2 prints no 48, line 3 no 16; « 54 » asked in line 2 is the trap of « 54 − 2 ».)

## Place 3 — « Le mur à vélos » (`velos`, key `verifier`)

**The unknown:** the answer to the question asked — and the proof that it is right.

**The scene:** the warehouse's back wall, full screen. Yanis has two ways of hanging the bikes, drawn as TWO wall racks
side by side that always have the same number of rows: « première façon » (x 80–420) and « deuxième façon »
(x 540–880). Each row is a rail of 8 hooks (a bike hung on a hook: 36 px wide), the rows 60 px apart from y = 140
down (8 rows at most, down to y = 620); the floor (y 640–700) under each rack holds the bikes that found no hook. One
handle « + rangée / − rangée » sits on the racks' top bar at x 480, y 100: dragged down a notch (60 px) adds a row to
BOTH racks, up removes one (1 to 8; the number is also typed in the console). A counter above each rack (y 70).

**VIVRE, goal 1 — « Tester un nombre de rangées ».** Yanis: « Si j'accroche 6 vélos par rangée, il en reste 5 par
terre. Si j'en accroche 8 par rangée, il reste 7 crochets vides. Combien la recyclerie a-t-elle de vélos ? » Sami has
written $6n + 5 = 8n - 7$, with $n$ the number of rangées. Nora says « 5 rangées », Sami found « 6 ».

- He sets the racks to 5 rows (Nora's value). Before any filling he types each member: « Première façon :
  $6 \times 5 + 5$ = [[35]] » · « Deuxième façon : $8 \times 5 - 7$ = [[33]] ». Then the world fills: 6 on each row
  and 5 on the floor — 35 bikes; 8 on each row with 7 hooks empty — 33. « Ce ne sont pas les mêmes vélos : 5 n'est
  pas la solution. »
- He sets 6 rows: 41 and 41, the two fillings hold the same heap. « Les deux membres valent 41 : 6 est la
  solution. »
- A wrong member typed keeps his number, with its own reason, never the total: typed 30 → « Tu as compté les vélos
  accrochés ; les 5 vélos par terre comptent aussi. » · typed 40 → « 40, ce sont tous les crochets ; 7 restent
  vides. » · any other → « Avec 5 rangées, compte les vélos accrochés, puis ceux par terre. »

**VIVRE, goal 2 — « Répondre à Yanis ».** Sami shouts « 6 ! ». Yanis: « 6 quoi ? » He types the answer with its unit
picked: [[41]] [[vélos|rangées]].

- Typed 6: « 6, c'est le nombre de rangées. Yanis demande des vélos. » (family `inconnue-rendue`)

**DIRE**

1. « Comment sait-on que 6 est la solution ? » Right: « Avec 6, les deux membres valent le même nombre. » Wrong:
   « On l'a trouvé en résolvant. » (« Une erreur de calcul arrive : seul le test des deux membres le prouve. »),
   « Le premier membre donne un nombre entier. » (« Avec 5 aussi, et le second donne 33. »).
2. « La solution est 6. Que répond-on à Yanis ? » Right: « La recyclerie a 41 vélos. » Wrong: « La recyclerie a 6
   vélos. » (« 6 compte les rangées. »), « Il faut 6 rangées. » (« Yanis demande combien de vélos. »).

**PRÉVOIR.** Helmets on the pegs of the entrance (the two racks become two boards of patères, the same handle sets
the number of patères): « 4 casques par patère : il en reste 3. 5 par patère : il en manque 2 pour finir. »
$4n + 3 = 5n - 2$. Enzo found 6 patères. By eye first: « juste ou pas ? » Then he types both members for 6 (27, 28);
the patères are filled both ways and do not hold the same helmets; then the world tests the true count (5 patères, 23
helmets) and a new case is dealt: $3n + 7 = 5n - 9$, candidate 8 (31 and 31: yes) · $6n + 2 = 7n - 5$, candidate 7
(44 and 44: yes) · $2n + 9 = 4n - 3$, candidate 5 (19 and 17: no; it is 6, 21 helmets).

**VARIER**

- **Reverse:** « L'autre mur, aux rangées de 10 crochets : 47 vélos, accrochés 9 par rangée, il en reste 2. Combien
  de rangées ? » He sets the rack to his number: $9n + 2 = 47$, 5 rows; the bikes fill it and exactly 2 stay down.
- **The trap** (a solution with no meaning): Nora noted: « 3 trottinettes par rangée, il en reste 5 ; 1 par rangée, il
  en reste 12. » $3n + 5 = n + 12$. He solves it in the console: $n = 3{,}5$. He tries the rack: the handle has no half
  notch; « 3,5 rangées, ça n'existe pas : Nora a mal noté. » He picks « La solution n'a pas de sens ici » (wrong:
  « La recyclerie a 3,5 rangées » — « Le mur ne se règle que rangée par rangée. »). (family `sens`)
- **Enzo's mistake:** « Enzo teste 7 rangées : $6 \times 7 + 5 = 47$. Il conclut : la recyclerie a 47 vélos. »
  Right: « Il n'a calculé qu'un membre : le second donne $8 \times 7 - 7 = 49$. » Wrong: « Il fallait calculer
  $6 \times 7$ seulement. » (« Les 5 vélos par terre comptent. »), « C'est juste. » (« Accrochés 8 par rangée, ce ne
  sont pas les mêmes vélos. »). (family `un-membre`)

**ÉCRIRE — the copy.** « La recyclerie range ses trottinettes. Avec 5 trottinettes par support, il en reste 2. Avec 6
par support, il en manque 3 pour remplir le dernier. On note $n$ le nombre de supports. 1) Vérifie que $n = 5$ est
solution de $5n + 2 = 6n - 3$. 2) Combien la recyclerie a-t-elle de trottinettes ? »

- « Premier membre : $5 \times 5 + 2$ = [[27]] »
- « Second membre : $6 \times 5 - 3$ = [[27]] »
- « Donc 5 [[est|n'est pas]] solution de l'équation. »
- « La recyclerie a [[27]] [[trottinettes|supports]]. »

## The windows — the three keys

Each window opens after its place (« J'ai compris ▶ »): the idea, the formula, the method, the trap, « Au brevet »,
and a **BENCH** on the right half (~770 × 620 px, the larger half): the place's own object, moved by hand, its formula
following live at the top. Never on the resume tape.

| Key | Formula | Trap | Bench (ready cases · challenges) |
| --- | --- | --- | --- |
| `traduire` | $x$ = la longueur d'un rayonnage ; $3x + 2 = x + 12$ | « le triple de la somme de $x$ et 2 » is $3(x + 2)$, not $3x + 2$ | the two bands and the pallet at 30 px a metre (21 m = 630 px): he lays pieces, the writing follows. Ready: « trois rayonnages puis un établi », « trois fois (rayonnage + caisse) », the TRAP « trois rayonnages puis une caisse ». Challenges: lay a line equal to $2(x + 3)$ in two orders; make the two rows of $3x + 2 = x + 12$ end together |
| `resoudre` | $3x + 10 = x + 50$ ; $3x = x + 40$ ; $2x = 40$ ; $x = 20$ | moving a term without doing it on both sides ($3x = x + 60$) | the two supports, the shelf and its level at 3 px a cm (120 cm = 360 px); every move written. Ready: $3x + 10 = x + 50$, $4x - 10 = 2x + 30$, $3(x + 20) = x + 100$, the TRAP $3x + 10 = 3x + 30$. Challenges: solve $5x + 15 = 2x + 60$ in three moves; on the supports swapped, $x + 50 = 3x + 10$, end with the parpaing alone on the RIGHT ($20 = x$) |
| `verifier` | $n = 6$ : $6 \times 6 + 5 = 41$ et $8 \times 6 - 7 = 41$ | answering $n$ when the question asks for the bikes; a solution with no meaning (3,5 rangées) | the two racks and their handle at 40 px a row, the two counters live. Ready: 5, 6, 7 rows; the TRAP $3n + 5 = n + 12$. Challenges: find the count that works for $3n + 7 = 5n - 9$; say what Yanis is told |

Wording: from today's `world/knowledge.js` (« Choisir l'inconnue », « La même opération des deux côtés », the
verification), shortened to a card. Window 1 says « les deux côtés de l'égalité », never « membre ».

**Mistake families** (one repair sentence each, and a repair gesture on his own numbers at the second of a family):
`melange` (adds $x$-terms and numbers: $3x + 2 \to 5x$) · `parentheses` (writes $3x + 2$ for $3(x + 2)$, or does not
develop) · `un-cote` (an operation on one side only, or a term moved without changing: $3x = x + 60$) · `division`
(subtracts instead of dividing: $2x = 40 \to x = 38$) · `un-membre` (checks one member only) · `inconnue-rendue`
(answers $n$ when the question asks something else) · `sens` (keeps a solution with no meaning).

## The check-up — knowledge only, easy first, no clock, never evidence

« $x + 7 = 15$ : que vaut $x$ ? » (8 ; wrong 22, 7) · « $4 \times 3 + 5$ vaut… » (17 ; wrong 32, 12) · « $2(x + 5)$ s'écrit
aussi… » ($2x + 10$ ; wrong $2x + 5$, $2x + 7$) · « $5x - 2x$ = » ($3x$ ; wrong $3$, $7x$) · « $-(x - 6)$ = » ($-x + 6$ ; wrong
$-x - 6$, $x + 6$). Topics: « Résoudre une équation du premier degré » and « Choisir une inconnue » (names: the 4e
lessons are not built), « Développer un produit » (`double-distributivite`, link), « L'opposé d'une expression »
(`oppose-d-une-expression`, link). Played as kit2d's parcel run (A20).

## The last round

1. **The parcel run — five questions:** « le double de $x$, augmenté de 7 » ($2x + 7$ ; wrong $2(x + 7)$, $9x$) · solve
   $5x + 3 = 2x + 21$ (6 ; wrong 18, 8) · solve $2(x + 6) = x + 20$ (8 ; wrong 14, 26) · « $x = 3$ est-il solution de
   $4x - 1 = 2x + 5$ ? » (Oui : 11 et 11 ; wrong « Non : 11 et 5 », « On ne peut pas savoir sans résoudre ») · « 6
   patères, 8 casques par patère et 3 de plus : combien de casques ? » (51 ; wrong 6, 48).
2. **The sort — four notebooks**, two trays « la réponse a un sens » / « la réponse n'a pas de sens »: $n = 7{,}5$
   élèves (no) · $x = 12{,}5$ cm, la hauteur d'une cale (yes) · $n = -4$ vélos réparés (no) · $n = 9$ rangées (yes).
3. **The opening problem as a brevet copy:** « Sami a 16 ans, sa sœur Lou 3 ans. On cherche dans combien d'années
   Sami aura le double de l'âge de Lou. On note $x$ ce nombre d'années. 1) Exprime chaque âge dans $x$ années.
   2) Écris et résous l'équation. 3) Vérifie et conclus. »

   - « Dans $x$ années, Sami aura $16 + x$ ans ; le double de l'âge de Lou s'écrit [[$2(3 + x)$|$2 \times 3 + x$|$3 + 2x$]]. »
   - « On développe : $16 + x$ = [[6]] + $2x$. »
   - « On résout : $x$ = [[10]]. »
   - « Vérification : Sami aura [[26]] ans et Lou [[13]] ans : c'est bien le double. »
   - « Sami aura le double de l'âge de Lou dans [[10]] ans. »

**End card:** his opening answer beside the proved one, « Dans 10 ans ».

## The numbers — all recomputed

Opening: $16 + x = 2(3 + x)$ → 10 ; 26 = 2 × 13 ; gap 13 ; « 5 ans » gives 21 and 8.
Place 1 (rayonnage 5 m, 40 px a metre, bands x 60–900): $3x + 2 = x + 12$ → 5, rows 17 m (both end at x = 740) ;
$3(x + 1)$ 18 m, wrong lay $3x + 1$ 16 m ; DIRE rayonnage of 3 m: 11 m against 15 m ; PRÉVOIR $4x + 1$ 21 m,
$2(x + 2)$ 14 m, $x + 2(x + 3) = 3x + 6$ 21 m, $2x + 3$ 13 m ; $2(x + 3) = 2x + 6$ 16 m ; présentoir $x + 3$ 8 m ; Enzo
$3(x + 2)$ 21 m against $3x + 2$ 17 m ; copy $4x + 3 = 2x + 11$ → 4 (19 m, not asked).
Place 2 (4 px a cm, lattes 10 cm, cales 5 cm, slab top y 660): $3x + 10 = x + 50$ → 20 (70 cm ; 4 and 6 pieces ; wrong
pair 50 / 60) ; $4x - 10 = 2x + 30$ → 20 (70) ; four parpaings 80 ; PRÉVOIR $5x + 15 = 2x + 60$ → 15 (90), $4x + 5 =
x + 80$ → 25 (105), $6x - 10 = 2x + 30$ → 10 (50), $7x + 10 = 2x + 75$ → 13 (101) ; bundles $3(x + 20) = x + 100$ → 20
(120 = 480 px, top y 180 ; $2x = 40$) ; reverse $5x + 20 = 2x + 50$ → 10 (70, then 50) ; trap $10 = 30$ ($x = 20$:
70 / 90) ; Enzo at 20: 60 / 80 ; bench swapped $x + 50 = 3x + 10$ → $40 = 2x$, $20 = x$ ; copy $5x + 6 = 2x + 54$ → 16
($3x = 48$ ; 86 cm).
Place 3 (8 hooks a row, 60 px a row): $6n + 5 = 8n - 7$ → 6, 41 ; candidate 5: 35 / 33 (his 30 = 6 × 5, 40 = 8 × 5) ;
Enzo 7: 47 / 49 ; PRÉVOIR $4n + 3 = 5n - 2$ → 5, 23 (candidate 6: 27 / 28), $3n + 7 = 5n - 9$ → 8, 31, $6n + 2 = 7n -
5$ → 7, 44, $2n + 9 = 4n - 3$ → 6, 21 (candidate 5: 19 / 17) ; reverse $9n + 2 = 47$ → 5 (rows of 10 hooks) ; trap
$3n + 5 = n + 12$ → 3,5 ; copy $5n + 2 = 6n - 3$ → 5, 27.
Check-up: 8 ; 17 (wrong 32 = $4 \times 8$) ; $2x + 10$ ; $3x$ ; $-x + 6$. Last round: $5x + 3 = 2x + 21$ → 6 (18 not
divided ; 8 = 24 ÷ 3) ; $2(x + 6) = x + 20$ → 8 (14 when 6 is not multiplied) ; 11 = 11 ; $8 \times 6 + 3 = 51$.

**Presses:** the longest typed answer is 3 digits (105, 120); an expression is two fields of ≤ 2 digits; the racks'
handle is at most 8 notches (and typed). No − / + bar.

**Collisions (D12).** The first script compared every pair of numbers ≥ 10 standing together above (81 pairs) with
the lesson's bank (50 sheets), its class test and its class board, as they were on 2026-12-11: none is taken (ten pairs
of a first draft collided — 12/24, 10/14, 12/60, 10/90, 12/42, 42/54, 14/42, 28/34, 15/19, 13/39 — and were replaced).
The check of 2026-12-11 changed no number (only words, a hole added, a hole turned from a choice into a number). The
three other lessons of the unit have no `story.js` yet (they are being designed now): `world/story.test.js` must read
them again at the build; a pair that collides then is replaced, and the replacement written here. **The class board**
quotes the world's first problem on purpose (`board/script.js › ISLAND`, today $3x + 2 = x + 8$ of the old market): it
is re-pointed to place 2's $3x + 10 = x + 50$, and `board.test.js` checks they are the world's.

## The voice

As in the chapter's lessons: `spoken` on `kit2d/spokenMath.js` (« trois, le tout multiplié par x plus vingt », « est
égal à »); never a question's options (the opening's three answers are not read); every fixed sentence on screen is a
line (A13), every wrong reason above included; sentences built on his own numbers (his typed member) stay text.
`--count` first, later passes with `--missing`. Recordings (CC0, one `SOURCES.md`): footsteps on concrete (Zéro), a
wooden unit set down on concrete, a concrete block set down, a strap cut, a chalk line snapped, a spirit-level bubble
settling (a soft glass tick), a bike hung on a metal hook.

## The walk — `apps/web/e2e/reuse-workshop.mjs`, 1366×768

On the model of `honey-harvest.mjs`: real mouse gestures (the tag, the pieces laid, the pieces dragged off the
supports, a latte slid under, the strap, the cordeau, the racks' handle); a wrong try first in each place (two
rayonnages laid, a parpaing and a latte off, 6 answered to Yanis) asserting HIS value stays and the right one is
absent; the prediction run then a new case dealt; each copy with one wrong hole, then right; no formula wider than its
card; the map as a teacher and as a student; a place left by the map says nothing more; the bench of each window
driven once; the last round and the end card. `RW_FROM=<place>` starts at a place, `RW_NOVOICE=1` skips the voice
waits; `E2E_RESUME=1` compares the resumed stage node by node.

## The files

- World: `apps/web/src/lessons/common/gameworld/reuseWorkshop/` (`ReuseWorkshop.jsx`, `engine.js`, `art.js`, `field.js`
  — the bands and their pieces, the supports and the shelf's tilt, the racks and their two fillings, and their
  arithmetic —, `labs.js` (the three benches), `reuseWorkshop.css`, `reuseWorkshop.test.js`, `places/common.js`,
  `places/allee.js`, `places/etagere.js`, `places/velos.js`), world id `reuse-workshop`, prefix `rw`, on
  `kit2d/place.js › placeKit` and the gesture library (`GESTURE_LIBRARY_DESIGN.md`: tag with a letter, lay end to end,
  drag off a stack, slide under a stack, open a bundle, cut into equal parts, set a count by a handle).
- Lesson: `world/story.js` becomes the kit2d STORY, `world/voice.js`, `deck.js`, `deck.test.js`, `world/story.test.js`
  (its oracle and `storiesOf({ unitOf })`), the pack on `reuse-workshop`. `practice.js`, `evidence.js`, `knowledge.js`,
  `revision.js`, `board/` stay, their texts corrected where they name the lock, the barge, the market or a price; the
  `lesson.blueprint.mjs` `flat` part follows (the config is generated). Today's road (`world/places.js`, `yard.js`,
  `waves.js` on `tunable-world`) leaves with its tests once nothing reads it. The lab keeps `equation-atelier`.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`.

## The risks

1. **Place 1 must not give the rayonnage away:** the bands have no graduation and its length is never written; only
   the two ENDS aligning show the equality. A test checks no « 5 m » is on screen in place 1. (The pieces are drawn at
   scale, so a student who measures the établi against a rayonnage could guess 5: accepted, it is the physics.)
2. **The shelf's tilt must be exact and readable:** the angle follows the true difference of heights (a few degrees at
   10 cm over the span): the bubble's run is amplified, the shelf's angle at least 3° for any difference, 0 exactly
   when equal. A test recomputes both supports after every move.
3. **The cordeau on both supports** is the division: it must split both at once, never one; a « 2 » typed for a
   support of 3 parpaings still splits (the world shows 1,5 parpaings), and the sentence says why it does not isolate a
   parpaing.
4. **Place 3, the half row:** the handle has whole notches only; the trap's 3,5 is typed in the solving field, never
   set on the racks.
5. **Two unknowns named $x$ and $n$:** place 3 uses $n$ on purpose (a count), and window 3 says « on choisit la lettre
   ». The bank writes $x$ everywhere: the check-up and the last round use $x$ except where a count is named.
6. **No two places share a gesture on the same unknown** with the three other lessons of the unit (designed in
   parallel today): the orchestrator compares the tables before any code.
7. **The parpaings drawn at true height** (20 cm = 80 px, a latte 40 px) let the eye compare a parpaing with two
   lattes: PRÉVOIR's « by eye » question uses it on purpose; the typed height is still judged by the world's moves.

## The check of 2026-12-11 — what changed, what is left

**Changed:** (1) the story: the skatepark, its world id `skate-park`, folder `skatePark/`, prefix `sk` and people Inès
/ Malik were already those of `equation-x-carre-egal-a` (same chapter) — the lesson now lives in « La recyclerie du
quartier » (`reuse-workshop`, `rw`), people Yanis / Nora / Sami / Enzo / Lou; the gestures, beats and numbers are
kept. (2) Place 3's « planches » (skateboards) collided with place 2's « planches » (boards): one word, one object
now (latte / rangée / vélos). (3) Scene coordinates for the three places (bands, pallet, supports, stocks, cordeau,
racks, handle) and the three benches' scales, so nothing is left to invent. (4) The cut is a cordeau that splits each
stack into equal piles, a physical gesture. (5) Window 2's challenge « one block on the RIGHT » was impossible on
$3x + 10 = x + 50$ (one block on the right): it is played on the supports swapped. (6) Place 2's copy now asks 1) the
equation (a hole). (7) Copies: place 3's « Les deux membres sont égaux » printed the verdict of holes 1–2; the last
round printed Lina's 13 (giving $x = 10$) and offered « dans 10 ans » as a choice — both now typed holes. (8) Place 3's
wrong-member reason gave both parts of the total: now a reason per typed number. (9) The PRÉVOIR helmets are on
patères (« crochet » is a rack's hook); the 9-a-row reverse uses a wall with 10 hooks a row; place 3's trap has a
statement. (10) The sort's « $t = -4$ minutes » (which can have a meaning) is « $n = -4$ vélos réparés ».

**Left to decide (founder / orchestrator):** the recyclerie as the story (not proposed to him); whether the cordeau
split overlaps `equation-x-carre-egal-a`'s saw (another unknown); the trap of place 3 is solved in the console, not by
a gesture on the rack (risk 4); the collisions with the three sibling lessons' numbers once their `story.js` exist.
