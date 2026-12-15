/**
 * « Révision » of lesson `scripts-en-parallele` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4): three
 * stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap, « à toi ».
 * Hand-written: contexts and numbers of its own (an animated aquarium, a space game, a brick breaker, a drone — none is
 * the world's, none the bank's, none a textbook's). Every number is re-computed by `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'par',
      name: 'En parallèle',
      title: 'Écrire des scripts qui s’exécutent en même temps',
      cards: [
        {
          kind: 'rule',
          ask: 'Que se passe-t-il quand plusieurs scripts commencent par le même événement ?',
          body: [
            'Chaque lutin a ses propres scripts. Tous ceux qui commencent par « quand le drapeau vert est cliqué » démarrent ensemble et se déroulent en même temps.',
            'Pour un instant donné, on calcule où en est chaque script. Rien n’est exécuté après « répéter indéfiniment ».',
          ],
          formula: '$\\text{instant d’arrivée} = \\text{attente} + \\text{durée du glissement}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un aquarium animé : au drapeau vert, le requin glisse de x = −90 à x = 90 en 6 s, puis revient, sans fin. En même temps, le plongeur attend 10 s puis glisse en 2 s.',
            '1) À quel instant le plongeur arrive-t-il ?',
            '2) Où est alors le requin ?',
            '3) Le plongeur attend 15 s : où est le requin à son arrivée ?',
          ],
          lines: [
            '1) $10 + 2 = 12$ s',
            '2) Un aller-retour dure $12$ s : le requin est revenu tout à gauche, en $x = -90$',
            '3) Arrivée à $17$ s ; le requin repart vers la droite depuis $5$ s à $30$ pas par seconde : $-90 + 150 = 60$',
            'Chaque script avance en même temps : on calcule l’instant, puis la position.',
          ],
        },
        {
          kind: 'trap',
          ask: '« J’ai mis les blocs du plongeur sous ceux du requin, dans le même script : ils partiront ensemble. »',
          why: [
            'Non : le requin finit par « répéter indéfiniment », qui ne se termine jamais. Les blocs placés dessous ne sont jamais exécutés.',
            'Le plongeur a besoin de son propre script, sous son propre drapeau vert.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Au drapeau vert, un drone attend 13 s puis glisse en 5 s jusqu’à sa base.',
            'À quel instant arrive-t-il ?',
          ],
          before: 'instant, en secondes :',
          answer: 18,
          wrong: [
            { is: 13, why: 'C’est l’instant de son départ : il glisse encore ensuite.' },
            { is: 5, why: 'C’est la durée du glissement seul : il attend d’abord.' },
            { is: 8, why: 'Les deux durées ont été soustraites : elles s’enchaînent, on les ajoute.' },
          ],
          miss: 'Pas encore. Le script attend, puis glisse.',
          ok: 'L’attente, puis le glissement : les deux durées s’ajoutent.',
          done: '$13 + 5 = 18$ s',
        },
      ],
    },
    {
      id: 'inter',
      name: 'Deux lutins',
      title: 'Gérer une interaction entre deux lutins',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment un lutin réagit-il à un autre ?',
          body: [
            '« touche le lutin ? » est vraie quand les deux costumes se chevauchent, à l’instant où le bloc s’exécute.',
            'Pour faire réagir un autre lutin, on envoie un message : « envoyer à tous », puis « quand je reçois » chez celui qui réagit.',
          ],
          formula: '$\\text{écart des centres} < \\dfrac{\\text{largeur}_1 + \\text{largeur}_2}{2}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un jeu spatial : le vaisseau mesure 64 pas de large, la météorite 26 ; leurs centres sont à la même hauteur.',
            '1) Sous quel écart de leurs centres se touchent-ils ?',
            '2) Vaisseau en x = −10, météorite en x = 28 : se touchent-ils ?',
            '3) Météorite en x = 35 : se touchent-ils ?',
          ],
          lines: [
            '1) $\\dfrac{64 + 26}{2} = 45$ pas',
            '2) Écart $28 - (-10) = 38$, moins que $45$ : ils se touchent',
            '3) Écart $35 - (-10) = 45$ : bord contre bord, ils ne se touchent pas',
            'On compare l’écart des centres à la demi-somme des largeurs.',
          ],
        },
        {
          kind: 'trap',
          ask: '« J’ai mis le test « touche le vaisseau ? » juste avant le glissement : il verra la collision. »',
          why: [
            'Non : un test est fait à l’instant où son bloc s’exécute. Avant le glissement, la météorite n’a pas encore bougé.',
            'Le test se place là où le contact peut avoir lieu : après le glissement, ou dans une boucle.',
          ],
        },
        {
          kind: 'type',
          ask: ['Un lutin mesure 52 pas de large, l’autre 30.', 'Sous quel écart de leurs centres se touchent-ils ?'],
          before: 'écart, en pas :',
          answer: 41,
          wrong: [
            { is: 82, why: 'C’est la somme des largeurs : de chaque centre à son bord, il n’y en a que la moitié.' },
            { is: 26, why: 'Seule la moitié du premier costume a été comptée.' },
            { is: 22, why: 'Les largeurs ont été soustraites : les deux demi-largeurs s’ajoutent.' },
          ],
          miss: 'Pas encore. De chaque centre à son bord : une demi-largeur.',
          ok: 'Les deux demi-largeurs bout à bout.',
          done: '$\\dfrac{52 + 30}{2} = 41$',
        },
      ],
    },
    {
      id: 'jeu',
      name: 'Un petit jeu',
      title: 'Programmer un petit jeu à deux lutins',
      cards: [
        {
          kind: 'rule',
          ask: 'De quoi un petit jeu est-il fait ?',
          body: [
            'Un événement par action du joueur : « quand la touche … est pressée ». Ce qui bouge seul a sa boucle sans fin.',
            'Les contacts envoient des messages au score. « stop tout » arrête tous les lutins ; « stop ce script » seulement le sien.',
          ],
          formula:
            '$x_{\\text{final}} = \\text{pas} \\times (\\text{pressions à droite} - \\text{pressions à gauche})$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un casse-briques : chaque pression sur → ajoute 14 à x, chaque pression sur ← enlève 14. La raquette part de x = 0.',
            '1) Le joueur appuie 6 fois sur →, puis 2 fois sur ← : où est la raquette ?',
            '2) Combien de pressions sur ← pour aller de là jusqu’à x = −28 ?',
            '3) Le tableau : quand je reçois « perdu », ajouter −1 à vies ; si vies = 0 alors stop tout. Avec 3 vies, au bout de combien de messages le jeu s’arrête-t-il ?',
          ],
          lines: [
            '1) $14 \\times (6 - 2) = 56$',
            '2) $(56 - (-28)) \\div 14 = 6$ pressions',
            '3) $3 - 1 - 1 - 1 = 0$ : au troisième message',
            'Chaque pression, chaque message lance une fois son script.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Le tableau a fini de compter : je mets « stop tout » à la fin de son script. »',
          why: [
            'Non : « stop tout » arrête tous les lutins, le jeu ne peut plus continuer.',
            'Pour arrêter seulement le tableau : « stop ce script ».',
          ],
        },
        {
          kind: 'pick',
          ask: 'Le tableau doit s’arrêter mais le jeu continuer. Quel bloc à la fin de son script ?',
          options: ['stop ce script', 'stop tout', 'répéter indéfiniment', 'attendre 1 seconde'],
          correct: 0,
          wrong: {
            1: '« stop tout » arrêterait aussi les autres lutins.',
            2: 'Une boucle sans fin ne l’arrêterait jamais.',
            3: 'Une attente le met en pause, puis il continue.',
          },
          ok: '« stop ce script » arrête le tableau seul ; les autres lutins continuent.',
        },
      ],
    },
  ],
};
