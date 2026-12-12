/**
 * THE EXERCISE FAMILIES of lesson `programmer-des-blocs-personnalises` — compiled into the 50 sheets of
 * `content/practice/3e/programmer-des-blocs-personnalises/` by `npm run lesson:build -- programmer-des-blocs-personnalises --only bank`.
 * Every answer is COMPUTED from the case: the sub-problems of a main programme and its calls, the blocks a custom
 * block saves, the length a block with an input paints, the number of turns of a loop that fills a frieze or closes a
 * rosace. A painting robot on other grounds than the lesson's game (a car park, a running track, a handball court, a
 * playground…), never its city-stade, its marelle or its bike path, never its numbers. No money.
 */
const INT = 'Un nombre entier';
const DEC = 'Un nombre décimal';
/** A number in a formula: a decimal comma. */
const t = (v) => {
  const [whole, frac] = String(v).split('.');
  return frac ? `${whole}{,}${frac}` : whole;
};
/** A question; its shown result is the answer in French writing (« 9,6 », never « 9.6 »). */
const q = (o) => ({ type: 'rational', format: INT, seconds: 60, result: `$${t(o.answer)}$`, ...o });
/** A product or a quotient of the case's numbers, freed from the float's dust. */
const exact = (v) => Math.round(v * 1e6) / 1e6;
const whole = (v) => {
  const w = exact(v);
  if (!Number.isInteger(w)) throw new Error(`bank: ${v} is not a whole number`);
  return w;
};
const fmt = (v) => (Number.isInteger(v) ? INT : DEC);

// —— level 1 ——
/** L1 — a main programme: its distinct blocks, its calls, the calls of one of them. */
const sousProblemes = {
  title: 'Les sous-problèmes d’un programme',
  tags: ['sous-problème', 'programme principal', 'appel'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['le parking du gymnase', ['place', 'place', 'allée', 'place', 'flèche', 'allée', 'place'], 'place'],
    ['la piste d’athlétisme', ['couloir', 'virage', 'couloir', 'virage', 'ligne d’arrivée'], 'virage'],
    [
      'le terrain de handball',
      ['contour', 'zone', 'ligne médiane', 'zone', 'point de penalty', 'point de penalty'],
      'zone',
    ],
    ['l’aire de jeux', ['cercle', 'flèche', 'cercle', 'flèche', 'cercle', 'flèche', 'cercle', 'escargot'], 'cercle'],
    [
      'le terrain de basket',
      ['contour', 'raquette', 'raquette', 'cercle', 'ligne à trois points', 'ligne à trois points', 'ligne médiane'],
      'raquette',
    ],
  ],
  build: ([ground, calls, one]) => {
    const distinct = new Set(calls).size;
    const times = calls.filter((c) => c === one).length;
    const list = calls.map((c) => `« ${c} »`).join(', ');
    return {
      statement: `Pour peindre ${ground}, le programme principal d'un robot traceur appelle, dans cet ordre, les blocs personnalisés ${list}.`,
      questions: [
        q({
          ask: 'Combien de blocs personnalisés différents a-t-il fallu définir ?',
          answer: distinct,
          look: 'Un bloc qui revient n’est défini qu’une seule fois.',
          direction: 'Compte les noms de la liste sans compter deux fois le même.',
          right: `$${distinct}$ blocs différents : chaque sous-problème est défini une seule fois.`,
          wrong: 'Un même nom appelé plusieurs fois ne demande qu’une seule définition.',
          lines: [`Les noms différents : $${distinct}$ blocs à définir.`],
          seconds: 45,
        }),
        q({
          ask: 'Combien d’appels le programme principal contient-il ?',
          answer: calls.length,
          look: 'Chaque nom de la liste est un appel, même s’il revient.',
          direction: 'Compte tous les noms de la liste.',
          right: `$${calls.length}$ appels : un par nom de la liste.`,
          wrong: 'Ici, chaque nom compte, même quand il a déjà été appelé.',
          lines: [`$${calls.length}$ noms dans la liste : $${calls.length}$ appels.`],
          seconds: 45,
        }),
        q({
          ask: `Combien de fois le bloc « ${one} » est-il appelé ?`,
          answer: times,
          look: `Cherche le nom « ${one} » dans la liste.`,
          direction: 'Compte ses apparitions.',
          right: `« ${one} » est appelé $${times}$ fois : sa définition est écrite une fois et sert $${times}$ fois.`,
          wrong: 'Compte seulement ce nom-là, à chacune de ses places dans la liste.',
          lines: [`« ${one} » : $${times}$ appels.`],
          seconds: 40,
        }),
      ],
    };
  },
};

/** L1 — one block called several times: the length painted, the blocks written with it and without it. */
const appels = {
  title: 'Un bloc appelé plusieurs fois',
  tags: ['bloc personnalisé', 'définir', 'appeler'],
  point: 'P2',
  points: '02',
  minutes: 3,
  cases: [
    [5, 2.5, 4],
    [6, 1.8, 5],
    [4, 3.2, 3],
    [7, 0.9, 6],
    [5, 1.25, 8],
  ],
  build: ([n, a, k]) => {
    const painted = exact(k * a);
    return {
      statement: `La définition du bloc « trait » contient $${n}$ blocs ; un appel de « trait » peint une ligne de $${t(a)}$ m. Le programme principal appelle « trait » $${k}$ fois.`,
      questions: [
        q({
          ask: 'Quelle longueur de ligne, en m, le programme peint-il en tout ?',
          answer: painted,
          format: fmt(painted),
          look: 'Chaque appel exécute toute la définition : il peint la même ligne.',
          direction: `Multiplie la longueur d’un appel par le nombre d’appels.`,
          right: `$${k} \\times ${t(a)} = ${t(painted)}$ m.`,
          wrong: 'Chaque appel peint une ligne entière : compte les appels, pas les blocs de la définition.',
          lines: [`$${k} \\times ${t(a)} = ${t(painted)}$ m`],
          points: ['P2'],
          seconds: 50,
        }),
        q({
          ask: 'Combien de blocs faut-il écrire en tout : la définition, puis les appels ?',
          answer: n + k,
          look: 'La définition est écrite une seule fois ; chaque appel est un seul bloc.',
          direction: `Ajoute les blocs de la définition et les appels.`,
          right: `$${n} + ${k} = ${n + k}$ blocs.`,
          wrong: 'La définition n’est écrite qu’une fois, et un appel ne compte que pour un bloc.',
          lines: [`$${n} + ${k} = ${n + k}$ blocs`],
          points: ['P2', 'P1'],
          seconds: 50,
        }),
        q({
          ask: 'Sans bloc personnalisé, en recopiant la définition à chaque fois, combien de blocs faudrait-il écrire ?',
          answer: n * k,
          look: 'Sans bloc personnalisé, chaque appel est remplacé par toute la définition.',
          direction: `La définition, $${k}$ fois.`,
          right: `$${k} \\times ${n} = ${n * k}$ blocs : le bloc personnalisé en évite beaucoup.`,
          wrong: 'Recopier, c’est écrire tous les blocs de la définition à chaque appel.',
          lines: [`$${k} \\times ${n} = ${n * k}$ blocs`],
          points: ['P2', 'P1'],
          seconds: 50,
        }),
      ],
    };
  },
};

// —— level 2 ——
/** L2 — a block « carré (côté) » called twice with two values of its input. */
const carre = {
  title: 'Un bloc avec une entrée',
  tags: ['bloc personnalisé', 'entrée', 'carré'],
  point: 'P2',
  points: '03',
  minutes: 4,
  cases: [
    [1.5, 2],
    [0.75, 1.25],
    [2.2, 3],
    [1.1, 0.45],
    [3.5, 1.5],
  ],
  build: ([a, b]) => {
    const one = exact(4 * a);
    const both = exact(4 * a + 4 * b);
    return {
      statement: `On définit le bloc « carré (côté) » : stylo en position d’écriture, puis répéter $4$ fois : avancer de côté, tourner de $90$°. Le programme principal appelle carré ($${t(a)}$), puis carré ($${t(b)}$). Les longueurs sont en mètres.`,
      questions: [
        q({
          ask: `Quelle longueur de ligne, en m, l’appel carré ($${t(a)}$) peint-il ?`,
          answer: one,
          format: fmt(one),
          look: 'Dans la définition, l’entrée « côté » prend la valeur écrite dans l’appel.',
          direction: `Le robot avance $4$ fois de $${t(a)}$ m.`,
          right: `$4 \\times ${t(a)} = ${t(one)}$ m.`,
          wrong: 'Remplace l’entrée « côté » par la valeur de cet appel, puis compte les avancées de la boucle.',
          lines: [`$4 \\times ${t(a)} = ${t(one)}$ m`],
          seconds: 50,
        }),
        q({
          ask: 'Quelle longueur de ligne, en m, le programme principal peint-il en tout ?',
          answer: both,
          format: fmt(both),
          look: 'Le second appel donne une autre valeur à l’entrée : il peint un autre carré.',
          direction: `Ajoute les deux contours.`,
          right: `$4 \\times ${t(a)} + 4 \\times ${t(b)} = ${t(both)}$ m.`,
          wrong: 'Les deux appels n’ont pas la même entrée : chaque carré a son propre côté.',
          lines: [`$4 \\times ${t(a)} + 4 \\times ${t(b)} = ${t(both)}$ m`],
          seconds: 60,
        }),
      ],
    };
  },
};

/** L2 — a block with two inputs: what one call paints, then the input that gives a contour asked. */
const rectangle = {
  title: 'Un bloc à deux entrées',
  tags: ['bloc personnalisé', 'entrée', 'rectangle'],
  point: 'P2',
  points: '03',
  minutes: 4,
  cases: [
    [4, 2.5, 18, 6],
    [5.2, 3, 20, 7],
    [3.2, 1.8, 13, 4.5],
    [6, 4.5, 26, 8],
    [2.4, 1.1, 9, 3],
  ],
  build: ([L, l, P, L2]) => {
    const per = exact(2 * (L + l));
    const w = exact(P / 2 - L2);
    return {
      statement: `On définit le bloc « rectangle (longueur, largeur) » : répéter $2$ fois : avancer de longueur, tourner de $90$°, avancer de largeur, tourner de $90$°. Les longueurs sont en mètres.`,
      questions: [
        q({
          ask: `Quelle longueur de ligne, en m, l’appel rectangle ($${t(L)}$ ; $${t(l)}$) peint-il ?`,
          answer: per,
          format: fmt(per),
          look: 'Chaque tour de la boucle peint une longueur et une largeur.',
          direction: `Deux fois $${t(L)} + ${t(l)}$.`,
          right: `$2 \\times (${t(L)} + ${t(l)}) = ${t(per)}$ m.`,
          wrong: 'La boucle tourne deux fois, et chaque tour peint les deux entrées.',
          lines: [`$2 \\times (${t(L)} + ${t(l)}) = ${t(per)}$ m`],
          seconds: 60,
        }),
        q({
          ask: `On veut un contour de $${t(P)}$ m avec une longueur de $${t(L2)}$ m. Quelle valeur faut-il donner à l’entrée « largeur » ?`,
          answer: w,
          format: fmt(w),
          look: 'Le contour vaut deux fois la somme des deux entrées.',
          direction: `La moitié du contour, moins la longueur.`,
          right: `$${t(P)} \\div 2 - ${t(L2)} = ${t(w)}$ m.`,
          wrong: 'Une longueur et une largeur font la moitié du contour, pas le contour entier.',
          lines: [`$${t(P)} \\div 2 = ${t(exact(P / 2))}$ m`, `$${t(exact(P / 2))} - ${t(L2)} = ${t(w)}$ m`],
          seconds: 80,
        }),
      ],
    };
  },
};

// —— level 3 ——
/** L3 — a frieze: the motif's step and length, the frieze's length; the turns of the loop, the line painted. */
const frise = {
  title: 'Une frise répétée',
  tags: ['motif', 'boucle', 'frise'],
  point: 'P3',
  points: '03',
  minutes: 4,
  cases: [
    [0.4, 1.2, 6],
    [0.75, 2, 9],
    [1.2, 3, 8.4],
    [0.25, 0.6, 4],
    [1.5, 4.5, 18],
  ],
  build: ([s, p, L]) => {
    const n = whole(L / s);
    const painted = exact(n * p);
    return {
      statement: `Un motif fait avancer le robot de $${t(s)}$ m et peint $${t(p)}$ m de ligne. Une boucle « répéter … fois » le répète pour peindre une frise de $${t(L)}$ m de long, d’un bord à l’autre.`,
      questions: [
        q({
          ask: 'Combien de fois faut-il répéter le motif ?',
          answer: n,
          look: 'Chaque tour de la boucle fait avancer le robot d’un motif.',
          direction: 'Divise la longueur de la frise par l’avancée d’un motif.',
          right: `$${t(L)} \\div ${t(s)} = ${n}$ fois.`,
          wrong: 'On divise par ce dont le motif fait AVANCER le robot, pas par la ligne qu’il peint.',
          lines: [`$${t(L)} \\div ${t(s)} = ${n}$`],
          seconds: 60,
        }),
        q({
          ask: 'Quelle longueur de ligne, en m, la frise contient-elle ?',
          answer: painted,
          format: fmt(painted),
          look: 'Chaque tour de la boucle peint un motif entier.',
          direction: 'Multiplie le nombre de tours par la ligne d’un motif.',
          right: `$${n} \\times ${t(p)} = ${t(painted)}$ m.`,
          wrong: 'La ligne peinte n’est pas la longueur de la frise : un motif peint plus qu’il n’avance.',
          lines: [`$${n} \\times ${t(p)} = ${t(painted)}$ m`],
          seconds: 60,
        }),
      ],
    };
  },
};

/** L3 — a rosace: the turn between two motifs, the motifs for another turn, the line painted. */
const rosace = {
  title: 'Une rosace',
  tags: ['motif', 'boucle', 'rosace', 'angle'],
  point: 'P3',
  points: '03',
  minutes: 4,
  cases: [
    [5, 40, 1.2],
    [12, 36, 0.5],
    [10, 45, 0.8],
    [8, 20, 1.5],
    [4, 30, 2.6],
  ],
  build: ([n, a, p]) => {
    const turn = whole(360 / n);
    const m = whole(360 / a);
    const painted = exact(n * p);
    return {
      statement: `Une rosace est formée de $${n}$ motifs identiques. Après chaque motif, le robot tourne toujours du même angle, et la rosace fait exactement un tour complet. Chaque motif peint $${t(p)}$ m de ligne.`,
      questions: [
        q({
          ask: 'De combien de degrés le robot tourne-t-il après chaque motif ?',
          answer: turn,
          look: 'Les rotations égales s’ajoutent pour faire un tour complet.',
          direction: `Partage $360$° en $${n}$.`,
          right: `$360 \\div ${n} = ${turn}$°.`,
          wrong: 'Toutes les rotations de la boucle mises bout à bout font un seul tour : $360$°.',
          lines: [`$360 \\div ${n} = ${turn}$°`],
          seconds: 50,
        }),
        q({
          ask: `Avec une rotation de $${a}$° après chaque motif, combien de motifs faudrait-il pour faire un tour complet ?`,
          answer: m,
          look: 'Le nombre de tours multiplié par l’angle doit donner $360$°.',
          direction: `Divise $360$ par $${a}$.`,
          right: `$360 \\div ${a} = ${m}$ motifs.`,
          wrong: 'Le nombre de motifs fois l’angle doit faire exactement un tour complet.',
          lines: [`$360 \\div ${a} = ${m}$`],
          seconds: 50,
        }),
        q({
          ask: `Quelle longueur de ligne, en m, la rosace de $${n}$ motifs contient-elle ?`,
          answer: painted,
          format: fmt(painted),
          look: 'Chaque motif peint la même ligne.',
          direction: 'Multiplie le nombre de motifs par la ligne d’un motif.',
          right: `$${n} \\times ${t(p)} = ${t(painted)}$ m.`,
          wrong: 'Compte la ligne de chaque motif de la rosace.',
          lines: [`$${n} \\times ${t(p)} = ${t(painted)}$ m`],
          seconds: 50,
        }),
      ],
    };
  },
};

// —— level 4 ——
/** L4 — a block « marche (h) » repeated: the line painted, the height climbed, the turns for another height. */
const escalier = {
  title: 'Un escalier',
  tags: ['bloc personnalisé', 'entrée', 'boucle'],
  point: 'P2',
  points: '04',
  minutes: 5,
  cases: [
    [4, 0.45, 2.7],
    [7, 0.2, 3],
    [3, 0.9, 4.5],
    [8, 0.15, 2.4],
    [5, 0.6, 4.2],
  ],
  build: ([n, h, H]) => {
    const painted = exact(2 * n * h);
    const up = exact(n * h);
    const turns = whole(H / h);
    return {
      statement: `On définit le bloc « marche (hauteur) » : avancer de hauteur, tourner à gauche de $90$°, avancer de hauteur, tourner à droite de $90$°. Le programme : stylo en position d’écriture, puis répéter $${n}$ fois : marche ($${t(h)}$). Les longueurs sont en mètres.`,
      questions: [
        q({
          ask: 'Quelle longueur de ligne, en m, le programme peint-il ?',
          answer: painted,
          format: fmt(painted),
          look: 'Un appel de « marche » avance deux fois de la valeur de son entrée.',
          direction: `$${n}$ appels, chacun avance deux fois de $${t(h)}$ m.`,
          right: `$${n} \\times 2 \\times ${t(h)} = ${t(painted)}$ m.`,
          wrong: 'Dans une marche, le robot avance deux fois : une fois à plat, une fois vers le haut.',
          lines: [`$${n} \\times 2 \\times ${t(h)} = ${t(painted)}$ m`],
          points: ['P2', 'P3'],
          seconds: 70,
        }),
        q({
          ask: 'À la fin, de combien de mètres le robot est-il monté ?',
          answer: up,
          format: fmt(up),
          look: 'Dans chaque marche, une seule des deux avancées fait monter.',
          direction: `$${n}$ marches de $${t(h)}$ m de haut.`,
          right: `$${n} \\times ${t(h)} = ${t(up)}$ m.`,
          wrong: 'Seule l’avancée après « tourner à gauche » fait monter le robot.',
          lines: [`$${n} \\times ${t(h)} = ${t(up)}$ m`],
          points: ['P2', 'P3'],
          seconds: 60,
        }),
        q({
          ask: `Avec la même marche, combien de tours de boucle faudrait-il pour monter de $${t(H)}$ m ?`,
          answer: turns,
          look: 'Chaque tour de la boucle fait monter d’une marche.',
          direction: `Divise $${t(H)}$ par $${t(h)}$.`,
          right: `$${t(H)} \\div ${t(h)} = ${turns}$ tours.`,
          wrong: 'Un tour fait monter de la hauteur d’une seule marche.',
          lines: [`$${t(H)} \\div ${t(h)} = ${turns}$`],
          points: ['P3', 'P2'],
          seconds: 60,
        }),
      ],
    };
  },
};

/** L4 — a block « polygone (n, côté) »: its turn, its contour, the n that gives a contour asked. */
const polygone = {
  title: 'Un polygone régulier',
  tags: ['bloc personnalisé', 'entrée', 'polygone', 'angle'],
  point: 'P2',
  points: '04',
  minutes: 5,
  cases: [
    [5, 1.6, 7.7, 1.1],
    [9, 0.8, 6, 1.2],
    [8, 1.1, 9.6, 0.8],
    [10, 0.45, 5.4, 0.6],
    [3, 2.4, 8, 2],
  ],
  build: ([n, c, P, c2]) => {
    const turn = whole(360 / n);
    const per = exact(n * c);
    const m = whole(P / c2);
    return {
      statement: `On définit le bloc « polygone (nombre, côté) » : répéter nombre fois : avancer de côté, tourner de $360$° divisé par nombre. Le programme principal appelle polygone ($${n}$ ; $${t(c)}$). Les longueurs sont en mètres.`,
      questions: [
        q({
          ask: 'De combien de degrés le robot tourne-t-il à chaque tour de la boucle ?',
          answer: turn,
          look: 'L’entrée « nombre » vaut ici la première valeur de l’appel.',
          direction: `$360$ divisé par $${n}$.`,
          right: `$360 \\div ${n} = ${turn}$°.`,
          wrong: 'Remplace l’entrée « nombre » par la valeur de l’appel avant de calculer l’angle.',
          lines: [`$360 \\div ${n} = ${turn}$°`],
          points: ['P2', 'P3'],
          seconds: 50,
        }),
        q({
          ask: 'Quelle longueur de ligne, en m, cet appel peint-il ?',
          answer: per,
          format: fmt(per),
          look: 'La boucle tourne autant de fois que la valeur de « nombre ».',
          direction: `$${n}$ côtés de $${t(c)}$ m.`,
          right: `$${n} \\times ${t(c)} = ${t(per)}$ m.`,
          wrong: 'Chaque tour de la boucle peint un côté : compte les tours.',
          lines: [`$${n} \\times ${t(c)} = ${t(per)}$ m`],
          seconds: 50,
        }),
        q({
          ask: `Avec un côté de $${t(c2)}$ m, quelle valeur faut-il donner à l’entrée « nombre » pour peindre un contour de $${t(P)}$ m ?`,
          answer: m,
          look: 'Le contour est le nombre de côtés multiplié par le côté.',
          direction: `Divise $${t(P)}$ par $${t(c2)}$.`,
          right: `$${t(P)} \\div ${t(c2)} = ${m}$ côtés.`,
          wrong: 'Le contour se partage en côtés tous égaux : cherche combien il y en a.',
          lines: [`$${t(P)} \\div ${t(c2)} = ${m}$`],
          seconds: 60,
        }),
      ],
    };
  },
};

// —— level 5 ——
/** L5 — crenels along a border: the motif's step, the turns of the loop, the line painted. */
const creneaux = {
  title: 'Des créneaux le long d’une bordure',
  tags: ['motif', 'boucle', 'frise', 'bloc personnalisé'],
  point: 'P3',
  points: '05',
  minutes: 6,
  cases: [
    [0.25, 0.2, 6],
    [0.4, 0.3, 8],
    [0.3, 0.45, 7.2],
    [0.5, 0.25, 11],
    [0.2, 0.15, 5.6],
  ],
  build: ([w, h, L]) => {
    const step = exact(2 * w);
    const n = whole(L / step);
    const motif = exact(2 * w + 2 * h);
    const painted = exact(n * motif);
    return {
      statement: `Le bloc « créneau » : avancer de $${t(w)}$ m, tourner à gauche de $90$°, avancer de $${t(h)}$ m, tourner à droite de $90$°, avancer de $${t(w)}$ m, tourner à droite de $90$°, avancer de $${t(h)}$ m, tourner à gauche de $90$°. Le robot, stylo en position d’écriture, répète ce bloc pour peindre des créneaux tout le long d’une bordure droite de $${t(L)}$ m.`,
      questions: [
        q({
          ask: 'De combien de mètres un appel de « créneau » fait-il avancer le robot le long de la bordure ?',
          answer: step,
          format: fmt(step),
          look: 'Les deux avancées de $' + t(h) + '$ m montent puis redescendent.',
          direction: 'Seules les avancées parallèles à la bordure comptent.',
          right: `$2 \\times ${t(w)} = ${t(step)}$ m.`,
          wrong: 'Le robot monte puis redescend de la même hauteur : ces deux avancées ne le font pas progresser.',
          lines: [`$2 \\times ${t(w)} = ${t(step)}$ m`],
          seconds: 70,
        }),
        q({
          ask: 'Combien de fois faut-il répéter le bloc ?',
          answer: n,
          look: 'Chaque appel fait avancer le robot de ce que tu viens de trouver.',
          direction: `Divise $${t(L)}$ par $${t(step)}$.`,
          right: `$${t(L)} \\div ${t(step)} = ${n}$ fois.`,
          wrong: 'On divise la bordure par l’avancée d’un créneau, pas par la ligne qu’il peint.',
          lines: [`$${t(L)} \\div ${t(step)} = ${n}$`],
          seconds: 60,
        }),
        q({
          ask: 'Quelle longueur de ligne, en m, le robot peint-il en tout ?',
          answer: painted,
          format: fmt(painted),
          look: 'Un créneau peint ses quatre avancées.',
          direction: `Un créneau peint $${t(motif)}$ m ; multiplie par le nombre de créneaux.`,
          right: `$${n} \\times ${t(motif)} = ${t(painted)}$ m.`,
          wrong: 'La ligne peinte est plus longue que la bordure : chaque créneau monte et redescend.',
          lines: [
            `$2 \\times ${t(w)} + 2 \\times ${t(h)} = ${t(motif)}$ m`,
            `$${n} \\times ${t(motif)} = ${t(painted)}$ m`,
          ],
          points: ['P3', 'P2'],
          seconds: 90,
        }),
      ],
    };
  },
};

/** L5 — a dotted line: the motif's step, the turns, the line painted. */
const pointilles = {
  title: 'Une ligne pointillée',
  tags: ['motif', 'boucle', 'stylo'],
  point: 'P3',
  points: '05',
  minutes: 5,
  cases: [
    [0.6, 0.4, 15],
    [1.5, 0.5, 24],
    [0.3, 0.2, 7],
    [2, 1, 27],
    [0.9, 0.3, 9.6],
  ],
  build: ([d, e, L]) => {
    const step = exact(d + e);
    const n = whole(L / step);
    const painted = exact(n * d);
    return {
      statement: `Pour une ligne pointillée de $${t(L)}$ m, le robot répète un motif : stylo en position d’écriture, avancer de $${t(d)}$ m, relever le stylo, avancer de $${t(e)}$ m.`,
      questions: [
        q({
          ask: 'De combien de mètres un motif fait-il avancer le robot ?',
          answer: step,
          format: fmt(step),
          look: 'Le robot avance aussi quand le stylo est relevé.',
          direction: 'Ajoute les deux avancées du motif.',
          right: `$${t(d)} + ${t(e)} = ${t(step)}$ m.`,
          wrong: 'Stylo relevé, le robot ne peint pas, mais il avance quand même.',
          lines: [`$${t(d)} + ${t(e)} = ${t(step)}$ m`],
          seconds: 50,
        }),
        q({
          ask: 'Combien de fois faut-il répéter le motif ?',
          answer: n,
          look: 'Chaque tour de la boucle avance d’un motif entier.',
          direction: `Divise $${t(L)}$ par $${t(step)}$.`,
          right: `$${t(L)} \\div ${t(step)} = ${n}$ fois.`,
          wrong: 'On divise par l’avancée d’un motif entier, trait et espace compris.',
          lines: [`$${t(L)} \\div ${t(step)} = ${n}$`],
          seconds: 60,
        }),
        q({
          ask: 'Quelle longueur de ligne, en m, le robot peint-il en tout ?',
          answer: painted,
          format: fmt(painted),
          look: 'Seule l’avancée stylo baissé laisse une ligne.',
          direction: `$${n}$ traits de $${t(d)}$ m.`,
          right: `$${n} \\times ${t(d)} = ${t(painted)}$ m.`,
          wrong: 'Les espaces ne sont pas peints : compte seulement les traits.',
          lines: [`$${n} \\times ${t(d)} = ${t(painted)}$ m`],
          seconds: 60,
        }),
      ],
    };
  },
};

export default {
  levels: {
    1: [sousProblemes, appels],
    2: [carre, rectangle],
    3: [frise, rosace],
    4: [escalier, polygone],
    5: [creneaux, pointilles],
  },
};
