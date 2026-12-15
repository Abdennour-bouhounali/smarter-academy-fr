# 2D design — `probabilite-une-epreuve` on its own world « Le samedi des jeux » (`games-saturday`)

**Status:** designed on 2026-12-11 by the main session, then checked adversarially the same day (a second script,
`probabilite-une-epreuve-check.mjs`, independent of the first `probabilite-une-epreuve-nums.mjs`, recomputes every
number of THIS version and scans the page: every fraction it writes, the copies' holes, the order of the words, the
names and settings of the chapter's other pages — « every line ok »; the first script still passes but checks the
first draft, before MEDIATHEQUE, the gem colours and the block's angles). Not validated by the founder. `world/story.test.js` must recompute them again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** the last
kit2d lessons of this chapter, `histogramme` (`gameworld/schoolbagDay/`) and `etendue-d-une-serie`
(`gameworld/orchardDay/`), for the chapter's typography, its benches (`labs.js › benchOf`) and its walk.

## The brief — each skill and where it is taught

| Learning point                                                       | Key (id kept)                               | Place                          |
| -------------------------------------------------------------------- | ------------------------------------------- | ------------------------------ |
| P1 — list the outcomes of one trial, tell whether they are equally likely | `K.issues` « Des issues équiprobables » | 1. L'atelier des dés           |
| P2 — a probability by counting: favourable over possible              | `K.compter` « Compter les issues »          | 2. La table des mots           |
| P3 — the probability of the contrary event, $1 - p(A)$                | `K.contraire` « L'événement contraire »     | 3. La salle des aventuriers    |
| the justification words « équilibré », « indiscernables au toucher »  | (beat)                                      | place 1 (the trap), place 2 (the copy) |
| a probability lies between 0 and 1; certain = 1, impossible = 0      | (beat)                                      | place 2, DIRE 2 and the bench  |
| an event of several outcomes (« E ou S »), an outcome counted once    | (beat)                                      | place 2, goal 2 and its trap   |
| a contrary given as a decimal (no counting possible)                 | (beat)                                      | place 3, goal 2                |
| comparing two probabilities (the opening problem)                    | (beat)                                      | the last copy                  |

The three keys, their order and their ids stay (`world/places.js › K`, `world/evidence.js › POINTS`,
`world/practice.js › makeJourney`, `world/knowledge.js › CARDS.ofKey`): three places. The modules of
`lesson.config.js` keep their numbers and SLUGS; titles and descriptions are rewritten (module 1 « L'atelier des dés »,
2 « La table des mots », 3 « La salle des aventuriers »). The words « expérience aléatoire », « issue », « événement »,
« probabilité » are 4e words: they are SAID from place 1 (the check-up measured them); « équiprobables » is born in
place 1, « issues favorables / possibles » and $p(A)$ in place 2, « événement contraire » and « non $A$ » in place 3.

## The story — its own, logical

A Saturday of games in the town. Three places open their tables to the collège's 3e: the woodwork workshop of the maison
de quartier in the morning, the médiathèque's word table at noon, the maison des jeunes' role-play room in the afternoon. At each one,
somebody needs to know whether a game is FAIR, and how many chances a player has. Zéro helps them.

- **Zéro** rides kit2d's ride across the town between two places (the cargo bike, A20), gets off at the door and walks
  in. Inside, he is on foot at his standing size, beside the table: never a box on a stage.
- **People:** Mme Delorme (the volunteer who runs the woodwork workshop, place 1), Bilal (a 3e volunteer at the word table, place 2), Elsa (the game
  master at the maison des jeunes, place 3), Noam (the teammate whose mistakes are discussed, one per place), Clara and
  Ewen (the two players of the opening problem). None of these names is used by another lesson of the chapter, and
  none by the chapter's two other design pages written the same day (« Mme Garnier » of the first draft was renamed:
  four other chapters' pages use her) (the check script greps them; « Ilyes » was dropped because
  `triangles-semblables` uses it, and the first draft's ludothèque was dropped because that lesson's place 1 is a
  ludothèque).
- **Objects:** wooden dice to repair and their nets, animal stickers, a wooden block; letter tiles in cloth bags and a
  wooden rack (« chevalet ») with its edge graduated from 0 to 1; a 20-faced die, a dice tower, a ring of the die's 20
  faces, a bag of gems (game tokens).
- **Words before the first window:** « dé équilibré », « face », « autocollant », « patron » (the net, shown before
  it is said). No money, no bet, no prize: a game is won or lost, nothing is staked. No brand: Scrabble, Mölkky,
  Triominos and Memory are not named; the word games are « Le mot éclair », the role-play is Elsa's own scenario.

**Used elsewhere, so not here:** cargo-bike deliveries, food truck, rocket club, snow week, orchard, panoramic tower,
party road, exhibition posters, BD festival, cake frame, judo tournament, talent show, science stand, schoolbags,
honey harvest, nest boxes, school mural, automata museum, pyramids, treetop park, swimming pool, school fair (this
lesson's old road: the wheel of colours, the duck pond, the wheel of stars — none of them comes back), shared garden,
film club, juice bar, canal and market, print workshop, hike, tower's lifts. **The bank** speaks of dice, urns,
numbered tokens, wheels, a pencil case, a box of cubes, seeds, phone calls, a music school and a leisure centre: none
is this story's. Letter tiles, a die's net, a dice tower and gems are in no sheet of the bank.

## The opening question

**Asked at the start, by instinct** (at the door of the maison de quartier, Clara and Ewen argue): « Au défi de la
maison des jeunes, Clara gagne si elle tire une consonne dans un sac de $32$ tuiles, dont $13$ voyelles. Ewen gagne s'il
obtient au moins $9$ avec un dé à $20$ faces. Qui a le plus de chances de gagner ? » Answers, dealt anew: « Clara : elle
a plus de bonnes tuiles qu'Ewen de bons numéros » (family `effectifs`; the numbers $19$ and $12$ are NOT printed: they
are holes of the last copy), « Ewen », « Ils ont autant de chances ».
Nothing is judged: « Réponse notée. On la vérifiera ce soir. »

**Proved at the end** as a brevet copy: $p(\text{consonne}) = 1 - \dfrac{13}{32} = \dfrac{19}{32}$,
$p(\text{au moins } 9) = 1 - \dfrac{8}{20} = \dfrac{12}{20}$; over $160$: $\dfrac{95}{160} < \dfrac{96}{160}$. Ewen,
by a hair, although Clara has more winning tiles ($19 > 12$). The count misleads, the probability decides.

## Rules shared by the three places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale (the rooms in soft tints, thin
  lines), the dice, tiles, rack, ring and handles brand blue or saturated; Zéro at his size.
- **The formula line is at the top, centred, in KaTeX**, and follows his hand: in VIVRE it shows HIS counts
  (« tuiles posées : $5$ · tuiles du sac : $11$ »); his fraction is written there only once he has typed it, as
  « chances de rejouer : $\dfrac{5}{11}$ » until place 2's DIRE 1 gives the notation $p(\ldots)$.
- **The game judges.** A die he has stuck is folded and thrown; a rack he has filled is read on its edge; a ring he has
  flipped is split. What he set stays on screen.
- **Numbers are typed** (« ⌨ tape le nombre »): a fraction is two fields stacked over a bar (numerator, denominator), a
  decimal one field. The longest answer is « 0,65 »: 4 key presses; a fraction at most 2 + 2. No − / + bar anywhere.
- A wrong answer keeps his value, says what is wrong with HIS answer, never the right one, never « faux ». A prediction
  is RUN (the die folded, the tiles on the rack, the ring flipped), then a new case is dealt. Choices are shuffled at
  display. A wrong pick of a two-way choice (« équiprobables » / « non équiprobables ») is answered too: the world
  names the fact of HIS case that contradicts it.
- A card's formula fits the card: one `$…$` per « = »; formulas are read through `kit2d/spokenMath.js`
  (« 1 moins 13 sur 32 »; a fraction is « 13 sur 32 », never « 13 slash 32 »).
- **No line of a copy prints the answer of another hole** (the rule of 2026-12-11); a test checks the three copies and
  the last one.
- A drop is accepted anywhere on the object he sees; a refused sticker or tile glides back.
- A beat's final answer stays at least 2.5 s on screen when the voice is off.
- **One unknown per place:** the LIST of outcomes and whether they are equally likely (place 1), the FRACTION
  favourable over possible (place 2), the probability of the CONTRARY event (place 3).
- **No frequency.** Nothing is thrown a hundred times and counted: that is `frequence-et-probabilite`. A single throw
  only shows what an outcome IS. The block's trap is argued by its shape, never by a tally.

## Place 1 — « L'atelier des dés » (`atelier`, module 1, key `K.issues`)

**The unknown:** the list of a throw's outcomes, and whether they have the same chances.

**How Zéro arrives:** the ride stops at the maison de quartier; he gets off, walks into the woodwork workshop, stops
beside the workbench.

**The scene:** Mme Delorme's workbench, seen from the front, filling the screen. On the left, the die's NET lies flat
(six squares in a cross, 96 px each), blank. Above it, a sheet of animal stickers (rabbit, tortoise, fox; later a
hedgehog). On the right, a green felt mat (« le tapis de lancer »). On the wall, the box of the game « La course des
animaux », made by the workshop for the little ones of the maison de quartier: the die decides which animal moves on.

**Layout (scene 960 × 712, origin top left):** formula line y 16–56, centred. Sticker sheet x 40–420, y 80–170: one
pile per animal, each pile a COPY source (it never runs out, so 3 + 2 + 1 or 6 + 0 + 0 can be made). The cross net
x 60–444 (four squares of 96 in a row) × y 200–488, its counters under it at y 500–530. The felt mat x 500–820,
y 300–620 (the trap's block and real die stand on it). Zéro standing at x 470, Mme Delorme at x 880, feet on y 690,
at their standing size (≈ 200 px). In goal 2 and PRÉVOIR the net is
replaced in the same box: the octahedron's net (eight equilateral triangles of side 110 px, two strips of four), or a
die of 10 or 12 faces drawn as its faces in two rows of 5 or 6 (squares of 60 px) — never folded, said « le patron ».

**Objects and gestures:**

| Object | Gesture (library name) | What it changes |
| --- | --- | --- |
| a sticker | drag and drop onto a face, from a pile that is a copy source (`h.carry`, `copy`; target = the whole square, a drop on a stuck face replaces it) | the face carries the animal; the counter « lapin : 2 faces » |
| a stuck sticker | drag back to the sheet (`h.carry` back home) | the face is blank again |
| the net | press « Plier ▸ » (fold a net: `h.foldNet`, guided, the squares rotate about their hinges) | the cube is built, its faces kept |
| the die | flick: drag the die and release it over the mat (`h.carry` onto the mat target, then `h.roll`, device die, one throw) | it rolls and lands on ONE face: « une issue » |
| the wooden block (trap) | tilt it about the edge it stands on (`h.turn`, centre = that edge, the tilt angle shown on an arc) | released before its tipping angle it falls back on the same face; past it, it tips onto the next face |
| a letter tile of BALLON (Noam) | tap (`h.tap`, it lifts, its twin lights) | shows the two L tiles |

**VIVRE, goal 1 — « Un dé juste »** (one clear gesture first: the sticker sheet blinks once, a dotted path to a face).
Mme Delorme: « Le lapin, la tortue et le renard doivent avoir autant de chances d'avancer. Colle un animal sur chaque
face. » He drags stickers onto the six squares, in any order; the counters under the net write « lapin : … ·
tortue : … · renard : … ». « Plier et lancer ▸ »: the net folds, he flicks the die onto the mat, it lands on a face.

- 2 + 2 + 2: « Chaque animal est sur $2$ faces des $6$ : ils ont autant de chances. Merci ! »
- 3 + 2 + 1: his die stays, unfolded again beside the mat, its faces grouped by animal in three short columns: « Le
  lapin est sur $3$ faces, le renard sur une seule : ils n'ont pas autant de chances. »
- 4 + 1 + 1: the same, « Le lapin est sur $4$ faces, la tortue et le renard sur une seule. »
- Any other unequal sharing (3 + 3 + 0, 5 + 1 + 0…): the same columns, the sentence built from HIS counts (« Le lapin
  est sur $a$ faces, le renard sur $b$. »); an animal on no face: « Le renard n'est sur aucune face : il n'avancera
  jamais. »
- A face left blank: « Plier et lancer ▸ » stays grey: « Une face n'a pas d'animal. »

After the throw, Zéro says once: « Le dé est tombé sur une face : c'est une issue. Si on note l'animal, l'expérience a
trois issues : lapin, tortue, renard. »

**VIVRE, goal 2 — « Quatre animaux ».** The hedgehog joins the game. « Même chose avec quatre animaux. » He sticks the six
squares again: every sharing he tries is unequal (with each animal on at least one face, only 2 + 2 + 1 + 1 or
3 + 1 + 1 + 1, in some order; the script proves there is no equal one): the columns show it, and after his second try:
« Avec $6$ faces, quatre animaux ne peuvent pas avoir autant de faces chacun. » After two tries
Mme Delorme brings an eight-faced die (an octahedron; its net, eight triangles). 2 + 2 + 2 + 2: « Merci ! »

**DIRE** (reasons dealt anew, each wrong one refused with what is wrong with IT)

1. « Sur le dé 3 + 2 + 1, si on note l'animal, les trois issues sont-elles équiprobables ? » Right: « Non : le lapin
   occupe $3$ faces, le renard $1$. » Wrong: « Oui : trois animaux, une chance sur trois chacun. » (family `couleurs`;
   « Le lapin est sur $3$ faces et le renard sur une : leurs chances diffèrent. »), « Oui : le dé est équilibré. »
   (« Équilibré, le dé donne la même chance à ses FACES, pas à ses dessins. »). The word comes with it: « Des issues
   qui ont toutes autant de chances sont dites **équiprobables**. »
2. « Sur un dé équilibré, qu'est-ce qui est toujours équiprobable ? » Right: « Ses faces. » Wrong: « Les dessins des
   faces. » (« Le dé 3 + 2 + 1 a des dessins qui n'ont pas autant de chances. »), « Les nombres de faces de chaque
   dessin. » (« Ce ne sont pas des issues : ce sont des comptes de faces. »).

**PRÉVOIR.** A stuck die is shown flat on the bench, as its net. By eye first: « Autant de chances, ou pas ? » (two
chips, not judged); then he types the number of outcomes if one notes the drawing, and picks « équiprobables » or
« non équiprobables ». The world RUNS it: the eight-faced net folds and is thrown once (the 10- and 12-faced ones are
never folded); then the faces glide into one column per drawing, side by side; Zéro: « pourquoi ? » (two reasons). First case: an eight-faced die, 3 rabbits, 3 tortoises, 2 foxes → $3$ issues, not equiprobable. Cases
dealt after it: ten faces, 2 + 2 + 2 + 2 + 2 (five animals) → $5$, equiprobable; twelve faces 4 + 4 + 4 → $3$,
equiprobable; twelve faces 5 + 4 + 3 → $3$, not.

- A wrong count keeps his number: if it is the number of faces, « Tu as compté les faces ; si on note le dessin, on
  compte les dessins différents. »; any other number, « Ton nombre ne correspond pas aux colonnes de dessins du
  patron. » (his number written over the columns).
- A wrong pick: « équiprobables » on 3 + 3 + 2 → « Le renard n'a pas autant de faces que le lapin. »; « non
  équiprobables » on 2 + 2 + 2 + 2 + 2 → « Chaque animal a le même nombre de faces. » (the same sentences, built from
  the case).

**VARIER**

- **Reverse:** « Mme Delorme veut un dé à $12$ faces pour quatre animaux équiprobables. Combien de faces par
  animal ? » He types; the stickers stick by HIS number on the 12 faces drawn in two rows: 2 → « Il reste $4$ faces sans
  animal. »; 4 → « Il faudrait $16$ autocollants pour $12$ faces. »; any other $k$ the same way from $4k$ (fewer than
  $12$: blank faces left; more: stickers left over); 3 → the twelve faces fill exactly, the four columns are equal:
  « Merci ! »
- **The trap — « Le pavé ».** Noam has cut a die from a wooden block 2 cm × 3 cm × 5 cm and numbered its faces 1 to 6.
  « Six faces numérotées : six issues équiprobables ? » A real die stands beside it; the block starts standing on a small face. He tilts each about one bottom edge (the
  block: the edge across the smaller side of the face it rests on; a tap on another bottom edge chooses it); the tilt angle is written on the arc as he drags. The real die tips over at $45°$ from every face. The
  block standing on a small face ($2 \times 3$, $5$ cm high) tips over at $22°$; lying on a large face ($3 \times 5$,
  $2$ cm high) it needs $56°$ (the angle where the centre of the block passes above the edge, $\tan\theta =$ width ÷
  height: $\dfrac{2}{5}$, $\dfrac{3}{2}$, $\dfrac{1}{1}$; the angles are shown, never asked). Right: « Non : ses faces ne sont pas pareilles ($6$, $10$ et
  $15$ cm²), le pavé n'est pas équilibré. » Wrong: « Oui : il y a six faces. » (family `objet`; « Six faces ne suffisent
  pas : il faut qu'elles soient pareilles. »), « On ne peut rien dire. » (« Tu as vu le pavé quitter sa petite face bien plus
  facilement que sa grande : ses faces ne se valent pas. »). The word « équilibré » is named.
- **Noam's mistake.** On the workshop's shelf, Noam is cutting the wooden tiles of the word game « Le mot éclair »: the six tiles of
  BALLON. Noam writes:
  « On tire une tuile : $5$ lettres différentes, donc $5$ issues équiprobables. » « Qu'en dis-tu ? » He taps the tiles:
  the two L light together. Right: « Les $6$ tuiles sont équiprobables ; les $5$ lettres non : L est sur $2$ tuiles. »
  Wrong: « Il a raison. » (« L est sur deux tuiles, B sur une seule. »), « Il y a $4$ issues. » (« B, A, L, O, N : il y
  a bien cinq lettres différentes. »). Family `couleurs`.

**ÉCRIRE — the copy.** « Pour un jeu, Mme Delorme colle des autocollants sur un dé équilibré à $8$ faces : $4$ étoiles,
$3$ lunes et $1$ soleil. On lance le dé et on note le dessin obtenu. 1) Combien d'issues cette expérience a-t-elle ?
2) Sont-elles équiprobables ? Justifier. 3) Si on note la face obtenue, combien d'issues équiprobables y a-t-il ? »

- « Les issues sont étoile, lune, soleil : [[3]] issues. »
- « Elles [[ne sont pas|sont]] équiprobables : »
- « l'étoile est sur [[4]] faces, le soleil sur une seule. »
- « Si on note la face, il y a [[8]] issues équiprobables, car le dé est [[équilibré|en bois|numéroté]]. »

## Place 2 — « La table des mots » (`mots`, module 2, key `K.compter`)

**The unknown:** the fraction favourable outcomes over possible outcomes.

**How Zéro arrives:** the ride stops at the médiathèque; he walks in to the long table of the word games.

**The scene:** the table seen from the front. A cloth bag (« le sac de tuiles ») on the left; in the middle a wooden
tray where tiles land face up; along the table's front, the long wooden RACK (« le chevalet »): as many slots as the
bag has tiles, all the same width, its front edge graduated from $0$ (left) to $1$ (right). The rack is the place's
instrument: a tile laid in a slot takes $\dfrac{1}{n}$ of its length. **The rack is ALWAYS 860 px long** (x 50–910,
y 560–620, its edge's 0 at x 50 and 1 at x 910), so that two fractions of different bags are read on the same line;
a slot is $860 / n$ px (78 px for 11 tiles, 66 px for 13, 41 px for 21), the tile drawn at min(slot − 4, 60) px,
centred in its slot.

**Layout (scene 960 × 712):** formula line y 16–56. The bag x 40–200, y 120–300; the tray x 240–760, y 140–400
(tiles of 52 px laid face up in rows, letters live DOM text); Bilal and Zéro stand behind the table, their feet hidden by its
front edge (y 530): Bilal at x 800, Zéro at x 900; the rack as above, in front of the table. The estimate pin rides the rack's edge (y 630).

**Objects and gestures:**

| Object | Gesture (library name) | What it changes |
| --- | --- | --- |
| the bag | pour: drag the bag by its bottom and tip it over the tray (`h.carry` onto the tray target; a tap is the same) | the tiles spread face up; the rack is cut into as many slots |
| a tile | carry onto the rack (`h.carry`, target = the whole rack, tap policy `first-empty`: the next free slot from the left, a neutral choice) | the count « tuiles posées » and the mark on the edge move one slot |
| a laid tile | drag back to the tray (`h.carry` home) | the mark moves back |
| the rack's edge | (reads) the mark under the last laid tile | « $5$ cases sur $11$ » |
| the pin of the estimate | drag along the edge (`h.slide`, track = the rack's edge, free, not snapped; typed twin « 0,4 ») | his guess, pale, stays |

**VIVRE, goal 1 — « Le mot éclair ».** Bilal: « On tire une tuile sans regarder. Si c'est une consonne, on rejoue.
Quelle part des chances a-t-on de rejouer ? » The bag holds the eleven tiles of MEDIATHEQUE (« comme la maison où
nous sommes »). He pours it: 11 tiles, the rack has 11 slots. « Pose sur le chevalet les tuiles qui font rejouer. »
He carries the consonants one by one: M, D, T, H, Q.

- A vowel: it glides back: « E n'est pas une consonne. » (the letter of HIS tile)
- The five laid, the mark stands on the 5th slot of 11. Bilal: « Les tuiles sont pareilles au toucher : chacune a
  autant de chances. Combien de chances de rejouer ? » He types $\dfrac{\square}{\square}$.
- $\dfrac{5}{11}$: « Cinq tuiles sur onze. Merci ! »; the formula line writes « chances de rejouer :
  $\dfrac{5}{11}$ ».
- $\dfrac{5}{6}$ (family `autres`): his fraction is drawn under the rack: the same 860 px cut into 6, 5 of them
  shaded: « Ton $6$ compte les voyelles ; les consonnes sont dans le sac aussi. »
- $\dfrac{5}{9}$ (family `couleurs`): « Ton $9$ compte les lettres différentes ; le sac a plus de tuiles. »
- $\dfrac{11}{5}$ (family `sup-un`): « Ta fraction dépasse $1$ : le chevalet n'a pas tant de place. »
- any other fraction: drawn under the rack the same way, « Ton dénominateur n'est pas le nombre de cases du
  chevalet. » or « Ton numérateur n'est pas le nombre de tuiles posées. »

**VIVRE, goal 2 — « Plusieurs lettres ».** A new bag: the thirteen tiles of JEUX DE SOCIETE. Bilal changes the rule:
« Tu rejoues si tu tires un E. » ($\dfrac{4}{13}$) Then: « Tu rejoues avec un E ou un S. » He lays the E tiles and the
S, types $\dfrac{5}{13}$. « Un événement peut réunir plusieurs issues : toutes ses tuiles font rejouer. »

**DIRE**

1. « Pour $\dfrac{5}{11}$, que compte le $11$ ? » Right: « Toutes les tuiles du sac : les issues possibles. » Wrong:
   « Les lettres différentes. » (« MEDIATHEQUE n'a que $9$ lettres différentes, et le chevalet a plus de cases. »),
   « Les voyelles. » (« Les voyelles ne sont que $6$ tuiles : les consonnes sont tirées aussi. »). The words come with
   it: « issues favorables », « issues possibles », $p(A)$; the formula line now writes
   $p(\text{consonne}) = \dfrac{5}{11}$.
2. « Une probabilité peut-elle dépasser $1$ ? » Right: « Non : les favorables sont parmi les possibles. » Wrong: « Oui,
   s'il y a beaucoup de consonnes. » (« Même un sac tout en consonnes remplit le chevalet jusqu'à $1$, pas plus. »),
   « Oui, si l'événement a deux lettres. » (« E ou S tient sur le même chevalet que le sac. »). Bilal adds the two
   ends: an empty rack, an impossible event, $0$; a full rack, a certain event, $1$.

**PRÉVOIR.** The case's bag is shown closed, its word written on its label. First the pin, by eye, on the edge of the
rack (« Où tombera la part des chances ? »); then he types the fraction; the world RUNS it: the bag is poured, the favourable tiles fly to the rack, the mark stops where it stops;
his pin and his fraction stay beside it. Then « pourquoi ? » (two reasons). First case: DOMINOS, « tirer un O »
($\dfrac{2}{7}$). Cases dealt after it: MOTS CROISES, « un S » ($\dfrac{3}{11}$); MOTS FLECHES, « une consonne »
($\dfrac{8}{11}$); MANCALA, « un A » ($\dfrac{3}{7}$).

**VARIER**

- **Reverse:** « Bilal veut un sac de $21$ tuiles où l'on rejoue avec $\dfrac{3}{7}$ des chances. Combien de
  voyelles ? » He types; his number of vowel tiles goes on a 21-slot rack, the mark lands; the line writes his
  fraction. 9: « $\dfrac{9}{21} = \dfrac{3}{7}$ : le compte est bon. » Another: « $\dfrac{7}{21}$ n'est pas
  $\dfrac{3}{7}$ : la marque s'arrête plus tôt. » (his own fraction, never 9).
- **The trap — « Un E ou une voyelle ».** Bag JEUX DE SOCIETE again. « Tu rejoues avec un E ou une voyelle. Combien
  d'issues favorables ? » He types a number; the world RUNS it: the favourable tiles fly to the rack, then, if his
  number is larger, the world looks in the tray for more E tiles: there is none, his extra slots stay empty and
  blink. For $7 + 4 = 11$: « Un E est déjà une voyelle : on ne pose pas une tuile deux fois. » For $4$: « Les autres
  voyelles font rejouer aussi. » Right: $7$, the seven tiles on the rack. Family `deux-fois`.
- **Noam's mistake.** Noam's bag has $23$ tiles, $9$ of them vowels; he writes $p(\text{voyelle}) = \dfrac{9}{14}$.
  « Qu'a-t-il fait ? » Right: « Il a divisé par les autres tuiles, pas par toutes. » Wrong: « Il a oublié des
  voyelles. » (« Il y en a bien $9$. »), « Rien. » (« Son $14$ ne compte pas les voyelles du sac. »). Then he corrects
  it by typing the fraction. Family `autres`.

**ÉCRIRE — the copy.** « Un sac contient $14$ tuiles de lettres, indiscernables au toucher : $5$ voyelles, dont deux
« A », et $9$ consonnes. On tire une tuile au hasard. 1) Pourquoi les issues sont-elles équiprobables ? 2) Calculer
la probabilité de tirer une voyelle. 3) Calculer la probabilité de tirer un « A ». »

- « Les tuiles sont [[indiscernables au toucher|en bois|dans un sac]] : les issues sont équiprobables. »
- « $p(\text{voyelle}) = \dfrac{[[5]]}{[[14]]}$ »
- « $p(\text{A}) = \dfrac{[[2]]}{[[14]]}$ »
- « Elle se simplifie : $p(\text{A}) = \dfrac{1}{[[7]]}$. »

## Place 3 — « La salle des aventuriers » (`aventure`, module 3, key `K.contraire`)

**The unknown:** the probability of the contrary event.

**How Zéro arrives:** the ride stops at the maison des jeunes; he walks into the role-play room, to Elsa's table.

**The scene:** the table seen from above at a slant: Elsa's map (a bridge over a ravine), a wooden dice tower on the
right, a tray at its foot. Around the tray, the RING of the 20-faced die: its 20 faces laid as 20 numbered triangular
tokens in a circle (radius 220 px), all equal: the ring is the whole die, one full turn = $1$. Each token is blue on one
side, pale grey on the other. Later, a cloth bag of gems.

**Layout (scene 960 × 712):** formula line y 16–56. The ring centred at (380, 370), radius 220 (tokens 60 px on the
circle, so the ring spans x 130–630, y 120–620; the face numbers live DOM text), face 1 at the top, numbers going
clockwise. The dice tower x 740–880, y 120–440, its tray x 710–940, y 450–560; Elsa's map x 20–200, y 600–700; Elsa
behind the tray at x 840 (feet hidden by it); Zéro standing at x 650, feet on y 690. When a case has $n$ faces or gems the ring holds $n$ tokens; the decimal ring (goal 2, the
trap door) holds 100 ticks on the same circle (13.8 px apart), a longer tick every 10.

**Objects and gestures:**

| Object | Gesture (library name) | What it changes |
| --- | --- | --- |
| the 20-faced die | drop into the tower (drag and drop on a target) | it tumbles down and comes out on the tray on ONE face |
| a face token of the ring | tap to flip (`h.tap`, mode many, blue ↔ grey) | the ring splits into two arcs; the counters, named by the event (« franchir : $13$ · tomber : $7$ »; « $A$ » and « non $A$ » only after DIRE 1) |
| the two arcs | pull the grey arc out of the ring, then push it back (`h.carry` of the arc, target = its gap, snap edge to edge) | they rebuild the whole ring: $1$ |
| the decimal ring (goal 2) | drag the arc's end along the ring (`h.slideOn`, path = the circle, snap 0,01; typed twin) | shades the given part |
| a gem (Noam) | tap (`h.tap`, it lifts and shows its colour) | the counters « rubis : $10$ · autres : $17$ » |

**VIVRE, goal 1 — « Le pont ».** Elsa: « Pour franchir le pont, il faut au moins $8$ au dé. » He drops the die in the
tower (`h.carry` onto the tower's mouth, then `h.roll`, one throw): it comes out on one face (drawn at random, say
14): the hero crosses or falls, Elsa says which — one throw, one outcome. « Quelle chance de franchir le pont ? »
Zéro: « Compter les faces de $8$ à $20$… ou retourner celles qui font tomber ? » He flips the faces that fail: 1 to 7
turn grey. The ring is two arcs: blue 13 faces, grey 7.

- A face of 8 or more flipped: it flips back: « Avec $8$, on franchit le pont. »
- He types $p(\text{tomber}) = \dfrac{\square}{\square}$, then $p(\text{franchir})$. $\dfrac{7}{20}$ then
  $\dfrac{13}{20}$: he pulls the two arcs apart and pushes them back: the ring closes on itself, « $\dfrac{7}{20} +
  \dfrac{13}{20} = \dfrac{20}{20} = 1$ ». Elsa: « Tomber, c'est quand on ne franchit pas. » (the word waits for DIRE 1)
- $\dfrac{13}{7}$ (family `autres`): « Ton $7$ compte les faces qui font tomber ; le dé en a plus. »
- $\dfrac{12}{20}$ for « franchir » (family `bord`): his 12 is written beside the blue arc: « Ton $12$ ne compte pas
  toutes les faces bleues : la face $8$ fait franchir aussi. »

**VIVRE, goal 2 — « Le dragon dort-il ? »** No die: Elsa's scenario card says « La probabilité que le dragon dorme est
$0{,}35$. » The ring now has 100 ticks; he drags the arc's end to $0{,}35$ (snap 0,01; the decimal is written as he
drags). « Et qu'il ne dorme pas ? » He types $0{,}65$; the grey arc closes the ring. « Ici, on ne peut pas compter :
on retire à $1$. » (Elsa notes, once: « $0{,}35$, c'est $\dfrac{7}{20}$ : le même partage que le pont. »)

**DIRE**

1. « Au pont, pourquoi as-tu retourné les faces qui font tomber ? » Right: « Elles sont moins nombreuses ; $1$ moins
   leur probabilité donne celle de franchir. » Wrong: « Parce que tomber et franchir ont autant de chances. » (« $7$ faces
   font tomber, $13$ font franchir. »), « Parce qu'on ne peut pas compter $13$ faces. » (« On peut ; c'est seulement plus
   long. »). The words: « événement contraire », « non $A$ », $p(\text{non } A) = 1 - p(A)$.
2. « Que vaut $p(A) + p(\text{non } A)$ ? » Right: $1$. Wrong: $20$ (« $20$ compte les faces ; une probabilité ne
   dépasse pas $1$. »), « Cela dépend de $A$. » (« Le pont, le dragon : les deux arcs ont toujours fermé l'anneau. »).

**PRÉVOIR.** The given probability is written on Elsa's card and the ring holds the case's $n$ tokens (20 faces,
17 gems, or 100 ticks), all pale. By eye first: « Le contraire aura-t-il plus ou moins de chances que $A$ ? » (two
chips, not judged); then he types $p(\text{non } A)$; the ring is RUN: $A$'s arc is shaded from the top, then HIS
contrary arc grows from its end, as long as HIS value — a gap or an overlap stays visible if his value is not the
contrary. Then
« pourquoi ? ». First case: « $p(\text{obtenir } 20) = \dfrac{1}{20}$ ; ne pas obtenir 20 ? » ($\dfrac{19}{20}$).
Cases dealt after it: a bag of $17$ gems, $p(\text{émeraude}) = \dfrac{6}{17}$ → $\dfrac{11}{17}$; « la probabilité
que la porte soit piégée est $0{,}42$ » → $0{,}58$.

- A wrong denominator keeps his number: « Ton dénominateur a changé ; l'anneau, lui, a toujours toutes ses faces. »
  (family `denominateur`); a sum over 1: « Ton arc et celui de la carte dépassent l'anneau. »

**VARIER**

- **Reverse:** « Elsa veut que l'on franchisse un gué avec une probabilité de $0{,}9$ sur le dé à $20$ faces. Combien de
  faces doivent faire tomber ? » He types; HIS number of faces (from face 1) turns grey on the ring and the blue arc's
  share is written. 2: « $\dfrac{2}{20} = 0{,}1$ et $1 - 0{,}1 = 0{,}9$ : le gué se franchit avec au moins $3$.
  Merci ! » Any other $k$: « Avec $k$ faces grises, l'arc bleu fait … » with HIS value $1 - \dfrac{k}{20}$ (3 →
  $0{,}85$; 1 → $0{,}95$; 10 → $0{,}5$), never $2$.
- **The trap — « Plus de 10 ».** « Événement $A$ : obtenir plus de $10$. Quel est son contraire ? » Choices: « obtenir
  $10$ ou moins » (right), « obtenir moins de $10$ » (family `bord`: he flips 1 to 9: one face, the 10, stays in
  neither arc, the ring has a gap: « La face $10$ n'est ni dans $A$ ni dans ton contraire. »), « obtenir $10$ »
  (« Et la face $3$ ? Elle n'est dans aucun des deux. »).
- **Noam's mistake.** Elsa's bag holds $27$ gems, $10$ of them rubies: $p(\text{rubis}) = \dfrac{10}{27}$. Noam writes
  $p(\text{pas un rubis}) = \dfrac{10}{17}$. « Qu'a-t-il fait ? » Right: « Il a changé le dénominateur : les issues
  possibles restent les $27$ gemmes. » Wrong: « Il a oublié de retirer à $1$. » (« Il a bien enlevé quelque chose :
  $27 - 10 = 17$. »), « Rien. » (« $\dfrac{10}{27} + \dfrac{10}{17}$ ne font pas $1$. »). He then types the right one.
  Family `denominateur`.

**ÉCRIRE — the copy.** « Dans le jeu d'Elsa, un sac contient $18$ gemmes indiscernables au toucher : $5$ rubis,
$9$ émeraudes et $4$ saphirs. On tire une gemme au hasard. On appelle $R$ l'événement « tirer un rubis ». 1) Calculer $p(R)$. 2) Décrire l'événement
contraire de $R$. 3) En déduire sa probabilité. »

- « $p(R) = \dfrac{[[5]]}{[[18]]}$ »
- « Le contraire de $R$ est « [[ne pas tirer un rubis|tirer une émeraude|tirer un saphir]] ». » (a wrong pick:
  « Et si l'on tire un saphir ? Ce n'est ni $R$ ni ton contraire. » / « … une émeraude ? … », family `bord`)
- « $p(\text{non } R) = 1 - p(R)$ »
- « $p(\text{non } R) = \dfrac{[[13]]}{[[18]]}$ »

## The windows — the three keys

Each window opens after its place's copy: left, the rule stated with his own numbers (icon, title, idea, formula,
method in three lines, trap, « Au brevet »), voiced; right, ~770 × 620 px, its **BENCH** (`labs.js › benchOf`,
`kit2d/bench.js`): the place's own object, moved by hand, the formula at its top following live. A bench never marks
him. Wording: today's `world/knowledge.js` memos (`LESSON_KNOWLEDGE.modules`), shortened to a card, numbers changed to
this world's.

| Key | Formula | Trap |
| --- | --- | --- |
| `K.issues` | « dé équilibré : $6$ faces équiprobables » ; « lapin $3$ · tortue $2$ · renard $1$ : non équiprobables » | three drawings are not three equal chances; six faces are not enough if the object is not balanced |
| `K.compter` | $p(\text{consonne}) = \dfrac{5}{11}$ | dividing by the other outcomes ($\dfrac{5}{6}$); counting a tile twice |
| `K.contraire` | $p(\text{non } A) = 1 - \dfrac{7}{20} = \dfrac{13}{20}$ | changing the denominator; a contrary that forgets a boundary face |

**`issues` 🎲 — « Des issues équiprobables »**
- idea: « Une issue est un résultat possible. Des issues sont équiprobables quand elles ont toutes autant de chances :
  les faces d'un dé équilibré, des tuiles indiscernables au toucher. »
- method: « Je liste les issues. » / « Je regarde si l'objet est équilibré. » / « Un dessin sur plusieurs faces a plus
  de chances. »
- trap: « Trois animaux sur un dé ne font pas trois chances égales. »
- Au brevet: « Je justifie : « le dé est équilibré », « les tuiles sont indiscernables au toucher ». »
- **BENCH « L'établi »:** a die's net (6, 8 or 12 faces, chosen by a tab) and the sticker sheet; he drags stickers onto
  faces or types « faces par animal » (2 to 4 animals); the net folds and unfolds into its columns by animal; the top
  line: « lapin : $2$ sur $6$ · tortue : $2$ sur $6$ · renard : $2$ sur $6$ » and « équiprobables » or « non
  équiprobables ». Ready cases: « 6 faces, 2 + 2 + 2 »; « 6 faces, 3 + 2 + 1 » (the trap); « 8 faces, quatre
  animaux »; « le pavé 2 × 3 × 5 » (the trap of the object: six faces, the bench says « non équilibré »).
  Challenges: « Un dé à $12$ faces, quatre animaux équiprobables » (3 each); « Un dé à $12$ faces où le renard a deux
  fois plus de faces que le lapin, et le lapin autant que la tortue » (3, 3, 6).

**`compter` 🔤 — « Compter les issues »**
- idea: « Quand les issues sont équiprobables, la probabilité d'un événement est le nombre d'issues favorables divisé
  par le nombre d'issues possibles. C'est un nombre entre $0$ et $1$. »
- formula: $p(A) = \dfrac{\text{issues favorables}}{\text{issues possibles}}$, then the example
  $p(\text{consonne}) = \dfrac{5}{11}$.
- method: « Je vérifie que les issues sont équiprobables. » / « Je compte les favorables, puis toutes les issues. » /
  « J'écris la fraction et je la simplifie si je peux. »
- trap: « Diviser par les autres issues : le dénominateur compte TOUTES les issues. »
- Au brevet: « $14$ tuiles, $5$ voyelles : $p = \dfrac{5}{14}$. »
- **BENCH « Le chevalet »:** he types the tiles of the bag (2 to 30) and the favourable ones (0 to the bag), or carries
  tiles onto the rack; the rack (always 700 px in the bench, so two cases compare on the same edge) has one slot per
  tile, the mark on its 0–1 edge follows; top line
  $p = \dfrac{k}{n}$, its simplified form and its decimal. Ready cases: « MEDIATHEQUE, une consonne » ($\dfrac{5}{11}$);
  « toutes les tuiles » (certain, $1$); « aucune tuile » (impossible, $0$); « les consonnes sur les voyelles » (the
  trap: 5 tiles on a rack of 6 slots, and the 11 tiles of the bag do not fit on it). Challenges: « Un sac de $14$
  tuiles où $p = \dfrac{1}{2}$ » (7); « $p = \dfrac{3}{4}$ avec moins de $10$ tuiles » (3 of 4, or 6 of 8).

**`contraire` 🐉 — « L'événement contraire »**
- idea: « L'événement contraire de $A$, noté « non $A$ », se réalise quand $A$ ne se réalise pas. À eux deux, ils
  prennent toutes les issues : $p(A) + p(\text{non } A) = 1$. »
- formula: $p(\text{non } A) = 1 - p(A)$, then $1 - \dfrac{7}{20} = \dfrac{13}{20}$ (one `$…$` per « = »).
- method: « Je nomme le contraire, sans oublier d'issue. » / « Je retire $p(A)$ à $1$. » / « Le dénominateur ne change
  pas. »
- trap: « Écrire $\dfrac{10}{17}$ pour $1 - \dfrac{10}{27}$ : seules les issues favorables changent. »
- Au brevet: « $p(R) = \dfrac{5}{18}$, donc $p(\text{non } R) = \dfrac{13}{18}$. »
- **BENCH « L'anneau »:** the ring of $n$ faces ($n$ typed, 4 to 30); he flips faces by tap (or types how many are in
  $A$), or switches to the decimal ring and drags the arc's end; the two arcs can be pulled apart and pushed back
  together; top line $p(A) = \dfrac{k}{n}$ · $p(\text{non } A) = 1 - \dfrac{k}{n} = \dfrac{n-k}{n}$. Ready cases:
  « au moins $8$ sur $20$ »; « plus de $10$ » (the trap: the face 10 shown in neither when « moins de 10 » is taken);
  « le dragon, $0{,}35$ »; « au moins $1$ » (certain: the contrary is empty, $0$). Challenges: « $p(\text{non } A) =
  \dfrac{1}{4}$ sur $20$ faces » (5 faces); « $p(A) = p(\text{non } A)$ sur $20$ faces » (10).

**Mistake families** (named in `story.js`, one repair sentence each): `couleurs` (takes drawings, colours or letters
for equiprobable outcomes), `objet` (forgets that the object must be balanced), `autres` (divides by the other
outcomes), `deux-fois` (counts an outcome twice in an event of several), `sup-un` (a probability above 1),
`denominateur` (changes the denominator of the contrary), `bord` (a contrary that forgets or doubles a boundary
outcome), `effectifs` (compares counts instead of probabilities — the opening).

**What the blueprint must reword** (`world/knowledge.js`, `revision.js` and `lesson.config.js` are GENERATED: edit
`lesson.blueprint.mjs`, then `npm run lesson:build -- probabilite-une-epreuve`): the examples and mistakes of the three
keys leave the fair (roue, bassin, étoiles) — `erreur-issues` → the die 3 + 2 + 1; `exemple-issues` → the die 2 + 2 + 2
and its six faces; `erreur-compter` → $\dfrac{5}{6}$ for $\dfrac{5}{11}$; `exemple-compter` → MEDIATHEQUE and « E ou
S » $\dfrac{5}{13}$; `erreur-contraire` → $\dfrac{10}{17}$ for $\dfrac{17}{27}$; `exemple-contraire` → the bridge,
$1 - \dfrac{7}{20} = \dfrac{13}{20}$; the memos' `example` lines likewise; `notion.context.text` (« Lancer une roue,
tirer un jeton, pêcher un canard » → « Lancer un dé, tirer une tuile, piocher une gemme »); the module titles and
`desc`; the `flat` part: `world: 'games-saturday'`, `worldName: 'Le samedi des jeux'`, `emoji: '🎲'`,
`keep: { reglable: 'tunable-world' }`; `practice.js` names « Course : toute la fête » → « Course : tout le samedi », the
map's root « La fête du collège » → « Le samedi des jeux », edge « Le tour des stands » → « La tournée des tables ».
`BREVET` (the badges) is replaced by the last copy below. The own `deck.js` (three stops) and `deck.test.js` are owed.

## The check-up — knowledge only, easy first, no clock, never evidence

The parcel run (kit2d `createParcelRun`), six questions:

1. « Lancer un dé : une issue, c'est… » (« un résultat possible » ; wrong « le nombre de lancers », « la
   probabilité »)
2. « Un événement impossible a pour probabilité… » ($0$ ; wrong $1$, $\dfrac{1}{2}$)
3. « $\dfrac{3}{3}$ vaut… » ($1$ ; wrong $3$, $0$)
4. « $\dfrac{15}{25}$ simplifiée » ($\dfrac{3}{5}$ ; wrong $\dfrac{5}{3}$, $\dfrac{1}{5}$)
5. « $1 - \dfrac{4}{13}$ » ($\dfrac{9}{13}$ ; wrong $\dfrac{3}{13}$, $\dfrac{9}{12}$)
6. « La plus grande : $\dfrac{3}{5}$ ou $\dfrac{7}{11}$ ? » ($\dfrac{7}{11}$ ; wrong $\dfrac{3}{5}$, « elles sont
   égales »)

Topics in the report: « Vocabulaire des probabilités » and « Calculer une probabilité » (4e: names, the lessons are not
built), « Fraction irréductible » and « Calculer avec des fractions » (3e: links).

## The last round

1. **The parcel run — five questions:** « Un dé équilibré à $12$ faces : combien d'issues ? » ($12$ ; wrong $6$,
   $1$) · « $19$ tuiles dont $8$ voyelles : $p(\text{voyelle})$ » ($\dfrac{8}{19}$ ; wrong $\dfrac{8}{11}$,
   $\dfrac{11}{19}$) · « $p(A) = 0{,}3$ : $p(\text{non } A)$ » ($0{,}7$ ; wrong $0{,}3$, $1{,}3$) · « Un dé à $16$
   faces : $p(\text{multiple de } 7)$ » ($\dfrac{2}{16}$ ; wrong $\dfrac{7}{16}$, $\dfrac{2}{7}$) · « Les $4$ tuiles de
   RIRE : les lettres R, I, E sont-elles équiprobables ? » (« non » ; wrong « oui », « chacune une chance sur $3$ »).
2. **The sort — four notebooks**, two trays « issues équiprobables » / « issues non équiprobables »: a balanced
   12-faced die, the face noted (équiprobables) · the die 3 + 2 + 1, the animal noted (non) · a bag of $15$ tiles
   indiscernables au toucher, the tile noted (équiprobables) · the wooden block numbered 1 to 6 (non).
3. **The opening problem as a brevet copy:** « Au défi de la maison des jeunes, Clara tire une tuile au hasard dans un
   sac de $32$ tuiles indiscernables au toucher, dont $13$ voyelles : elle gagne si c'est une consonne. Ewen lance un
   dé équilibré à $20$ faces numérotées de $1$ à $20$ : il gagne s'il obtient au moins $9$. 1) Justifier que les issues
   de chaque expérience sont équiprobables. 2) Calculer la probabilité que Clara gagne. 3) Calculer la probabilité
   qu'Ewen perde, puis qu'il gagne. 4) Qui a le plus de chances de gagner ? Justifier. »

   The scene builds the statement (founder's rule on built exercises): Clara's bag with its $32$ tiles poured on the
   tray (the $13$ vowels labelled, every number of the statement written on its object), Ewen's 20 faces on Elsa's
   ring; he may lay tiles on the rack or flip faces while he writes — the copy never waits for a gesture.

   - « Les tuiles sont [[indiscernables au toucher|de la même couleur|rangées]] »
   - « et le dé est [[équilibré|numéroté|grand]]. »
   - « $p(\text{consonne}) = 1 - \dfrac{13}{32} = \dfrac{[[19]]}{32}$ »
   - « Ewen perd s'il obtient moins de $9$ : $p(\text{Ewen perd}) = \dfrac{[[8]]}{20}$ »
   - « $p(\text{Ewen gagne}) = \dfrac{[[12]]}{20}$ »
   - « Sur $160$ : Clara $\dfrac{[[95]]}{160}$, Ewen $\dfrac{[[96]]}{160}$. »
   - « Conclusion : [[Ewen|Clara|Personne]] a le plus de chances de gagner. »

**End card:** his opening answer beside the proved one, « Ewen : $\dfrac{96}{160}$ contre $\dfrac{95}{160}$ ».

## The numbers — all recomputed

Opening: $32 - 13 = 19$; faces from 9 to 20: $12$, from 1 to 8: $8$; $19 \times 20 = 380 < 12 \times 32 = 384$;
$\dfrac{19}{32} = \dfrac{95}{160} = 0{,}59375$, $\dfrac{12}{20} = \dfrac{96}{160} = 0{,}6$; $19 > 12$.

Place 1: $2 + 2 + 2 = 3 + 2 + 1 = 4 + 1 + 1 = 6$; no equal sharing of 6 faces among 4 animals (with each on at least
one face: only $2 + 2 + 1 + 1$ and $3 + 1 + 1 + 1$); $8 = 4 \times 2$;
predictions $3 + 3 + 2 = 8$ (3 issues, non), $5 \times 2 = 10$ (5, oui), $4 + 4 + 4 = 12$ (3, oui), $5 + 4 + 3 = 12$
(3, non); reverse $12 \div 4 = 3$ ($2 \times 4 = 8$ leaves 4 blank, $4 \times 4 = 16$); block $2 \times 3 = 6$,
$2 \times 5 = 10$, $3 \times 5 = 15$ cm²; tipping angles $\arctan\dfrac{2}{5} \approx 21{,}8° \to 22°$ (on
$2 \times 3$, 5 high), $\arctan\dfrac{3}{2} \approx 56{,}3° \to 56°$ (on $3 \times 5$, 2 high), $\arctan 1 = 45°$
(the real die); BALLON 6 tiles, 5 letters, L twice; copy $4 + 3 + 1 = 8$.

Place 2: MEDIATHEQUE 11 tiles, 5 consonants (M, D, T, H, Q), 6 vowels, 9 different letters ($\dfrac{5}{11}$;
wrongs $\dfrac{5}{6}$, $\dfrac{5}{9}$, $\dfrac{11}{5}$); rack $860 / 11 \approx 78$, $860 / 13 \approx 66$,
$860 / 21 \approx 41$ px; JEUX DE SOCIETE 13 tiles, E 4,
S 1, E or S 5, vowels 7, $7 + 4 = 11$ refused ($\dfrac{4}{13}$, $\dfrac{5}{13}$); DOMINOS $\dfrac{2}{7}$, MOTS CROISES
$\dfrac{3}{11}$, MOTS FLECHES $\dfrac{8}{11}$, MANCALA $\dfrac{3}{7}$; reverse $21 \times \dfrac{3}{7} = 9$,
$\dfrac{9}{21} = \dfrac{3}{7}$; Noam $23 - 9 = 14$; copy $\dfrac{5}{14}$, $\dfrac{2}{14} = \dfrac{1}{7}$.

Place 3: faces under 8: 7, from 8: 13 ($\dfrac{7}{20} + \dfrac{13}{20} = 1$); $1 - 0{,}35 = 0{,}65$,
$0{,}35 = \dfrac{7}{20}$; $\dfrac{19}{20}$; $17 - 6 = 11$; $1 - 0{,}42 = 0{,}58$; reverse $(1 - 0{,}9) \times 20 = 2$,
« au moins 3 », 3 grey faces give $0{,}85$, 1 gives $0{,}95$, 10 gives $0{,}5$; trap: more than 10: 10 faces, less than 10: 9, $10 + 9 = 19$, 10 or less: 10;
Noam $27 - 10 = 17$ (was 23 gems and 7 rubies: « 7 sur 16 » is `probabilite-deux-epreuves`' key
« au moins un la » on its 4-part wheel); copy $5 + 9 + 4 = 18$, $18 - 5 = 13$; ring
$2\pi \times 220 \approx 1382$ px, $\div 100 \approx 13{,}8$ px a tick.

Benches: $12 \div 4 = 3$; $3 + 3 + 6 = 12$; $14 \div 2 = 7$; $\dfrac{3}{4}$ = 3 of 4 or 6 of 8; $20 \div 4 = 5$,
$20 \div 2 = 10$. Check-up: $\dfrac{15}{25} = \dfrac{3}{5}$, $13 - 4 = 9$, $0{,}6 < 0{,}636…$ Last round: $19 - 8 = 11$,
$1 - 0{,}3 = 0{,}7$, multiples of 7 up to 16: 7 and 14; RIRE: 4 tiles, 3 letters, R twice.

**Collisions (D12).** The script compared every fraction the lesson gives as a RIGHT answer with every fraction the bank
writes (`dfrac` and « a/b », raw) and with the chapter's stories (`etendue-d-une-serie`, `histogramme`) as they were on
2026-12-11: none is taken. A teammate's wrong fraction ($\dfrac{5}{6}$ in the window's trap) and simplified ends
($\dfrac{1}{7}$) are not compared. $160$ (the only number ≥ 100) is in neither. Chance meetings of small numbers on a
line of the bank (a 20-faced die and a 7, a 7 and a 3…) are expected: never the same calculation. The six people's names
appear in no file of the chapter's other lessons. `world/story.test.js` must run `collisions()` with
`storiesOf({ unitOf: 'probabilite-une-epreuve' })` again — the two other probability lessons are being redesigned the
same day; a pair that collides at the build is replaced, and the replacement written here.

## The voice

As in the chapter's kit2d lessons: `spoken` on `kit2d/spokenMath.js` (« 13 sur 32 », « 1 moins 7 sur 20 », « p de A »,
« non A »; « 0,35 » is « zéro virgule trente-cinq »); never a question's options; every fixed sentence on screen is a
line; `--count` first, later passes with `--missing`. About 150 lines. Real CC0 recordings: a wooden die rolling on felt
and down a dice tower, tiles poured from a cloth bag and clicked onto a wooden rack, a token flipped, gems in a bag;
one `SOURCES.md`.

## The walk — `apps/web/e2e/games-saturday.mjs`, 1366×768

On the model of `schoolbag-day.mjs`: real mouse gestures (stickers dragged, the net folded, the die flicked, the block
tipped, the bag poured, tiles carried and carried back, the die dropped in the tower, faces flipped, the arcs pulled
apart and pushed back, the decimal arc dragged); a wrong try first in each place, asserting the right value is NOT on
screen and HIS value is; each prediction run then a new case dealt; each copy with one wrong hole, then right; no
formula wider than its card; each bench driven once (a ready case, the trap, a challenge); the map as a teacher and as a
student; a place left by the map says nothing more; the last round and the end card. `SJ_FROM=<place>` starts at a
place, `SJ_NOVOICE=1` skips the waits for the voice; `E2E_RESUME=1` checks the resume tape.

## The files

- World: `apps/web/src/lessons/common/gameworld/gamesSaturday/` (`GamesSaturday.jsx`, `engine.js`, `art.js` — the
  rooms, the dice and their nets, the tiles, the rack, the tower, the ring —, `field.js` — the nets' folding, the rack's
  slots, the ring's arcs and their arithmetic —, `gamesSaturday.css`, `gamesSaturday.test.js`, `labs.js` (the three
  benches), `places/common.js`, `places/atelier.js`, `places/mots.js`, `places/aventure.js`), prefix `sj`, on
  `kit2d/place.js › placeKit` and the gesture library (`docs/reports/GESTURE_LIBRARY_DESIGN.md` once it exists: drag
  and drop onto a slot, fold a net, flick to throw, tip about an edge, pour, carry with snap to the next slot, drag
  along a ruler, drop onto a target, tap to flip, pull apart and push together, drag along a circle).
- Lesson: `world/story.js` (the kit2d STORY), `world/story.test.js`, `world/voice.js`, `deck.js`, `deck.test.js`, the
  pack on `games-saturday`. `practice.js`, `waves.js`, `evidence.js`, `knowledge.js` stay, their texts reworded through
  the blueprint. Today's road (`world/places.js`, `world/yard.js` on `tunable-world`, `places.test.js`) leaves with its
  test once nothing reads it; the kind `chance` of `tunable/` is then read by no lesson of this chapter but
  `probabilite-deux-epreuves` and `frequence-et-probabilite` (check before deleting anything; report it).
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs` (`story: true`).

## The no-copy test (A4, against the chapter)

| Lesson (world) | Unknown → gesture |
| --- | --- |
| `etendue-d-une-serie` (orchard) | the spread / the mean / the median → crates, a ribbon, levelled stacks |
| `histogramme` (schoolbags) | the class / the bars / a group's share → a token carried over a column, a strip cut, a frame slid |
| **here, place 1** | the list of outcomes and their equal chances → stickers on a die's net, folded, flicked; a block tipped |
| **here, place 2** | favourable over possible → a bag poured, tiles carried onto a rack graduated 0–1 |
| **here, place 3** | the contrary → a die dropped in a tower, faces flipped on a ring, two arcs rebuilt into the whole |

No two rows share (unknown, gesture). The old road's wheel of colours, duck pond and wheel of stars are gone.

## The proofs built with pieces

- A die's net: the faces of one drawing grouped in a column ARE its chances (3 faces against 1).
- Six faces cannot be shared equally among four animals: every sharing tried is shown unequal.
- The rack: a tile is $\dfrac{1}{n}$ of the rack; five tiles of eleven stop the mark at $\dfrac{5}{11}$; a full rack is
  $1$, an empty one $0$; an E cannot be laid twice.
- The ring: the grey arc and the blue arc, pulled apart and pushed back, make the whole die again: $p(A) + p(\text{non }
  A) = 1$; a forgotten face leaves a gap.

## The risks

1. **Folding a net and flicking a die** are the hardest animations: the fold must keep each sticker on its face (a test
   maps net squares to cube faces for the cross, the octahedron's eight triangles, and the 10- and 12-faced dice of
   PRÉVOIR, which are never folded: they are shown as their faces in a row, said « le patron »).
2. **The block's trap must not become frequency:** it is argued by its faces' areas and by one tip of the hand, never by
   counting many throws (that is `frequence-et-probabilite`).
3. **The rack at 21 slots** (the reverse question) is 40 px a slot: the tiles shrink to fit; the edge's labels are
   only $0$, $\dfrac{1}{2}$, $1$ and his mark.
4. **Words:** « équiprobables » must not appear before place 1's DIRE 1; « favorables / possibles » and $p(A)$ before
   place 2's DIRE 1; « contraire » before place 3's DIRE 1 (a unit test reads the texts in order).
5. **The opening is tight** ($95$ against $96$ over $160$): the copy's last line must say « le plus de chances », and the
   decimals $0{,}59375$ and $0{,}6$ are said by Zéro after the copy, never asked.
6. **The two other probability lessons** of the chapter are being redesigned now: if one of them takes dice, tiles or
   a role-play table, its gestures must differ (a stage that could be moved into it by changing nouns fails A4).
7. Usual gaps of the kit2d worlds: no repair card; « Mon labo » keeps the lesson's earlier atelier; about 150 clips to
   generate.
