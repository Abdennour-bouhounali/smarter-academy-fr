# 2D design — `fraction-irreductible` on its own world « La fresque du préau » (`mural-wall`)

**Status:** designed on 2026-12-11 by the main session. Not validated by the founder. Every number below was
recomputed by a script the same day; `world/story.test.js` must recompute them again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** the two
lessons of this chapter already on kit2d — `decomposer-en-facteurs-premiers` (`gameworld/honeyHarvest/`, commit
`57580fec`: the bridge of a 3D-family lesson to the flat shell) and `trouver-le-pgcd` (`gameworld/nestBoxes/`).

## The brief — each skill and where it is taught

| Learning point                                                   | Key (id kept)                                        | Place               |
| ---------------------------------------------------------------- | ---------------------------------------------------- | ------------------- |
| P2 — decompose top and bottom, simplify the common prime factors | `K.strike` « Simplifier avec les facteurs premiers » | 1. Le pochoir       |
| P1 — irreducible: no common prime factor, PGCD 1                 | `K.stays` « La fraction irréductible »               | 2. Le mur qui tient |
| P4 — one step: divide top and bottom by their PGCD               | `K.pgcd` « Diviser par le PGCD »                     | 3. Le grand pochoir |
| P3 — the result of a calculation in irreducible form             | `K.result` « Le résultat d'un calcul »               | 4. Les deux équipes |

The four keys, their order and their ids stay (`world/journey.js › KEYS`). Four keys, so four places. The modules of
`lesson.config.js` keep their numbers; their titles and descriptions are rewritten for the new story.

## The story — its own, logical

The collège paints a mural (« fresque ») on the long wall of its covered playground. The wall is a frieze of equal
tiles (« carreaux »); some are painted. The share painted is « carreaux peints sur carreaux du mur ». A **stencil**
(« pochoir ») of p tiles regroups the tiles p by p: the wall is redrawn with bigger tiles — the painted part does not
move, only the two numbers get smaller.

- **Zéro** walks along the wall (outdoors under the roof, on foot). The ride between two places is the kit's.
- **People:** Mme Roche (the art teacher), Yanis and Clara (pupils), Tim (the teammate whose mistakes are discussed).
  Check that none is used in the chapter's other stories before writing.
- **Words before the first window:** « carreau », « peint », « pochoir », « regrouper », « part peinte ». « Fraction
  irréductible » is born in window 2; « simplifier » is used from place 1 (a 4e word).
- No money, no brand.

**Used elsewhere, so not here:** deliveries, food truck, rocket, snow, orchard, tower, party, posters, BD, cake frame,
judo, talent show, science stand, schoolbags, honey harvest, nest boxes. **The bank** speaks of a media library, a
canteen, a festival's tickets, a train line, a brevet blanc, a reading club, a cycle track: none is used.

## The opening question

**Asked at the start, by instinct:** « La 3eA a peint 132 carreaux de son mur de 198. La 3eB a peint 154 carreaux de
son mur de 231. Quelle classe a peint la plus grande part de son mur ? » Answers: « La 3eA », « La 3eB », « La même
part ».

**Proved at the end** as a brevet copy: 132/198 = 2/3 (PGCD 66) and 154/231 = 2/3 (PGCD 77): the same share.

## Rules shared by the four places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale, shapes brand blue.
- The formula line is at the top, centred, in KaTeX: the fraction, its two decompositions, the factors struck.
- **The frieze is to scale and never changes length**: regrouping redraws the joints only. That is the proof that the
  share is the same. A wall of more than 60 tiles is drawn in rows (a grid), regrouped the same way.
- **A card's formula fits the card**: a chain of equal fractions is cut into one `$…$` per « = ».
- **Formulas are read as a teacher says them** (`kit2d/spokenMath.js`): « douze dix-huitièmes » is NOT attempted; a
  fraction is read « 12 sur 18 », « = » is « est égal à ».
- A number is typed; a fraction is typed in two boxes, top and bottom. A wrong answer keeps his value, says what is
  wrong with HIS answer, never the right one, never « faux ». A prediction is run, then a new case is dealt. Choices
  are shuffled at display.
- One unknown per place: the FACTOR to strike (place 1), a VERDICT — can it still be regrouped (place 2), the SIZE of
  the one stencil (place 3), the RESULT of a calculation (place 4).

## Place 1 — « Le pochoir » (`pochoir`, key `K.strike`)

**The unknown:** a prime factor that is in the top AND in the bottom.

**The scene:** the wall as one frieze. Left: the rack of stencils 2, 3, 5, 7, 11, 13 (the separators of the chapter's
first lesson, as stencils). Under the frieze: the fraction, big.

**VIVRE, goal 1 — « Regrouper ».** 18 tiles, 12 painted. « Pose un pochoir sur le mur : il regroupe les carreaux. » He
carries a stencil onto the frieze (a click does the same).

- It works (2: 6 painted of 9; then 3: 2 of 3): the joints are redrawn, the line grows: $\dfrac{12}{18}$
  $= \dfrac{6}{9}$ $= \dfrac{2}{3}$.
- It does not (5 on 12 of 18; or 2 on 6 of 9): the tiles that do not fit a group blink, « Les 9 carreaux ne se
  regroupent pas par 2. », the wall comes back.
- It ends when no stencil of the rack works: 2 of 3.

**VIVRE, goal 2 — « Barrer ».** 120 tiles (a grid of 10 rows of 12), 72 painted. The line shows the two
decompositions as prime cards: $72 = 2 \times 2 \times 2 \times 3 \times 3$ over
$120 = 2 \times 2 \times 2 \times 3 \times 5$. « Barre un facteur du haut et le même facteur du bas. » He taps a card
above, then the same below: both are struck, and the wall regroups by that factor. Four strikes: 2, 2, 2, 3. What is
left: $\dfrac{3}{5}$. A pair of different primes is refused: « Un 3 en haut et un 5 en bas : ce n'est pas le même
facteur. »

**DIRE**

1. « Quand on regroupe les carreaux par 2, la part peinte… » Right: « ne change pas : seuls les carreaux
   grandissent. » Wrong: « est divisée par 2. » (« La peinture n'a pas bougé sur le mur. »), « double. » (« La
   peinture n'a pas bougé sur le mur. »).
2. « Quel facteur peut-on barrer ? » Right: « Un facteur premier présent en haut et en bas. » Wrong: « N'importe quel
   facteur du bas. » (« 5 divise 120 mais pas 72 : les carreaux peints ne se regroupent pas par 5. »), « Le même
   nombre retiré en haut et en bas. » (« 72 − 2 sur 120 − 2 : la part peinte changerait. »).

**PRÉVOIR.** « $\dfrac{40}{56}$ : que reste-t-il quand tout est barré ? » He types a fraction; the cards are struck one
by one, then the wall shows 5 of 7. Cases dealt after it: $\dfrac{27}{63}$ → $\dfrac{3}{7}$, $\dfrac{50}{75}$ →
$\dfrac{2}{3}$, $\dfrac{32}{80}$ → $\dfrac{2}{5}$.

**VARIER**

- The cards alone, no wall: $\dfrac{132}{220}$, $132 = 2^2 \times 3 \times 11$, $220 = 2^2 \times 5 \times 11$ →
  $\dfrac{3}{5}$.
- Tim writes « $\dfrac{13}{39} = \dfrac{1}{9}$ : je barre les 3. » « Qu'a fait Tim ? » Right: « Il a barré un
  chiffre, pas un facteur. » Wrong: « Il a barré le bon facteur. » (« 13 n'a pas de facteur 3 : 13 est premier. »),
  « Rien : 13 sur 39 vaut bien 1 sur 9. » (« Le mur de 39 carreaux regroupés par 13 n'en a plus que 3, pas 9. »).
- Tim again: « $\dfrac{12}{18} = \dfrac{10}{16}$ : j'enlève 2 en haut et en bas. » The two walls are drawn one under
  the other: the painted parts do not end at the same place. He drags the marker to where 10 of 16 ends.

**ÉCRIRE — the copy.** « La fresque du gymnase compte 336 carreaux ; 280 sont peints. 1) Décompose 280 et 336 en
produits de facteurs premiers. 2) Quelle fraction du mur est peinte ? Donne-la sous forme simplifiée au maximum. »

- « 280 = 2 × 2 × 2 × 5 × [[7]] et 336 = 2 × 2 × 2 × 2 × 3 × [[7]] »
- « On barre 2 × 2 × 2 × [[7]] en haut et en bas. »
- « 280/336 = [[5]]/[[6]] » (the factors 2 and 3 left below make 6; 168, the first choice, belongs to the class board of `decomposer-en-facteurs-premiers`)

## Place 2 — « Le mur qui tient » (`tient`, key `K.stays`)

**The unknown:** can this wall still be regrouped — yes or no, and why.

**The scene:** four small walls on easels, each with its fraction; the rack of stencils; two rails « se regroupe
encore » and « ne se regroupe plus ».

**VIVRE, goal 1 — « Essaie tous les pochoirs ».** The wall $\dfrac{9}{16}$. He tries the stencils: 2 regroups the 16
tiles but not the 9 painted; 3 regroups the 9 but not the 16. Under the wall two lists fill: « regroupe le haut »,
« regroupe le bas ». No stencil is in both. « Aucun pochoir ne marche des deux côtés : ce mur ne se regroupe plus. »

**VIVRE, goal 2 — « Trier ».** He carries each wall to a rail: $\dfrac{15}{28}$ (holds), $\dfrac{21}{35}$ (by 7),
$\dfrac{25}{36}$ (holds), $\dfrac{22}{33}$ (by 11), $\dfrac{51}{68}$ (by 17 — the rack shows 17 for this goal). The
world tests HIS verdict: on the rail « ne se regroupe plus », a wall that a stencil regroups is regrouped in front of
him and sent back; on the other rail, a wall that resists every stencil is sent back with « Aucun pochoir ne marche
des deux côtés. »

**DIRE**

1. « Un mur ne se regroupe plus quand… » Right: « le haut et le bas n'ont aucun facteur premier commun. » Wrong: « le
   haut est un nombre premier. » (« 7 sur 14 : 7 est premier, et le mur se regroupe par 7. »), « les deux nombres
   sont impairs. » (« 15 sur 25 : deux impairs, et le mur se regroupe par 5. »).
2. « 15 et 28 ne sont pas premiers. Pourquoi $\dfrac{15}{28}$ tient-il ? » Right: « 15 = 3 × 5 et 28 = 2 × 2 × 7 :
   aucun facteur commun. » Wrong: « Parce que 28 est pair et 15 impair. » (« 6 sur 15 : un pair, un impair, et le mur
   se regroupe par 3. »), « Parce que 15 est plus petit que 28. » (« 14 sur 28 se regroupe. »).

**PRÉVOIR.** « $\dfrac{33}{56}$ : se regroupe-t-il encore ? » Two choices; every stencil is then played on it: none
works on both. Cases dealt after it: $\dfrac{26}{91}$ (by 13), $\dfrac{49}{64}$ (holds), $\dfrac{22}{55}$ (by 11).

**VARIER**

- Two whole numbers that follow each other: $\dfrac{14}{15}$ holds. « 14 = 2 × 7, 15 = 3 × 5. »
- Big numbers do not mean « simplifiable »: Tim says « $\dfrac{27}{64}$ se simplifie sûrement : les nombres sont
  grands. » Right: « 27 = 3 × 3 × 3 et 64 n'a que des facteurs 2 : aucun facteur commun. » Wrong: « Il a raison : on
  divise par 3. » (« 64 = 3 × 21 + 1 : 3 ne divise pas 64. »), « Il a raison : on divise par 2. » (« 27 est
  impair. »).
- The word: « Une fraction qui ne se simplifie plus est **irréductible**. Son haut et son bas ont pour PGCD 1. »

**ÉCRIRE — the copy.** « On donne trois fractions : 21/40, 33/77 et 16/45. 1) Décompose leurs numérateurs et leurs
dénominateurs. 2) Laquelle n'est pas irréductible ? Simplifie-la. »

- « 21 = 3 × [[7]] et 40 = 2 × 2 × 2 × [[5]] : aucun facteur commun. »
- « 33 = 3 × 11 et 77 = [[7]] × 11 : le facteur commun est [[11]]. »
- « 33/77 = [[3]]/[[7]] ; les deux autres sont [[irréductibles|simplifiables]]. »

## Place 3 — « Le grand pochoir » (`grand`, key `K.pgcd`)

**The unknown:** the size of the ONE stencil that finishes the job.

**The scene:** the wall and an adjustable stencil whose size he types. Right: the sheet of Euclid's divisions (the
lesson before), folded until goal 2.

**VIVRE, goal 1 — « En une seule fois ».** 64 tiles, 40 painted. « Règle le pochoir pour finir en une seule pose. » He
types a size and poses it.

- 2 or 4: it works, but the wall can still be regrouped: « 10 sur 16 : un pochoir de 2 marche encore. » The wall
  comes back whole: the goal is ONE pose.
- 5: « Les 64 carreaux ne se regroupent pas par 5. »
- 8: 5 of 8, and no stencil works any more. The line: $\dfrac{40}{64} = \dfrac{40 \div 8}{64 \div 8}$
  $= \dfrac{5}{8}$. « 8 est le PGCD de 40 et 64. »

**VIVRE, goal 2 — « Quand on ne voit rien ».** $\dfrac{221}{323}$: no stencil of the rack works (2, 3, 5, 7, 11 and
13 fail on 323). Mme Roche unfolds the sheet; he fills Euclid's lines: $323 = 1 \times 221 + 102$,
$221 = 2 \times 102 + 17$, $102 = 6 \times 17 + 0$. The stencil takes the size 17: $\dfrac{221}{323}$
$= \dfrac{13}{19}$.

**DIRE**

1. « Diviser le haut et le bas par leur PGCD donne… » Right: « la fraction irréductible, en une étape. » Wrong: « une
   fraction qu'il faut encore simplifier. » (« Après le PGCD, il ne reste aucun diviseur commun autre que 1. »), « une
   autre part du mur. » (« Regrouper ne déplace pas la peinture. »).
2. « Avec un pochoir de 4 sur $\dfrac{40}{64}$, on obtient $\dfrac{10}{16}$. Pourquoi n'est-ce pas fini ? » Right:
   « 4 est un diviseur commun, mais pas le plus grand. » Wrong: « 4 ne divise pas 64. » (« 64 = 4 × 16. »), « Il
   fallait un pochoir de 2. » (« 2 marche aussi, et laisse 20 sur 32 : encore moins fini. »).

**PRÉVOIR.** « $\dfrac{56}{88}$ : quelle taille de pochoir finit en une pose ? » He types; HIS stencil is posed, then
the answer is read (8, so $\dfrac{7}{11}$). Cases dealt after it: $\dfrac{45}{81}$ → 9, $\dfrac{60}{96}$ → 12,
$\dfrac{75}{125}$ → 25.

**VARIER**

- $\dfrac{187}{253}$ by Euclid: $253 = 1 \times 187 + 66$, $187 = 2 \times 66 + 55$, $66 = 1 \times 55 + 11$,
  $55 = 5 \times 11 + 0$: PGCD 11, $\dfrac{17}{23}$.
- $\dfrac{64}{81}$: the PGCD is 1. « Le seul pochoir est celui de 1 carreau : la fraction est déjà irréductible. »
- Tim writes « $\dfrac{60}{96} = \dfrac{30}{48}$, terminé. » « Qu'a fait Tim ? » Right: « Il a divisé par 2, pas par
  le PGCD : 30 et 48 se divisent encore. » Wrong: « Il s'est trompé de division. » (« 60 ÷ 2 = 30 et 96 ÷ 2 = 48 :
  le calcul est bon. »), « Rien : c'est irréductible. » (« 30 et 48 sont pairs. »).

**ÉCRIRE — the copy.** « La fresque de la cour compte 570 carreaux, dont 342 sont peints. 1) Calcule PGCD(570 ; 342)
avec l'algorithme d'Euclide. 2) Donne la fraction peinte sous forme irréductible. »

- « 570 = 1 × 342 + [[228]] ; 342 = 1 × 228 + [[114]] »
- « 228 = 2 × 114 + 0 : le PGCD est [[114]]. »
- « 342/570 = [[3]]/[[5]] »

## Place 4 — « Les deux équipes » (`equipes`, key `K.result`)

**The unknown:** the result of a calculation, in its simplest writing.

**The scene:** one bare wall. Two teams, two colours (brand blue and a pale orange). The wall's number of tiles is
his to choose.

**VIVRE, goal 1 — « Une somme ».** Yanis's team paints $\dfrac{1}{4}$ of the wall, Clara's $\dfrac{5}{12}$. « Choisis
le nombre de carreaux du mur : chaque équipe doit peindre des carreaux entiers. » He types a number.

- 4: « Un quart, c'est 1 carreau. Mais cinq douzièmes de 4 carreaux ne tombent pas juste. »
- 12 (or 24, 36): both teams paint, 3 and 5 tiles of 12: $\dfrac{1}{4} + \dfrac{5}{12}$
  $= \dfrac{3}{12} + \dfrac{5}{12}$ $= \dfrac{8}{12}$.
- Then: « Écris la part peinte le plus simplement possible. » He regroups (stencil of 4, or 2 twice): $\dfrac{2}{3}$.

**VIVRE, goal 2 — « Un produit ».** « Les $\dfrac{2}{3}$ du mur du fond sont préparés. L'équipe en peint les
$\dfrac{3}{8}$. » The wall of 24 tiles: 16 are prepared (pale), he paints 3 of every 8 of those: 6 tiles.
$\dfrac{3}{8} \times \dfrac{2}{3} = \dfrac{6}{24}$ $= \dfrac{1}{4}$. Then the shorter way: the cards
$\dfrac{3 \times 2}{2 \times 2 \times 2 \times 3}$ — he strikes 3 and 2 BEFORE multiplying: $\dfrac{1}{4}$ at once.

**DIRE**

1. « Un résultat en fraction se donne… » Right: « sous forme irréductible. » Wrong: « avec le plus grand
   dénominateur possible. » (« 8 sur 12 et 2 sur 3 disent la même part : la plus simple se lit mieux. »), « toujours
   sur 100. » (« 2 sur 3 ne s'écrit pas avec un nombre entier sur 100. »).
2. « Dans un produit, quand simplifie-t-on ? » Right: « Avant de multiplier : les nombres restent petits. » Wrong:
   « Jamais : un produit est déjà simple. » (« 6 sur 24 se regroupe encore. »), « Seulement si les dénominateurs sont
   égaux. » (« C'est la règle d'une somme, pas d'un produit. »).

**PRÉVOIR.** « $\dfrac{1}{6} + \dfrac{1}{3}$ : quelle part du mur, écrite le plus simplement ? » He types a fraction;
the two teams paint a wall of 6 tiles: 3 of 6, $\dfrac{1}{2}$. Cases dealt after it: $\dfrac{1}{12} + \dfrac{1}{4}$
→ $\dfrac{1}{3}$ · $\dfrac{3}{20} + \dfrac{1}{4}$ → $\dfrac{2}{5}$ · $\dfrac{5}{14} \times \dfrac{7}{10}$ →
$\dfrac{1}{4}$.

**VARIER**

- A difference: « $\dfrac{5}{6}$ du mur est peint ; la pluie en abîme $\dfrac{1}{2}$ du mur. Quelle part peinte
  reste ? » $\dfrac{5}{6} - \dfrac{1}{2} = \dfrac{2}{6}$ $= \dfrac{1}{3}$.
- A product of bigger numbers, cards only: $\dfrac{9}{14} \times \dfrac{7}{12} = \dfrac{3}{8}$.
- Tim writes « $\dfrac{1}{4} + \dfrac{5}{12} = \dfrac{6}{16}$ ». His wall of 16 tiles with 6 painted is drawn under
  the real one: it ends before. Right: « Il a ajouté les hauts et les bas. » Wrong: « Il a oublié de simplifier. »
  (« 6 sur 16 simplifié donne 3 sur 8 : toujours pas la part peinte. »), « Rien. » (« Les deux murs ne s'arrêtent pas
  au même endroit. »).

**ÉCRIRE — the copy.** « Calcule $B = \dfrac{3}{4} - \dfrac{5}{6} \times \dfrac{3}{10}$ et donne le résultat sous
forme irréductible. »

- « 5/6 × 3/10 = 15/60 = [[1]]/[[4]] » (the product first)
- « B = 3/4 − 1/4 = [[2]]/4 »
- « B = [[1]]/[[2]] »

## The windows — the four keys

| Key        | Formula                                                                            | Trap                                                    |
| ---------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `K.strike` | $\dfrac{72}{120} = \dfrac{2^3 \times 3^2}{2^3 \times 3 \times 5}$ $= \dfrac{3}{5}$ | striking a digit, or taking the same number away        |
| `K.stays`  | $\dfrac{15}{28}$: $3 \times 5$ and $2^2 \times 7$                                  | « irreducible » does not ask for prime numbers          |
| `K.pgcd`   | $\dfrac{40}{64} = \dfrac{40 \div 8}{64 \div 8}$ $= \dfrac{5}{8}$                   | a common divisor that is not the greatest: not finished |
| `K.result` | $\dfrac{1}{4} + \dfrac{5}{12} = \dfrac{8}{12}$ $= \dfrac{2}{3}$                    | adding tops and bottoms; leaving $\dfrac{8}{12}$        |

Wording: take today's tablets (`world/story.js › TABLETS`) and `world/knowledge.js`, shortened to a card.

**Mistake families** (one repair sentence each): `chiffre` (strikes a digit), `soustrait` (takes the same number
away), `un-seul-cote` (a factor of one side only), `pas-fini` (stops while a common factor is left), `premier-seul`
(thinks irreducible means prime numbers), `haut-plus-bas` (adds tops and bottoms), `non-simplifie` (leaves the result
as it comes).

## The check-up — knowledge only, easy first, no clock, never evidence

« $\dfrac{3}{4}$ et $\dfrac{6}{8}$ sont-elles égales ? » (oui) · « Par quel nombre a-t-on divisé pour passer de
$\dfrac{10}{15}$ à $\dfrac{2}{3}$ ? » (5 ; wrong 2, 3) · « $\dfrac{2}{7} + \dfrac{3}{7}$ » ($\dfrac{5}{7}$ ; wrong
$\dfrac{5}{14}$, $\dfrac{6}{7}$) · « La décomposition de 60 » ($2^2 \times 3 \times 5$ ; wrong $6 \times 10$,
$2 \times 3 \times 5$) · « PGCD(8 ; 12) » (4 ; wrong 2, 24). Topics: « Fractions égales », « Décomposer en facteurs
premiers » and « Trouver le PGCD » (both link to this chapter's lessons).

## The last round

1. **The parcel run — five questions:** $\dfrac{10}{15}$ simplified ($\dfrac{2}{3}$ ; wrong $\dfrac{5}{3}$,
   $\dfrac{1}{5}$) · is $\dfrac{9}{20}$ irreducible (oui ; wrong: non, by 3 — non, by 2) · $\dfrac{18}{24}$ in one
   step, divide by (6 ; wrong 2, 3) · $\dfrac{1}{2} + \dfrac{1}{6}$ ($\dfrac{2}{3}$ ; wrong $\dfrac{2}{8}$,
   $\dfrac{4}{6}$) · $\dfrac{2^2 \times 5}{2 \times 5 \times 7}$ ($\dfrac{2}{7}$ ; wrong $\dfrac{4}{7}$,
   $\dfrac{2}{35}$).
2. **The sort — four notebooks**, three trays (« irréductible », « encore simplifiable », « ce n'est pas la même
   part ») : $\dfrac{18}{30} = \dfrac{3}{5}$ (irréductible) · $\dfrac{24}{40} = \dfrac{6}{10}$ (encore simplifiable) ·
   $\dfrac{12}{20} = \dfrac{2}{5}$ (pas la même part : 12 sur 20 vaut 3 sur 5) · $\dfrac{35}{49} = \dfrac{5}{7}$
   (irréductible).
3. **The opening problem as a brevet copy:** « La 3eA a peint 132 carreaux sur 198, la 3eB 154 sur 231. 1) Rends
   chaque fraction irréductible. 2) Quelle classe a peint la plus grande part de son mur ? »

   - « PGCD(198 ; 132) = [[66]] : 132/198 = [[2]]/[[3]] »
   - « PGCD(231 ; 154) = [[77]] : 154/231 = [[2]]/[[3]] »
   - « Les deux classes ont peint [[la même part|des parts différentes]]. »

**End card:** his opening answer beside the proved one, « La même part : 2 sur 3 ».

## The numbers — all recomputed

Simplified: 12/18 = 2/3 · 72/120 = 3/5 (PGCD 24) · 40/56 = 5/7 · 27/63 = 3/7 · 50/75 = 2/3 · 32/80 = 2/5 ·
132/220 = 3/5 · 13/39 = 1/3 · 280/336 = 5/6 (PGCD 56; 280 = 2³·5·7, 336 = 2⁴·3·7) · 21/35 = 3/5 · 22/33 = 2/3 ·
51/68 = 3/4 (17) · 26/91 = 2/7 (13) · 22/55 = 2/5 · 33/77 = 3/7 · 40/64 = 5/8 (8) · 221/323 = 13/19 (17;
221 = 13·17, 323 = 17·19) · 56/88 = 7/11 (8) · 45/81 = 5/9 (9) · 60/96 = 5/8 (12) · 75/125 = 3/5 (25) ·
187/253 = 17/23 (11) · 342/570 = 3/5 (114; 342 = 2·3²·19, 570 = 2·3·5·19) · 132/198 = 2/3 (66) · 154/231 = 2/3 (77) ·
10/15 = 2/3 · 18/24 = 3/4 · 18/30 = 3/5 · 24/40 = 3/5 · 12/20 = 3/5 · 35/49 = 5/7 · 7/14 = 1/2 · 15/25 = 3/5 ·
6/15 = 2/5 · 14/28 = 1/2 · 6/16 = 3/8.

Irreducible: 9/16 · 15/28 · 25/36 · 8/27 · 33/56 · 49/64 · 14/15 · 27/64 · 21/40 · 16/45 · 64/81 · 9/20.

Euclid: 323 = 1 × 221 + 102, 221 = 2 × 102 + 17, 102 = 6 × 17 + 0 · 253 = 1 × 187 + 66, 187 = 2 × 66 + 55,
66 = 1 × 55 + 11, 55 = 5 × 11 + 0 · 570 = 1 × 342 + 228, 342 = 1 × 228 + 114, 228 = 2 × 114 + 0 ·
198 = 1 × 132 + 66, 132 = 2 × 66 + 0 · 231 = 1 × 154 + 77, 154 = 2 × 77 + 0. 64 = 3 × 21 + 1.

Calculations: 1/4 + 5/12 = 8/12 = 2/3 · 3/8 × 2/3 = 6/24 = 1/4 · 1/6 + 1/3 = 3/6 = 1/2 · 1/12 + 1/4 = 4/12 = 1/3 ·
3/20 + 1/4 = 8/20 = 2/5 · 5/14 × 7/10 = 35/140 = 1/4 · 5/6 − 1/2 = 2/6 = 1/3 · 9/14 × 7/12 = 3/8 (by 3 and by 7, before multiplying) ·
5/6 × 3/10 = 15/60 = 1/4 · 3/4 − 1/4 = 2/4 = 1/2 · 1/2 + 1/6 = 4/6 = 2/3 · 2/7 + 3/7 = 5/7.

**Not taken from the bank** (its six pairs: 18;45 · 30;42 · 52;78 · 90;405 · 105;135 · 198;330; and its fractions
14/21, 45/75, 34/51, 140/220, 119/153, 252/420, 1/4 + 1/12, 1/6 + 3/10, 2/3 + 7/12 × 4/21). **The chapter's other
stories** (D12): checked at the build, which replaced every pair another story holds. What is played instead of the
numbers written above:

| Here above | Built |
|---|---|
| 12/18, the first wall (and Tim's 10/16) | 24/42 = 4/7 (Tim: 20/38) |
| 15/28 · the counter-examples 15/25, 14/28 | 20/33 · 25/35, 18/36 |
| the easels 21/35, 51/68 | 28/35 (7), 51/85 (17) |
| 40/64 · 56/88 · the prediction 32/80 | 40/72 = 5/9 (8) · 48/88 = 6/11 (8) · 36/90 = 2/5 |
| the copy of « tient »: 21/40, 33/77 | 27/50, 44/77 = 4/7 |
| Tim's 60/96 = 30/48 | 48/108 = 12/27 (divided by 4; the PGCD is 12) |
| the window's exam 7/15 + 1/3 | 3/10 + 1/2 = 4/5 |
| check-up 10/15 | 20/35 = 4/7 (divided by 5) |
| last round, the road: 10/15, 18/24 | 36/45 = 4/5, 24/54 (6) |
| last round, the notebooks: 18/30, 24/40, 12/20, 35/49 | 54/99 = 6/11, 60/80 = 6/8, 63/84 (claimed 2/3), 45/63 = 5/7 |
| the calculations 1/12 + 1/4, 9/14 × 7/12 | 1/12 + 2/3 = 3/4, 9/10 × 5/12 = 3/8 |
| the second copy of « equipes » | 3/4 − 5/8 × 2/5 = 1/2 |
| the lines of the four copies | no line prints the answer of another hole: a number that comes back is a hole each time (228 and 114 in Euclid's lines, the factors 3, 5, 7, 11); the copy of « equipes » names its two steps in words (the product simplified, then the subtraction before simplifying) — `world/story.test.js` checks every copy |
| « la peinture n'a pas bougé », told after a wrong reason | the contour of the paint stays, dashed, while the wall is regrouped: the reasons send him to it |

No pair of the story (both numbers ≥ 10) is in the lesson's exercise bank, its class test or another story of the
chapter: `world/story.test.js` reads all three.

## The voice

As in the chapter's two first lessons: `spoken` on `kit2d/spokenMath.js`; a fraction « a sur b »; never a question's
options; every spoken sentence on screen; `--count` first, later passes with `--missing`.

## The walk — `apps/web/e2e/mural-wall.mjs`, 1366×768

On the model of `honey-harvest.mjs`: real mouse gestures; a wrong try first in each place; the prediction run then a
new case dealt; each copy with one wrong hole, then right; no formula wider than its card (the library fails it); the
map as a teacher and as a student; the last round and the end card.

## The files

- World: `apps/web/src/lessons/common/gameworld/muralWall/` (`MuralWall.jsx`, `engine.js`, `art.js`, `field.js` — the
  frieze, its regrouping, the prime cards, the fractions' arithmetic —, `muralWall.css`, `muralWall.test.js`,
  `places/common.js`, `places/pochoir.js`, `places/tient.js`, `places/grand.js`, `places/equipes.js`), prefix `mw`, on
  `kit2d/place.js › placeKit`.
- Lesson: `world/story.js` becomes the kit2d STORY, `world/voice.js`, `deck.js`, `deck.test.js`, the pack on
  `mural-wall`; the 3D road's own files leave with their tests once nothing reads them.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`.
- Sounds: `apps/web/public/sounds/mural-wall/SOURCES.md` and the voice folder.

## The risks

1. **The frieze must stay readable at 120 tiles** (a grid of 10 × 12): regrouping by 2 then by 3 must read as bigger
   tiles, not as a new drawing. If it does not, goal 2 of place 1 plays on 60 tiles with 36 painted — but 36 and 60
   are a pair of the lesson before: choose another (48 of 80 → 3/5).
2. **A typed fraction** needs two boxes and a clear focus order (top, then bottom, Entrée validates).
3. **Place 2's rack shows 17 only in its second goal**; say it on screen (« un pochoir de plus »).
4. **Place 4, goal 2**: « 3/8 of the 2/3 » must be SEEN (the prepared tiles pale, 3 of every 8 of them painted).
5. The world `divisor-isles` stays for the chapter's last lesson. « Mon labo » keeps this lesson's present tool.
