/**
 * THE EXERCISE FAMILIES of lesson `scripts-en-parallele` — compiled into the 50 sheets of
 * `content/practice/3e/scripts-en-parallele/` by `npm run lesson:build -- scripts-en-parallele --only bank`.
 * Every answer is COMPUTED from the case here: the instant a glide ends, a sprite that patrols back and forth, the reach
 * under which two costumes touch, the messages a game sends, the presses of the player's keys, a score that stops the
 * game. Other games than the lesson's (a cat, a rocket, a basket of fruit, a brick breaker…), never its keeper and its
 * ball, never its numbers. No money, no bet.
 */
const INT = 'Un nombre entier';
const DEC = 'Un nombre décimal';
/** A number in a formula: a decimal comma, the minus sign. */
const t = (v) => {
  const [whole, frac] = String(v).split('.');
  return frac ? `${whole}{,}${frac}` : whole;
};
const exact = (v) => Math.round(v * 1e6) / 1e6;
const fmt = (v) => (Number.isInteger(v) ? INT : DEC);
/** A question; its shown result is the answer in French writing. */
const q = (o) => ({ type: 'rational', format: fmt(o.answer), seconds: 60, result: `$${t(o.answer)}$`, ...o });

/** A sprite gliding from −a to a in T seconds, then back, forever: its x at the instant `at`. */
function patrol(a, T, at) {
  const p = exact(at % (2 * T));
  const v = (2 * a) / T;
  return exact(p <= T ? -a + v * p : a - v * (p - T));
}
/** « from −a to a in T s, then back, forever », written. */
/** « de » before a noun with its article: « d’un chat », « de sa balle ». */
const de = (s) => (/^(un|une) /.test(s) ? `d’${s}` : `de ${s}`);
const patrolText = (who, a, T) => `${who} glisse de $x = -${a}$ à $x = ${a}$ en $${t(T)}$ s, puis revient, sans fin`;

// —— level 1 ——
/** L1 — a wait then a glide: the instant of arrival, the speed. */
const arrivee = {
  title: 'Attendre, puis glisser',
  tags: ['scripts en parallèle', 'attendre', 'glisser'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['un chat qui rejoint sa gamelle', 2.5, 2, -100, 60],
    ['une fusée qui part du pas de tir', 1.2, 3, -150, 120],
    ['un oiseau qui traverse la scène', 0.6, 4, -200, 200],
    ['un poisson qui nage vers le récif', 3.4, 2, -40, 110],
    ['une voiture qui entre au garage', 2, 5, -220, 130],
  ],
  build: ([what, w, g, x0, x1]) => {
    const arrive = exact(w + g);
    const speed = (x1 - x0) / g;
    return {
      statement: `Dans un jeu, ${what} : au drapeau vert, le lutin est en $x = ${x0}$ ; son script attend $${t(w)}$ s, puis le fait glisser en $${g}$ s jusqu’à $x = ${x1}$.`,
      questions: [
        q({
          ask: 'À quel instant, en secondes après le drapeau vert, le lutin arrive-t-il ?',
          answer: arrive,
          look: 'Le script fait d’abord son attente, puis son glissement.',
          direction: 'Ajoute la durée de l’attente et celle du glissement.',
          right: `$${t(w)} + ${g} = ${t(arrive)}$ s.`,
          wrong: 'L’instant du départ n’est pas celui de l’arrivée : le glissement dure encore.',
          lines: [`$${t(w)} + ${g} = ${t(arrive)}$`],
          seconds: 45,
        }),
        q({
          ask: 'De combien de pas par seconde le lutin avance-t-il pendant le glissement ?',
          answer: speed,
          look: 'Un glissement va à vitesse constante.',
          direction: 'La distance parcourue divisée par la durée du glissement.',
          right: `$(${x1} - (${x0})) \\div ${g} = ${t(speed)}$ pas par seconde.`,
          wrong:
            'La distance va de la position de départ à celle d’arrivée ; on la divise par la durée du glissement seul.',
          lines: [`$${x1 - x0} \\div ${g} = ${t(speed)}$`],
          seconds: 60,
        }),
      ],
    };
  },
};

/** L1 — two widths: the reach under which they touch, the gap of two centres. */
const seuil = {
  title: 'Quand deux costumes se touchent',
  tags: ['interaction', 'touche', 'costume'],
  point: 'P2',
  points: '02',
  minutes: 3,
  cases: [
    ['un chien', 54, 'sa balle', 16, -20, 12],
    ['un vaisseau', 70, 'un astéroïde', 30, 85, 31],
    ['une grenouille', 40, 'une mouche', 10, -55, -76],
    ['un panier', 80, 'une pomme', 24, 100, 148],
    ['une raquette', 60, 'une balle', 14, -90, -130],
  ],
  build: ([a, wa, b, wb, xa, xb]) => {
    const reach = (wa + wb) / 2;
    const gap = Math.abs(xb - xa);
    const touch = gap < reach;
    return {
      statement: `Dans un jeu, le costume ${de(a)} mesure $${wa}$ pas de large, celui ${de(b)} $${wb}$ pas. Leurs centres sont à la même hauteur : ${a} en $x = ${xa}$, ${b} en $x = ${xb}$.`,
      questions: [
        q({
          ask: 'En dessous de quel écart de leurs centres les deux costumes se touchent-ils ?',
          answer: reach,
          look: 'De chaque centre à son bord, il y a la moitié de la largeur.',
          direction: 'La moitié de la somme des deux largeurs.',
          right: `$\\dfrac{${wa} + ${wb}}{2} = ${t(reach)}$ pas.`,
          wrong: 'On ajoute les deux demi-largeurs, pas les largeurs entières.',
          lines: [`$\\dfrac{${wa} + ${wb}}{2} = ${t(reach)}$`],
          seconds: 50,
        }),
        q({
          ask: 'Quel est l’écart de leurs centres ? Se touchent-ils ?',
          answer: gap,
          look: 'Un écart est une distance sur l’axe des x : toujours positif.',
          direction: 'La différence des deux abscisses, sans son signe.',
          right: `$|${xb} - (${xa})| = ${gap}$ : ${touch ? `moins que $${t(reach)}$, ils se touchent` : `pas moins que $${t(reach)}$, ils ne se touchent pas`}.`,
          wrong: 'Attention aux signes : l’écart entre deux abscisses est la valeur de leur différence, sans signe.',
          lines: [`$|${xb} - (${xa})| = ${gap}$`],
          seconds: 50,
        }),
      ],
    };
  },
};

// —— level 2 ——
/** L2 — a sprite that patrols: its speed, its x at an instant. */
const position = {
  title: 'Un lutin qui fait des allers-retours',
  tags: ['scripts en parallèle', 'répéter indéfiniment', 'glisser'],
  point: 'P1',
  points: '03',
  minutes: 4,
  cases: [
    ['Un garde', 90, 3, 4],
    ['Une abeille', 120, 4, 6.5],
    ['Un robot aspirateur', 50, 2.5, 3.5],
    ['Un nuage', 150, 5, 11.5],
    ['Une luciole', 80, 2, 5],
  ],
  build: ([who, a, T, at]) => {
    const v = (2 * a) / T;
    const x = patrol(a, T, at);
    return {
      statement: `Au drapeau vert, ${patrolText(who.toLowerCase(), a, T)}.`,
      questions: [
        q({
          ask: 'De combien de pas par seconde avance-t-il ?',
          answer: v,
          look: `Un aller fait $${2 * a}$ pas.`,
          direction: 'La longueur d’un aller divisée par sa durée.',
          right: `$${2 * a} \\div ${t(T)} = ${t(v)}$ pas par seconde.`,
          wrong: `L’aller va de $-${a}$ à $${a}$ : il fait $${2 * a}$ pas, pas $${a}$.`,
          lines: [`$${2 * a} \\div ${t(T)} = ${t(v)}$`],
          seconds: 50,
        }),
        q({
          ask: `Quelle est son abscisse $x$ à $${t(at)}$ s ?`,
          answer: x,
          look: `Un aller-retour dure $${t(2 * T)}$ s ; après l’aller, il revient.`,
          direction: 'Repère où il en est de son aller-retour, puis compte ses pas depuis le dernier bord.',
          right: `À $${t(at)}$ s, il est en $x = ${t(x)}$.`,
          wrong: 'Après l’aller, le lutin repart dans l’autre sens : son abscisse diminue.',
          lines: [`$x = ${t(x)}$`],
          seconds: 90,
        }),
      ],
    };
  },
};

/** L2 — a message and its receiver: the messages sent, the score. */
const messages = {
  title: 'Un message et son récepteur',
  tags: ['interaction', 'message', 'score'],
  point: 'P2',
  points: '03',
  minutes: 4,
  cases: [
    ['de basket', 'le panier', 12, 7, 2],
    ['de fléchettes', 'la cible', 15, 6, 3],
    ['de bowling', 'les quilles', 10, 4, 5],
    ['de tir à l’arc', 'la cible', 20, 13, 4],
    ['de hockey', 'la cage', 9, 2, 10],
  ],
  build: ([game, target, N, miss, p]) => {
    const sent = N - miss;
    return {
      statement: `Dans un jeu ${game}, le script du projectile contient : si touche ${target} ? alors envoyer à tous « réussi ». Le tableau a un script : quand je reçois « réussi », ajouter $${p}$ à score. La partie compte $${N}$ tirs ; $${miss}$ ne touchent pas ${target}.`,
      questions: [
        q({
          ask: 'Combien de fois le message « réussi » est-il envoyé ?',
          answer: sent,
          look: 'Le message part seulement quand le test de contact est vrai.',
          direction: 'Les tirs moins ceux qui ne touchent pas.',
          right: `$${N} - ${miss} = ${sent}$ messages.`,
          wrong: 'Un tir qui ne touche pas n’envoie rien.',
          lines: [`$${N} - ${miss} = ${sent}$`],
          seconds: 40,
        }),
        q({
          ask: 'Quel est le score à la fin, s’il partait de 0 ?',
          answer: sent * p,
          look: 'Chaque message reçu lance une fois le script du tableau.',
          direction: 'Le nombre de messages fois l’ajout.',
          right: `$${sent} \\times ${p} = ${sent * p}$.`,
          wrong: 'Le tableau ajoute à chaque message reçu, pas à chaque tir.',
          lines: [`$${sent} \\times ${p} = ${sent * p}$`],
          seconds: 45,
        }),
      ],
    };
  },
};

// —— level 3 ——
/** L3 — a meeting: when the patrol is at the left end, the wait that makes the glide arrive then. */
const rendezvous = {
  title: 'Arriver au bon moment',
  tags: ['scripts en parallèle', 'attendre', 'synchroniser'],
  point: 'P1',
  points: '03',
  minutes: 5,
  cases: [
    ['un gardien de hockey', 70, 2, 1],
    ['un goal de handball', 60, 2.5, 1],
    ['un portier de mini-golf', 100, 3, 2],
    ['une cible mobile', 45, 1.5, 0.5],
    ['un gardien de water-polo', 84, 3.5, 1.5],
  ],
  build: ([who, a, T, g]) => {
    const back = 2 * T;
    const wait = exact(back - g);
    return {
      statement: `Au drapeau vert, ${patrolText(who, a, T)}. En même temps, un palet attend, puis glisse en $${t(g)}$ s jusqu’à $x = -${a}$.`,
      questions: [
        q({
          ask: `À quel instant ${who} revient-il pour la première fois en $x = -${a}$ ?`,
          answer: back,
          look: 'Il part de la gauche : il y revient après un aller et un retour.',
          direction: 'Deux fois la durée d’un aller.',
          right: `$2 \\times ${t(T)} = ${t(back)}$ s.`,
          wrong: 'Au bout d’un aller, il est tout à droite : il lui faut encore le retour.',
          lines: [`$2 \\times ${t(T)} = ${t(back)}$`],
          seconds: 50,
        }),
        q({
          ask: 'Combien de secondes le palet doit-il attendre pour arriver à cet instant ?',
          answer: wait,
          look: 'Le palet arrive à la fin de son glissement, pas à son départ.',
          direction: 'L’instant voulu moins la durée du glissement.',
          right: `$${t(back)} - ${t(g)} = ${t(wait)}$ s.`,
          wrong: 'Si le palet attend jusqu’à cet instant, il part à ce moment-là et arrive trop tard.',
          lines: [`$${t(back)} - ${t(g)} = ${t(wait)}$`],
          seconds: 60,
        }),
      ],
    };
  },
};

/** L3 — where a test sits: the instant it runs, before or after the glide. */
const moment = {
  title: 'Le moment du test',
  tags: ['interaction', 'touche', 'instant'],
  point: 'P2',
  points: '03',
  minutes: 4,
  cases: [
    ['une flèche', 'la cible', 1.5, 2],
    ['un ballon', 'le panier', 0.8, 1.5],
    ['une boule', 'les quilles', 2.2, 3],
    ['un palet', 'la cage', 3, 0.5],
    ['une balle', 'le mur', 0.5, 2.5],
  ],
  build: ([who, target, w, g]) => {
    const after = exact(w + g);
    return {
      statement: `Le script ${de(who)} : quand le drapeau vert est cliqué ; attendre $${t(w)}$ s ; glisser en $${t(g)}$ s vers ${target} ; si touche ${target} ? alors envoyer à tous « touché ». ${target[0].toUpperCase()}${target.slice(1)} est au bout du glissement.`,
      questions: [
        q({
          ask: 'À quel instant le test « touche ? » est-il exécuté ?',
          answer: after,
          look: 'Les blocs d’un script s’exécutent l’un après l’autre : le test vient après le glissement.',
          direction: 'L’attente plus le glissement.',
          right: `$${t(w)} + ${t(g)} = ${t(after)}$ s : à l’arrivée, le contact est vu.`,
          wrong: 'Le test est placé sous le glissement : il attend que le glissement soit fini.',
          lines: [`$${t(w)} + ${t(g)} = ${t(after)}$`],
          seconds: 45,
        }),
        q({
          ask: 'On place le « si » juste avant le glissement. À quel instant le test est-il alors exécuté ?',
          answer: w,
          look: 'Le test vient alors juste après l’attente.',
          direction: 'Il se fait avant que le lutin ne bouge : il répondra non.',
          right: `À $${t(w)}$ s, ${who} n’a pas encore bougé : le test répond non.`,
          wrong: 'Avant le glissement, rien n’a bougé : seul le temps d’attente est passé.',
          lines: [`$${t(w)}$ s`],
          seconds: 40,
        }),
      ],
    };
  },
};

// —— level 4 ——
/** L4 — the arrows: the aim after presses, the presses to reach an aim. */
const touches = {
  title: 'Les touches du joueur',
  tags: ['petit jeu', 'événement', 'touche'],
  point: 'P3',
  points: '03',
  minutes: 4,
  cases: [
    ['un vaisseau', 15, 6, 2, 105],
    ['un panier qui rattrape des fruits', 12, 7, 3, 96],
    ['un skieur', 25, 5, 1, 150],
    ['un crabe sur la plage', 9, 8, 5, 81],
    ['une raquette de casse-briques', 20, 4, 2, 180],
  ],
  build: ([who, s, r, l, target]) => {
    const aim = s * (r - l);
    const n = target / s;
    return {
      statement: `Dans un jeu, ${who} part de $x = 0$. Deux scripts : quand la touche flèche droite est pressée, ajouter $${s}$ à x ; quand la touche flèche gauche est pressée, ajouter $-${s}$ à x.`,
      questions: [
        q({
          ask: `Le joueur appuie $${r}$ fois sur la flèche droite, puis $${l}$ fois sur la flèche gauche. Quelle est l’abscisse $x$ ?`,
          answer: aim,
          look: 'Chaque pression lance une fois le script de sa touche.',
          direction: 'Les pas vers la droite moins les pas vers la gauche.',
          right: `$${s} \\times (${r} - ${l}) = ${aim}$.`,
          wrong: 'Chaque pression sur la flèche gauche enlève un pas : on ne les ajoute pas.',
          lines: [`$${s} \\times ${r} - ${s} \\times ${l} = ${aim}$`],
          seconds: 50,
        }),
        q({
          ask: `Depuis $x = 0$, combien de pressions sur la flèche droite pour atteindre $x = ${target}$ ?`,
          answer: n,
          look: `Chaque pression avance de $${s}$.`,
          direction: 'Divise la distance par le pas.',
          right: `$${target} \\div ${s} = ${n}$ pressions.`,
          wrong: 'Une pression avance d’un pas entier : compte combien de pas font la distance.',
          lines: [`$${target} \\div ${s} = ${n}$`],
          seconds: 45,
        }),
      ],
    };
  },
};

/** L4 — a patrol and a glide together: where the patrol is when the glide ends, the gap. */
const contactArrivee = {
  title: 'Arrêt ou but',
  tags: ['scripts en parallèle', 'interaction', 'touche'],
  point: 'P2',
  points: '04',
  minutes: 6,
  cases: [
    ['un gardien', 'un palet', 60, 2, 2.2, 1, 25, 40, 20],
    ['un chat', 'une souris', 100, 4, 3, 2, 0, 60, 20],
    ['un goal', 'un ballon', 72, 3, 1, 1, 30, 50, 22],
    ['un filet', 'un papillon', 90, 3, 4, 1, -40, 70, 10],
    ['une raquette', 'une balle', 40, 1, 2.7, 1, -15, 44, 12],
  ],
  build: ([a, b, amp, T, w, g, X, wa, wb]) => {
    const at = exact(w + g);
    const x = patrol(amp, T, at);
    const gap = Math.abs(X - x);
    const reach = (wa + wb) / 2;
    return {
      statement: `Au drapeau vert, ${patrolText(a, amp, T)}. En même temps, ${b} attend $${t(w)}$ s puis glisse en $${g}$ s jusqu’à $x = ${X}$, à sa hauteur. Leurs costumes mesurent $${wa}$ et $${wb}$ pas de large : ils se touchent quand l’écart des centres est inférieur à $${t(reach)}$.`,
      questions: [
        q({
          ask: `Quelle est l’abscisse $x$ ${de(a)} quand ${b} arrive ?`,
          answer: x,
          look: `${b[0].toUpperCase()}${b.slice(1)} arrive à $${t(at)}$ s.`,
          direction: 'Repère où en est l’aller-retour à cet instant.',
          right: `À $${t(at)}$ s, $x = ${t(x)}$.`,
          wrong: 'L’instant à prendre est celui de l’arrivée, après l’attente et le glissement.',
          lines: [`$${t(w)} + ${g} = ${t(at)}$ s ; $x = ${t(x)}$`],
          seconds: 90,
        }),
        q({
          ask: 'Quel est alors l’écart de leurs centres ? Se touchent-ils ?',
          answer: gap,
          look: 'La distance entre les deux abscisses.',
          direction: `Compare-la à $${t(reach)}$.`,
          right: `$|${X} - (${t(x)})| = ${gap}$ : ${gap < reach ? 'ils se touchent' : 'ils ne se touchent pas'}.`,
          wrong: 'Attention aux signes : l’écart est la valeur de la différence, sans signe.',
          lines: [`$|${X} - (${t(x)})| = ${gap}$`],
          seconds: 50,
        }),
      ],
    };
  },
};

// —— level 5 ——
/** L5 — a score that stops the game: the hits before « stop tout », the score shown. */
const finDePartie = {
  title: 'La fin de la partie',
  tags: ['petit jeu', 'stop', 'score'],
  point: 'P3',
  points: '04',
  minutes: 5,
  cases: [
    ['un jeu de tirs', 3, 20],
    ['un casse-briques', 5, 42],
    ['un jeu de fruits à rattraper', 4, 30],
    ['un jeu d’étoiles à attraper', 6, 50],
    ['un jeu de ballons à éclater', 7, 33],
  ],
  build: ([game, p, L]) => {
    let n = 0;
    while (!(n * p > L)) n += 1;
    return {
      statement: `Dans ${game}, le tableau a un script : quand je reçois « réussi », ajouter $${p}$ à score ; si score $> ${L}$ alors stop tout. Le score part de $0$.`,
      questions: [
        q({
          ask: 'Combien de messages « réussi » faut-il pour que le jeu s’arrête ?',
          answer: n,
          look: `Le score augmente de $${p}$ à chaque message ; il doit dépasser $${L}$.`,
          direction: 'Cherche le premier multiple qui dépasse la limite.',
          right: `$${n - 1} \\times ${p} = ${(n - 1) * p}$ ne dépasse pas $${L}$ ; $${n} \\times ${p} = ${n * p}$ le dépasse : $${n}$ messages.`,
          wrong: `« $> ${L}$ » demande de dépasser $${L}$, pas seulement de l’approcher.`,
          lines: [`$${n} \\times ${p} = ${n * p} > ${L}$`],
          seconds: 60,
        }),
        q({
          ask: 'Quel score le tableau affiche-t-il quand tout s’arrête ?',
          answer: n * p,
          look: '« stop tout » arrête aussi le tableau : le score ne bouge plus.',
          direction: 'Le nombre de messages fois l’ajout.',
          right: `$${n} \\times ${p} = ${n * p}$.`,
          wrong: `Le score affiché est celui qui a dépassé $${L}$, pas $${L}$ lui-même.`,
          lines: [`$${n} \\times ${p} = ${n * p}$`],
          seconds: 40,
        }),
      ],
    };
  },
};

/** L5 — two patrols started by the same flag: where each one is at an instant. */
const deuxPatrouilles = {
  title: 'Deux lutins en même temps',
  tags: ['scripts en parallèle', 'petit jeu', 'glisser'],
  point: 'P1',
  points: '04',
  minutes: 6,
  cases: [
    ['Deux robots', 60, 2, 60, 4, 3],
    ['Deux méduses', 80, 2, 40, 1, 2.5],
    ['Deux voitures', 90, 3, 90, 1.5, 2],
    ['Deux planètes', 50, 1, 100, 4, 3.5],
    ['Deux papillons', 70, 3.5, 35, 1, 5],
  ],
  build: ([who, a1, T1, a2, T2, at]) => {
    const x1 = patrol(a1, T1, at);
    const x2 = patrol(a2, T2, at);
    return {
      statement: `${who} démarrent au même drapeau vert. Le premier glisse de $x = -${a1}$ à $x = ${a1}$ en $${t(T1)}$ s, puis revient, sans fin ; le second glisse de $x = -${a2}$ à $x = ${a2}$ en $${t(T2)}$ s, puis revient, sans fin.`,
      questions: [
        q({
          ask: `Quelle est l’abscisse du premier à $${t(at)}$ s ?`,
          answer: x1,
          look: `Il avance de $${t((2 * a1) / T1)}$ pas par seconde.`,
          direction: 'Repère où en est son aller-retour, puis compte ses pas depuis le dernier bord.',
          right: `$x = ${t(x1)}$.`,
          wrong: 'Après chaque aller, il repart dans l’autre sens.',
          lines: [`$x = ${t(x1)}$`],
          seconds: 90,
        }),
        q({
          ask: `Quelle est l’abscisse du second à $${t(at)}$ s ?`,
          answer: x2,
          look: `Son script tourne en même temps, à $${t((2 * a2) / T2)}$ pas par seconde.`,
          direction: 'Il a démarré au même instant que le premier : le même temps s’est écoulé.',
          right: `$x = ${t(x2)}$.`,
          wrong: 'Les deux scripts démarrent ensemble : le second n’attend pas la fin du premier.',
          lines: [`$x = ${t(x2)}$`],
          seconds: 90,
        }),
      ],
    };
  },
};

export default {
  levels: {
    1: [arrivee, seuil],
    2: [position, messages],
    3: [rendezvous, moment],
    4: [touches, contactArrivee],
    5: [finDePartie, deuxPatrouilles],
  },
};
