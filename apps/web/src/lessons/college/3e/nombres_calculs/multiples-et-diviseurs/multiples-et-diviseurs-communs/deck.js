/**
 * « Révision » of lesson `multiples-et-diviseurs-communs` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4):
 * four stops, one per key of the lesson (`world/keys.js › K`), each in the same rhythm — the rule, a subject as on the
 * brevet, a trap, « à toi ». Hand-written: contexts and numbers of its own (two runners on a track, a tiler's square,
 * two river shuttles, the watchers of a mountain hut, fountains, lighthouses, a riding club's horses — none is the
 * world's museum, none a textbook's). Every number is re-computed by `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'pilier-commun',
      name: 'Multiples',
      title: 'Multiples communs',
      cards: [
        {
          kind: 'rule',
          ask: 'Qu’est-ce que le plus petit multiple commun de deux nombres ?',
          body: [
            'Un multiple commun de deux nombres est un multiple de chacun des deux.',
            'Le plus petit d’entre eux, après 0, est leur plus petit multiple commun.',
          ],
          formula: '$30 = 6 \\times 5$ et $30 = 10 \\times 3$',
        },
        {
          kind: 'brevet',
          ask: [
            'Sur une piste, Léo fait un tour en 9 minutes et Inès en 12 minutes. Ils partent ensemble de la ligne.',
            '1) Écris les multiples de 9 jusqu’à 45.',
            '2) Après combien de minutes repasseront-ils ensemble sur la ligne pour la première fois ? Justifie.',
            '3) Combien de tours chacun aura-t-il faits ?',
          ],
          lines: [
            '1) Multiples de 9 : 9 ; 18 ; 27 ; 36 ; 45.',
            '2) 9, 18 et 27 ne sont pas des multiples de 12 ; $36 = 12 \\times 3$.',
            '3) $36 \\div 9 = 4$ et $36 \\div 12 = 3$',
            'Après 36 minutes : Léo a fait 4 tours, Inès 3 tours.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Le plus petit multiple commun de 4 et 6 est $4 \\times 6 = 24$. »',
          why: [
            'Non : 24 est un multiple commun de 4 et 6, mais pas le plus petit.',
            '$12 = 4 \\times 3$ et $12 = 6 \\times 2$ : le plus petit multiple commun de 4 et 6 est 12.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Dans un parc, une fontaine jaillit toutes les 10 minutes, une autre toutes les 15 minutes. Elles viennent de jaillir ensemble.',
            'Dans combien de minutes jailliront-elles de nouveau ensemble ?',
          ],
          before: 'Dans (minutes)',
          answer: 30,
          wrong: [
            { is: 150, why: 'C’est le produit : un multiple commun, mais pas le plus petit.' },
            { is: 5, why: '5 divise 10 et 15 : c’est un diviseur commun, pas un multiple commun.' },
            { is: 60, why: '60 est un multiple commun, mais il en existe un plus petit.' },
          ],
          miss: 'Pas encore. Écris les multiples de 15 et garde le premier qui est aussi un multiple de 10.',
          ok: '$30 = 10 \\times 3$ et $30 = 15 \\times 2$',
          done: 'Elles jailliront ensemble dans 30 minutes.',
        },
      ],
    },
    {
      id: 'ppcm-facteurs',
      name: 'Facteurs',
      title: 'Le plus petit multiple commun par les facteurs premiers',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment trouve-t-on le plus petit multiple commun avec les décompositions en facteurs premiers ?',
          body: [
            'On décompose les deux nombres en produits de facteurs premiers.',
            'On prend tous les facteurs premiers, chacun avec le plus grand des deux exposants.',
          ],
          formula: '$2^3 \\times 3^2 = 72$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un carreleur couvre un carré, sans couper, avec des carreaux de 18 cm sur 30 cm posés dans le même sens. On donne $18 = 2 \\times 3^2$ et $30 = 2 \\times 3 \\times 5$.',
            '1) Écris le plus petit multiple commun de 18 et 30 en produit de facteurs premiers.',
            '2) Calcule-le : c’est le côté du plus petit carré possible.',
            '3) Combien de carreaux faut-il pour ce carré ?',
          ],
          lines: [
            '1) Tous les facteurs, chacun avec son plus grand exposant : $2 \\times 3^2 \\times 5$',
            '2) $2 \\times 3^2 \\times 5 = 90$',
            '3) $90 \\div 18 = 5$ et $90 \\div 30 = 3$, soit $5 \\times 3 = 15$',
            'Le plus petit carré a 90 cm de côté ; il faut 15 carreaux.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Le plus petit multiple commun de $2^3 \\times 5$ et $2^2 \\times 3$ est $2^2 \\times 3 \\times 5$. »',
          why: [
            'Non : pour le facteur 2, c’est le plus petit exposant qui a été gardé.',
            '$2^2 \\times 3 \\times 5 = 60$ n’est pas un multiple de $2^3 \\times 5 = 40$ ; il faut $2^3 \\times 3 \\times 5 = 120$.',
          ],
        },
        {
          kind: 'type',
          ask: [
            '$A = 2^2 \\times 3^2$ et $B = 2 \\times 3 \\times 7$.',
            'Quel est le plus petit multiple commun de A et B ?',
          ],
          before: 'Il vaut',
          answer: 252,
          wrong: [
            { is: 6, why: '6 divise A et B : c’est un diviseur commun, pas un multiple commun.' },
            { is: 1512, why: 'C’est le produit de A et B : chaque facteur commun y est compté deux fois.' },
            { is: 36, why: '7 est un facteur de B : il manque.' },
          ],
          miss: 'Pas encore. Prends tous les facteurs premiers, chacun avec son plus grand exposant.',
          ok: 'Les facteurs sont 2, 3 et 7, avec leurs plus grands exposants.',
          done: '$2^2 \\times 3^2 \\times 7 = 252$',
        },
      ],
    },
    {
      id: 'traduire-rendez-vous',
      name: 'Rendez-vous',
      title: 'Rendez-vous : une durée, des tours',
      cards: [
        {
          kind: 'rule',
          ask: 'Deux rythmes partent ensemble : quand se retrouvent-ils, et combien de fois chacun a-t-il recommencé ?',
          body: [
            'Ils se retrouvent pour la première fois au bout de leur plus petit multiple commun.',
            'Chacun a recommencé ce nombre divisé par sa propre période : on répond par une durée ou par un nombre de tours, selon la question.',
          ],
          formula: '$60 \\div 12 = 5$',
        },
        {
          kind: 'brevet',
          ask: [
            'Deux navettes partent ensemble d’un ponton à 9 h. L’une y revient toutes les 20 minutes, l’autre toutes les 25 minutes.',
            '1) Décompose 20 et 25 en produits de facteurs premiers.',
            '2) À quelle heure se retrouveront-elles au ponton pour la première fois ? Justifie.',
            '3) Combien d’allers-retours chacune aura-t-elle faits ?',
          ],
          lines: [
            '1) $20 = 2^2 \\times 5$ et $25 = 5^2$',
            '2) Le plus petit multiple commun est $2^2 \\times 5^2 = 100$ : 100 minutes, soit 1 h 40 min.',
            '3) $100 \\div 20 = 5$ et $100 \\div 25 = 4$',
            'Elles se retrouvent à 10 h 40 ; l’une a fait 5 allers-retours, l’autre 4.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Une sonnerie toutes les 4 minutes et une autre toutes les 6 minutes se retrouvent après 12 minutes : chacune a sonné 12 fois. »',
          why: [
            'Non : 12 compte des minutes, pas des sonneries.',
            '$12 \\div 4 = 3$ et $12 \\div 6 = 2$ : la première a sonné 3 fois, la seconde 2 fois.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Un phare lance un éclat toutes les 8 secondes, un autre toutes les 12 secondes. Ils viennent de briller ensemble.',
            'Combien d’éclats le premier aura-t-il lancés quand ils brilleront de nouveau ensemble ?',
          ],
          before: 'Éclats du premier :',
          answer: 3,
          wrong: [
            { is: 24, why: '24 compte des secondes, pas des éclats.' },
            { is: 2, why: 'Avec 2 éclats du premier, 16 secondes ont passé : 16 n’est pas un multiple de 12.' },
            { is: 12, why: '12 éclats du premier font 96 secondes : ils se sont déjà retrouvés avant.' },
          ],
          miss: 'Pas encore. Cherche quand ils se retrouvent, puis divise par la période du premier.',
          ok: '$24 = 8 \\times 3$ et $24 = 12 \\times 2$ : ils se retrouvent après 24 secondes.',
          done: '3 éclats en 24 secondes.',
        },
      ],
    },
    {
      id: 'cinq-equipes',
      name: 'Cycles',
      title: 'Plusieurs rythmes : compter depuis le jour 1',
      cards: [
        {
          kind: 'rule',
          ask: 'Un jour d’activité puis $x$ jours de repos : quand tous se retrouvent-ils ?',
          body: [
            'Un jour d’activité puis $x$ jours de repos font un cycle de $x + 1$ jours.',
            'Partis ensemble le jour 1, ils se retrouvent le jour 1 + le plus petit multiple commun de leurs cycles.',
          ],
          formula: '$1 + 12 = 13$',
        },
        {
          kind: 'brevet',
          ask: [
            'Dans un refuge, trois veilleurs font une nuit de veille puis se reposent : Hugo 2 nuits, Nina 3 nuits, Paul 5 nuits. Tous trois ont veillé la nuit 1.',
            '1) Tous les combien de nuits chacun veille-t-il ?',
            '2) Quel est le plus petit multiple commun de ces trois cycles ? Justifie.',
            '3) Quelle est la prochaine nuit où ils veillent tous les trois ?',
          ],
          lines: [
            '1) $1 + 2 = 3$, $1 + 3 = 4$ et $1 + 5 = 6$ : toutes les 3, 4 et 6 nuits.',
            '2) Multiples de 6 : 6 ; 12. $12 = 3 \\times 4$ et $12 = 4 \\times 3$ : c’est 12.',
            '3) $1 + 12 = 13$',
            'Ils veillent tous les trois la nuit 13.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Des cycles de 4 et 6 jours partis ensemble le jour 1 se retrouvent le jour 12. »',
          why: ['Non : les 12 jours se comptent après le jour 1.', 'Ils se retrouvent le jour $1 + 12 = 13$.'],
        },
        {
          kind: 'type',
          ask: [
            'Au club équestre, un cheval sort 1 jour puis se repose 4 jours ; un autre sort 1 jour puis se repose 5 jours. Ils sont sortis ensemble le jour 1.',
            'Quel jour sortiront-ils de nouveau ensemble ?',
          ],
          before: 'Le jour',
          answer: 31,
          wrong: [
            { is: 30, why: 'Le jour 30 vient 29 jours après le jour 1 : 29 n’est pas un multiple des cycles.' },
            { is: 21, why: 'Les repos 4 et 5 ont été pris pour des cycles : un cycle compte aussi le jour de sortie.' },
            { is: 20, why: '20 est un multiple des repos 4 et 5 : un cycle compte aussi le jour de sortie.' },
          ],
          miss: 'Pas encore. Un cycle compte le jour de sortie et les jours de repos ; puis on compte depuis le jour 1.',
          ok: 'Des cycles de 5 et 6 jours : leur plus petit multiple commun est 30.',
          done: 'Le jour $1 + 30 = 31$',
        },
      ],
    },
  ],
};
