/**
 * « Révision » of lesson `mettre-un-probleme-en-equation` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md
 * §4): three stops, one per key of the lesson (`world/yard.js › K`: traduire, résoudre, vérifier), each in the same
 * rhythm — the rule, a subject as on the brevet, a trap, « à toi ». Hand-written: contexts and numbers of its own (a
 * club's balls, two gardeners, a crêpe sale, a cinema's prices, a florist's bouquets — none is the world's recyclerie,
 * none a textbook's). Every number is re-computed by `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'traduire',
      name: 'Traduire',
      title: 'Mettre un problème en équation',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment met-on un problème en équation ?',
          body: [
            'On choisit l’inconnue et on la nomme par une lettre, avec son unité : $x$ le prix d’un ballon, en euros.',
            'On écrit chacune des deux quantités égales avec $x$, puis on écrit l’égalité : c’est l’équation.',
          ],
          formula: '$7x + 4 = 3x + 24$',
        },
        {
          kind: 'brevet',
          ask: [
            'Malik plante 6 rangs identiques de salades, puis 9 salades à part. Inès plante 4 rangs identiques, puis 47 salades à part. Ils ont planté autant de salades.',
            '1) On note $x$ le nombre de salades d’un rang. Exprime le nombre de salades de chacun.',
            '2) Écris l’équation qui traduit l’énoncé.',
            '3) Combien de salades compte un rang ?',
          ],
          lines: [
            '1) Malik : $6x + 9$ ; Inès : $4x + 47$.',
            '2) $6x + 9 = 4x + 47$',
            '3) $2x = 38$, donc $x = 19$.',
            'Un rang compte 19 salades.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Le triple de la somme de $x$ et 4 s’écrit $3x + 4$. »',
          why: [
            'Non : le triple porte sur toute la somme, il faut des parenthèses.',
            'Le triple de la somme de $x$ et 4 s’écrit $3(x + 4)$, soit $3x + 12$.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'On note $x$ le prix d’un stylo, en euros. Cinq stylos et un cahier à 3 € coûtent 28 €.',
            'L’équation s’écrit $\\ldots x + 3 = 28$ : quel nombre manque ?',
          ],
          before: 'Il manque',
          answer: 5,
          wrong: [
            { is: 6, why: 'Le cahier n’est pas un stylo : son prix est le 3, pas un $x$ de plus.' },
            { is: 28, why: '28, c’est le prix de tout l’achat : il est déjà de l’autre côté.' },
          ],
          miss: 'Pas encore. Compte les objets dont le prix est $x$.',
          ok: 'Cinq stylos, chacun à $x$ euros.',
          done: '$5x + 3 = 28$',
        },
      ],
    },
    {
      id: 'resoudre',
      name: 'Résoudre',
      title: 'La même opération sur les deux membres',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment résout-on une équation du premier degré ?',
          body: [
            'On développe s’il y a des parenthèses, puis on fait la même opération sur les deux membres : ajouter ou retirer le même nombre, le même nombre de $x$.',
            'Les $x$ d’un côté, les nombres de l’autre : on divise enfin les deux membres par le nombre de $x$.',
          ],
          formula: '$7x + 4 = 3x + 24 \\iff 4x = 20 \\iff x = 5$',
        },
        {
          kind: 'brevet',
          ask: [
            'Deux classes vendent des crêpes. La première vend 5 paquets de $x$ crêpes, mais 3 crêpes de chaque paquet sont ratées. La seconde vend 2 paquets de $x$ crêpes et 42 crêpes à part. Elles vendent autant de bonnes crêpes.',
            '1) Justifie que $5(x - 3) = 2x + 42$.',
            '2) Résous cette équation.',
            '3) Combien de crêpes la première classe vend-elle ?',
          ],
          lines: [
            '1) Un paquet compte $x - 3$ bonnes crêpes : $5(x - 3)$ ; la seconde vend $2x + 42$ crêpes.',
            '2) $5x - 15 = 2x + 42$, $3x = 57$, donc $x = 19$.',
            '3) $5 \\times (19 - 3) = 80$',
            'La première classe vend 80 bonnes crêpes.',
          ],
        },
        {
          kind: 'trap',
          ask: '« De $4x + 7 = x + 19$, on obtient $4x = x + 26$. »',
          why: [
            'Non : on a retiré 7 à gauche, mais ajouté 7 à droite.',
            'On retire 7 aux deux membres : $4x = x + 12$.',
          ],
        },
        {
          kind: 'type',
          ask: ['Résous l’équation $6x - 3 = 2x + 89$.'],
          before: '$x =$',
          answer: 23,
          wrong: [
            { is: 92, why: '$4x = 92$ : il reste à diviser les deux membres par 4.' },
            { is: 21.5, why: 'Pour faire partir le $-3$, on ajoute 3 aux deux membres.' },
          ],
          miss: 'Pas encore. Regroupe les $x$ à gauche et les nombres à droite.',
          ok: 'Quatre $x$ font 92 : un $x$ en fait 23.',
          done: '$4x = 92$, donc $x = 23$.',
        },
      ],
    },
    {
      id: 'verifier',
      name: 'Vérifier',
      title: 'Vérifier, puis répondre à la question',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment vérifie-t-on une solution, et que répond-on ?',
          body: [
            'On calcule chaque membre avec la valeur : s’ils donnent le même nombre, la valeur est solution.',
            'On répond ensuite à la question posée, avec son unité, et on vérifie que la réponse a un sens.',
          ],
          formula: '$7 \\times 5 + 4 = 39 \\quad 3 \\times 5 + 24 = 39$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un cinéma propose deux tarifs : 11 € la séance, ou une carte à 42 € puis 5 € la séance. On note $n$ le nombre de séances.',
            '1) Vérifie que $n = 7$ est solution de $11n = 5n + 42$.',
            '2) Que signifie cette solution pour le spectateur ?',
            '3) Pour 8 séances, quel tarif est le moins cher ?',
          ],
          lines: [
            '1) $11 \\times 7 = 77$ et $5 \\times 7 + 42 = 77$ : les deux membres sont égaux.',
            '2) Pour 7 séances, les deux tarifs coûtent 77 €.',
            '3) $11 \\times 8 = 88$ et $5 \\times 8 + 42 = 82$',
            'Pour 8 séances, la carte est moins chère : 82 € au lieu de 88 €.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Des cars de 50 places pour 175 élèves : $50n = 175$, donc il faut $n = 3{,}5$ cars. »',
          why: [
            'Non : un nombre de cars est entier, 3,5 cars n’a pas de sens.',
            'Avec 3 cars, 25 élèves restent sur le trottoir : il faut 4 cars.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Un fleuriste fait des bouquets de 8 roses : il lui en reste 3. Avec des bouquets de 10 roses, il lui en manque 7. On note $n$ le nombre de bouquets : $8n + 3 = 10n - 7$.',
            'Combien le fleuriste a-t-il de roses ?',
          ],
          before: 'Il a',
          answer: 43,
          wrong: [
            { is: 5, why: '5, c’est le nombre de bouquets : on demande des roses.' },
            { is: 40, why: 'Les 3 roses qui restent comptent aussi.' },
          ],
          miss: 'Pas encore. Trouve $n$, puis calcule un membre avec cette valeur.',
          ok: 'Les deux membres valent 43 : le fleuriste a 43 roses.',
          done: '$8 \\times 5 + 3 = 43$ et $10 \\times 5 - 7 = 43$',
        },
      ],
    },
  ],
};
