/**
 * « Révision » of lesson `boucles-et-conditions` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4): four
 * stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap, « à toi ».
 * Hand-written: contexts and numbers of its own (a rain tank, a building site's light, a bag of marbles, a cup
 * dispenser — none is the world's, none the bank's, none a textbook's). Every number is re-computed by `deck.test.js`
 * of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'jusqua',
      name: 'Répéter jusqu’à',
      title: 'Répéter jusqu’à une condition',
      cards: [
        {
          kind: 'rule',
          ask: 'Quand la boucle « répéter jusqu’à » s’arrête-t-elle ?',
          body: [
            'Elle teste sa condition AVANT chaque tour : si la condition n’est pas vraie, elle fait un tour.',
            'Elle s’arrête dès que la condition est vraie. Vraie au départ : aucun tour.',
          ],
          formula: '$\\text{test} \\to \\text{tour} \\to \\text{test} \\to \\ldots \\to \\text{vraie : fin}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une cuve de pluie : mettre v à 20 ; répéter jusqu’à v > 100 [ajouter 15 à v].',
            '1) Écris les valeurs successives de v.',
            '2) Combien de tours fait la boucle ? Que vaut v à la fin ?',
            '3) Avec « jusqu’à v = 100 », la boucle s’arrête-t-elle ?',
          ],
          lines: [
            '1) $20 ; 35 ; 50 ; 65 ; 80 ; 95 ; 110$',
            '2) $6$ tours ; v vaut $110$ à la fin',
            '3) Non : v saute de $95$ à $110$, il ne vaut jamais $100$',
            'On écrit la suite des valeurs avant de compter les tours.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Ma variable augmente à chaque tour : « répéter jusqu’à n = 30 » finira bien par s’arrêter. »',
          why: [
            'Pas forcément : si n saute par-dessus $30$, la condition n’est jamais vraie.',
            'Avec « > » ou « ≥ », la boucle s’arrête même quand la valeur est sautée.',
          ],
        },
        {
          kind: 'type',
          ask: ['mettre t à 5 ; répéter jusqu’à t > 45 [ajouter 6 à t].', 'Combien de tours fait la boucle ?'],
          before: 'tours :',
          answer: 7,
          wrong: [
            { is: 8, why: 'Tu as compté le dernier test comme un tour : quand t dépasse 45, la boucle s’arrête.' },
            { is: 6, why: 'Tu as oublié le premier tour, fait avec la valeur de départ.' },
            { is: 47, why: 'C’est la valeur de t à la fin, pas le nombre de tours.' },
          ],
          miss: 'Pas encore. Écris les valeurs de t : 5, 11, 17…',
          ok: 'Sept valeurs font un tour ; la huitième arrête la boucle.',
          done: '$5 ; 11 ; \\ldots ; 41$ puis $47 > 45$ : $7$ tours',
        },
      ],
    },
    {
      id: 'si',
      name: 'Boucle et « si »',
      title: 'Combiner boucles et instructions conditionnelles',
      cards: [
        {
          kind: 'rule',
          ask: 'Où placer un « si » qui doit être testé souvent ?',
          body: [
            'Un « si » placé dans une boucle est testé à chaque tour ; placé après, une seule fois.',
            'Une boucle dans une boucle fait tous ses tours à chaque tour de la boucle qui la contient.',
          ],
          formula: '$\\text{répéter } a \\text{ fois [répéter } b \\text{ fois]} : a \\times b \\text{ tours}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Le feu clignotant d’un chantier : mettre c à 0 ; répéter 10 fois [ajouter 1 à c ; si c > 3 alors mettre c à 1].',
            '1) Que vaut c après 5 tours ?',
            '2) Que vaut c à la fin ?',
            '3) Combien de fois c a-t-il été remis à 1 ?',
          ],
          lines: [
            '1) $1 ; 2 ; 3 ; 1 ; 2$ : c vaut $2$',
            '2) $1 ; 2 ; 3 ; 1 ; 2 ; 3 ; 1 ; 2 ; 3 ; 1$ : c vaut $1$',
            '3) Aux tours $4$, $7$ et $10$ : $3$ fois',
            'Le « si » est dans la boucle : il est testé à chacun des dix tours.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Je mets le « si » après la boucle : il remettra c à 1 chaque fois qu’il dépasse 3. »',
          why: [
            'Non : après la boucle, le « si » n’est testé qu’une fois, à la fin.',
            'Pendant les dix tours, rien ne remet c à 1 : il monte jusqu’à $10$.',
          ],
        },
        {
          kind: 'type',
          ask: ['répéter 7 fois [répéter 9 fois [planter un bulbe]].', 'Combien de bulbes sont plantés ?'],
          before: 'bulbes :',
          answer: 63,
          wrong: [
            {
              is: 16,
              why: 'Tu as ajouté les deux nombres de tours : la boucle intérieure fait ses tours à chaque tour.',
            },
            { is: 9, why: 'Tu as compté la boucle intérieure une seule fois.' },
            { is: 7, why: 'Tu as compté les tours de la boucle extérieure seulement.' },
          ],
          miss: 'Pas encore. À chaque tour de la grande boucle, la petite fait tous ses tours.',
          ok: 'Sept fois neuf bulbes.',
          done: '$7 \\times 9 = 63$ bulbes',
        },
      ],
    },
    {
      id: 'simul',
      name: 'Le compteur',
      title: 'Simuler une expérience et compter ses issues',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment compter les issues d’une expérience simulée ?',
          body: [
            'Un nombre aléatoire choisit l’issue ; la condition a la probabilité de l’issue.',
            'Le compteur est mis à 0 AVANT la boucle et augmente de 1 dans le « si ».',
          ],
          formula: '$\\dfrac{\\text{compteur}}{\\text{nombre de tours}} \\approx \\text{probabilité}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un sachet contient 10 billes, dont 3 vertes. On simule 700 tirages avec remise : si nombre aléatoire entre 1 et 10 ≤ 3 alors ajouter 1 à vertes.',
            '1) Quelle est la probabilité de tirer une bille verte ?',
            '2) Vers quelle valeur le compteur vertes tend-il, à peu près ?',
            '3) Où place-t-on « mettre vertes à 0 » ?',
          ],
          lines: [
            '1) $\\dfrac{3}{10} = 0{,}3$',
            '2) $700 \\times 0{,}3 = 210$ environ',
            '3) Avant la boucle',
            'Sur beaucoup de tirages, la fréquence des vertes se rapproche de $0{,}3$.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Je mets « mettre vertes à 0 » dans la boucle, pour être sûr qu’il parte de 0. »',
          why: [
            'Il repartirait de 0 à chaque tirage : à la fin, il vaut 0 ou 1.',
            'On le met à 0 une seule fois, avant la boucle.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'répéter 400 fois [si nombre aléatoire entre 1 et 8 ≤ 6 alors ajouter 1 à n].',
            'Vers quelle valeur n tend-il, à peu près ?',
          ],
          before: 'environ :',
          answer: 300,
          wrong: [
            { is: 50, why: 'Tu as compté une seule issue : six nombres sur huit conviennent.' },
            { is: 2400, why: 'Tu as multiplié par 6 sans diviser par 8.' },
            { is: 100, why: 'Ce sont les nombres 7 et 8, ceux qui ne conviennent pas.' },
          ],
          miss: 'Pas encore. Quelle est la probabilité de « ≤ 6 » sur les nombres de 1 à 8 ?',
          ok: 'Six chances sur huit, sur quatre cents tours.',
          done: '$400 \\times \\dfrac{6}{8} = 300$',
        },
      ],
    },
    {
      id: 'teste',
      name: 'La trace',
      title: 'Tester un programme et le corriger',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment trouver l’instruction fautive ?',
          body: [
            'Je teste sur un cas dont je connais le résultat, et je le déroule pas à pas : la trace.',
            'À la première ligne qui s’écarte, je change UNE instruction, puis je reteste.',
          ],
          formula: '$\\text{cas connu} \\to \\text{trace} \\to \\text{une instruction} \\to \\text{nouveau test}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un distributeur a 6 gobelets : mettre g à 12 ; répéter jusqu’à g < 0 [donner un gobelet ; ajouter −2 à g].',
            '1) Écris les valeurs de g testées.',
            '2) Combien de fois le distributeur donne-t-il ? Que se passe-t-il au dernier don ?',
            '3) Corrige la condition : combien de gobelets sont donnés ?',
          ],
          lines: [
            '1) $12 ; 10 ; 8 ; 6 ; 4 ; 2 ; 0$ puis $-2$',
            '2) $7$ fois : le septième don se fait à vide',
            '3) Avec « jusqu’à g = 0 » : $6$ gobelets',
            'Une seule instruction changée : la condition.',
          ],
        },
        {
          kind: 'trap',
          ask: '« J’ai changé le départ ET la condition : le distributeur ne donne plus à vide, c’est corrigé. »',
          why: [
            'Peut-être, mais on ne sait plus quelle instruction était fautive.',
            'Une instruction à la fois, puis un nouveau test.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Une trace se termine par « n = 0, « n < 0 » n’est pas vraie, un tour de plus ». Quelle instruction changer ?',
          options: ['la condition de la boucle', 'la valeur de départ', 'le pas', 'tout le programme'],
          correct: 0,
          wrong: {
            1: 'Le départ est juste : c’est le test sur 0 qui laisse passer un tour.',
            2: 'Le pas est juste : n baisse bien de 1 à chaque tour.',
            3: 'On change une seule instruction, celle de la ligne qui s’écarte.',
          },
          ok: 'La condition laisse passer le tour où n vaut 0 : « n = 0 » l’arrête.',
        },
      ],
    },
  ],
};
