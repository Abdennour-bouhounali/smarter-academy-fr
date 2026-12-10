# 2D design — `prouver-avec-le-calcul-litteral` on its own world « La soirée des talents » (`talent-show`)

This is the design page of the 3e lesson « Prouver avec des lettres : programmes de calcul ». It is the fourth lesson
of chapter 2 « Développer et factoriser ». The lesson is rebuilt to `GAME_WORLD.md` §0, at the level of the prototype
« Ligne Express ».

**Status:** built 2026-12-10 (`gameworld/talentShow/`, GAME_WORLD.md « La soirée des talents »), not played by the owner. Where this page and the code differ, the code is right.

## The brief — each skill and where it is taught

| Skill | Where | As |
|---|---|---|
| P1 — translate a programme of calculation into an expression | « Les coulisses » | STAGE (module 1, window `machine`) |
| the brackets: « multiply THE RESULT » multiplies the whole tray | « Les coulisses », the tray copied | BEAT |
| P2 — prove two programmes always agree: develop, then reduce | « La répétition » | STAGE (module 2, window `preuve`) |
| tests that agree prove nothing | « La répétition » (two numbers agree before the proof) and « Le défi de Léa » | BEAT in each |
| P3 — refute a general claim by one counter-example | « Le défi de Léa » | STAGE (module 3, window `contre-exemple`) |
| P4 — prove a property of consecutive integers with a letter | « Le grand final » | STAGE (module 4, window `entiers`) |
| choose the letter well (the middle seat n: n − 1, n, n + 1) | « Le grand final » | BEAT |
| check-up: a programme with numbers, reducing, single and double distributivity | the parcel run | kit2d `createParcelRun` |

Four skills, four places. Each learning point has its own gesture.

## The story — logical, its own

Friday evening, the collège holds its talent show. Inès, in 3e, performs number tricks, and Zéro is her stage
assistant. Before the show, they rehearse in the theatre.

A spectator writes a secret number on a card and seals it in an ENVELOPE. Nobody on stage knows it. That envelope is
the letter x: a number, but not known yet. Loose number CARDS are the known numbers.

### « Les coulisses »

Inès's first trick: « Choisis un nombre, ajoute 5, multiplie le résultat par 2, enlève 10, divise par 2 : je retrouve
ton nombre. »

The envelope lies on a TRAY. Zéro follows the programme with the pieces:

1. He puts 5 cards on the tray: x + 5.
2. « Multiplie le résultat par 2 »: he copies the WHOLE tray, 2(x + 5) = 2x + 10. If he copies the envelope alone, his
   tray is told as his: 2x + 5, the classic missing bracket.
3. He takes 10 cards away: 2x.
4. He splits the tray into two equal halves: x. The envelope comes back alone, whatever is inside.

After each step he chooses the expression the tray shows. Then comes a second programme, which he only reads: he picks
its expression among dealt ones, and a misplaced bracket is told by HIS expression.

### « La répétition »

Two friends wrote two versions of the trick.

- Programme A: « ajoute 2, multiplie le résultat par le nombre choisi augmenté de 3 », that is (x + 2)(x + 3).
- Programme B: « élève au carré, ajoute 5 fois le nombre, ajoute 6 », that is x² + 5x + 6.

He first tries two numbers on the two boards, and they agree: both give 12 for 1, both give 42 for 4. Inès: « Deux
essais ne prouvent rien : le public peut choisir n’importe quel nombre. »

Then come her magic ROPES:

- He ties a rope from each term of the first bracket to each term of the second: four ropes. A rope tied twice, or a
  term left without its two ropes, is told as his.
- Each rope drops its product card: x², 3x, 2x, 6.
- He gathers the like cards into the same pile: 3x and 2x make 5x.

So A = x² + 5x + 6 = B, for every number. A second pair has a minus sign: (x − 1)(x + 4) and x² + 3x − 4.

### « Le défi de Léa »

Léa, in the audience, says her trick always works too: « Pour tout nombre x, x² + 10 et 7x donnent le même
résultat. »

He feeds number cards into her two machines. 2 gives 14 and 14; 5 gives 35 and 35. « Tu vois ! »

- A number where the two agree is told by its own values: « avec 2, les deux donnent 14 : ça ne prouve rien ».
- He must find ONE number where they differ. One counter-example is enough: Léa is wrong.

Then comes Tom's claim, « 2x et x + 7, c’est pareil », which is true only for 7. He refutes it with a card of his
choice.

### « Le grand final »

The seats of a row are numbered one after another. Three spectators sitting side by side add their seat numbers. Inès
announces at once that the sum is a multiple of 3, and names the middle seat.

With the pieces:

- The first seat is an envelope n, the next is n + 1 (an envelope and one card), the next is n + 2.
- He regroups them into three identical piles, each envelope taking one card: 3 × (n + 1). That is always a multiple of
  3, and divided by 3 it gives the middle seat.
- The same trick, named from the middle seat: n − 1, n, n + 1. The cards cancel and 3n comes at once: choosing the
  letter well shortens the proof.
- A last beat: the seat numbers of two neighbours always add up to an odd number, 2n + 1.

### The opening question

Inès: « Choisis un nombre. Ajoute 4. Multiplie le résultat par le nombre choisi. Retire le carré du nombre choisi.
Divise par 4. Je trouve ton nombre. » Does it always work?

It returns as the brevet copy of the last round: (x + 4) × x − x² = 4x, and divided by 4 it gives x. Yes, for every
number.

## The no-copy test

| Other worlds | Here |
|---|---|
| a cargo bike, a food truck, lifts, an orchard, a comics stand, a cake frame, a gymnasium's tatamis | a theatre, a magician's table, envelopes, number cards, a tray, ropes, numbered seats |
| the chapter's area models (garden plan, tatamis), where a product is a rectangle | a product is a ROPE between two terms; nothing is an area |
| the earlier version of this lesson (the greenhouse's slips, a recipe) | a secret number in an envelope: the letter is a number someone else chose |
| shared, by rule: the ride, the stage start, the parcel run, the fiche, the map, `place.js` | identical, from kit2d |

No two places share a manipulation:

- A: pieces PUT and the tray COPIED;
- B: ropes TIED, then cards GATHERED;
- C: number cards FED to two machines;
- D: cards SHARED out among envelopes.

## The proof built with pieces

- (2(x + 5) − 10) ÷ 2 = x: the tray copied whole, ten cards taken away, the tray split. Only the envelope is left.
- (x + 2)(x + 3) = x² + 5x + 6: four ropes, four product cards, two of them in one pile.
- n + (n + 1) + (n + 2) = 3(n + 1): three envelopes and three cards, shared into three identical piles.
- (n − 1) + n + (n + 1) = 3n: the card taken away and the card added cancel.

## Gestures — magnetic, his own value

- Every drop is magnetic (`carry`): a card snaps to the tray, a rope's end to a term, a product card to a pile.
- A wrong gesture is told by what HE made: « Tu as copié l’enveloppe seule : ton plateau montre 2x + 5 », « Ce terme
  n’a qu’une corde ».
- A number that agrees is told by its values. A new case comes only after his miss is said.
- The right answer is never shown (rule 12).
- Numbers are typed, with their sign. The longest answer is « −4 », 2 key presses.

## The checklist (GAME_WORLD.md §0) — to walk when built

- full width, no scroll at 1366×768, no text under 12 px;
- light consoles, a pale theatre;
- every gesture with the real mouse, each with a wrong try first where one exists;
- the teacher's map opens every stage;
- the former world kept at `?monde=reglable`;
- KaTeX for every symbol;
- every number of the story re-computed by `world/story.test.js`;
- choices dealt anew, numbers typed;
- the opening question proved at the end;
- the formula line on top, centred.

## Gaps

- the atelier in « Mon labo » stays the lesson's earlier one;
- « Espace brevet » serves the lesson's earlier bank of 50 sheets, unchanged.
