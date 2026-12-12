/**
 * THE EXERCISE FAMILIES of lesson `reciproque-de-thales` — compiled into the 50 sheets of
 * `content/practice/3e/reciproque-de-thales/` by `npm run lesson:build -- reciproque-de-thales --only bank`.
 * Every answer is COMPUTED from the case: the order of three points read on each line, a ratio of two lengths, two
 * cross products, the length that makes two lines parallel, and the conclusion the reciprocal (or, beyond the 2020
 * programme, the contrapositive) of Thalès' theorem allows. Everyday things with an X — a folding table, a clothes
 * airer, a trestle, a folding chair, a magazine rack — none of the lesson's game (the soapbox carts). No money.
 * The numbers stay apart from the chapter's stories and banks (`world/story.test.js` checks the pairs).
 */
const DEC = 'Un nombre décimal';
const CODE3 = 'Un nombre : 1, 2 ou 3';
const CODE2 = 'Un nombre : 1 ou 2';
/** A number in a formula: a decimal comma. */
const t = (v) => {
  const [whole, frac] = String(v).split('.');
  return frac ? `${whole}{,}${frac}` : whole;
};
const q = (o) => ({ type: 'rational', format: DEC, seconds: 60, ...o });
/** A product or a quotient of the case's numbers, freed from the float's dust. */
const exact = (v) => Math.round(v * 1e6) / 1e6;
/** The quotient a / b, which must be a decimal of at most three places. */
const ratio = (a, b) => {
  const v = exact(a / b);
  if (exact(v * 1000) !== Math.round(v * 1000)) throw new Error(`bank: ${a} / ${b} is not a short decimal`);
  return v;
};
/** Where O stands in an order « X, O, Y » — and the PATTERN of an order (the front letter, O, the rear letter). */
const rank = (order) => order.indexOf('O') + 1;
const pattern = (order, [front]) => order.map((l) => (l === 'O' ? 'O' : l === front ? 'f' : 'r')).join('');
const same = (o1, l1, o2, l2) => pattern(o1, l1) === pattern(o2, l2);
const list = (o) => `$${o.join(', ')}$`;

// —— level 1 ——
/** L1 — two lines through O: the rank of O on one, then « same order? » as a code. */
const ordre = {
  title: 'L’ordre des points',
  tags: ['points alignés', 'même ordre', 'réciproque de Thalès'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    [
      ['E', 'F'],
      ['E', 'O', 'F'],
      ['G', 'H'],
      ['G', 'O', 'H'],
    ],
    [
      ['R', 'S'],
      ['O', 'R', 'S'],
      ['U', 'V'],
      ['O', 'U', 'V'],
    ],
    [
      ['K', 'L'],
      ['K', 'O', 'L'],
      ['P', 'Q'],
      ['O', 'P', 'Q'],
    ],
    [
      ['A', 'D'],
      ['A', 'O', 'D'],
      ['B', 'C'],
      ['B', 'C', 'O'],
    ],
    [
      ['T', 'W'],
      ['W', 'T', 'O'],
      ['Y', 'Z'],
      ['Z', 'Y', 'O'],
    ],
  ],
  build: ([l1, o1, l2, o2]) => {
    const yes = same(o1, l1, o2, l2);
    const code = yes ? 1 : 2;
    return {
      statement: `Les droites $(${l1.join('')})$ et $(${l2.join('')})$ se coupent en $O$. Sur la droite $(${l1.join('')})$, les points sont placés dans l’ordre ${list(o1)} ; sur la droite $(${l2.join('')})$, dans l’ordre ${list(o2)}.`,
      questions: [
        q({
          ask: `Sur la droite $(${l2.join('')})$, à quel rang est le point $O$ ? Écris $1$, $2$ ou $3$.`,
          answer: rank(o2),
          result: `${rank(o2)}`,
          format: CODE3,
          look: 'Lis l’ordre de la droite dans l’énoncé, de gauche à droite.',
          direction: `L’ordre est ${list(o2)} : compte la place de $O$.`,
          right: `Dans ${list(o2)}, $O$ est au rang ${rank(o2)}.`,
          wrong: 'Le rang est la place du point dans l’ordre écrit : premier, deuxième ou troisième.',
          lines: [`${list(o2)} : $O$ au rang ${rank(o2)}`],
          seconds: 30,
        }),
        q({
          ask: `Les points $${l1[0]}, O, ${l1[1]}$ et $${l2[0]}, O, ${l2[1]}$ sont-ils alignés dans le même ordre ? Écris $1$ pour oui, $2$ pour non.`,
          answer: code,
          result: `${code} (${yes ? 'même ordre' : 'pas le même ordre'})`,
          format: CODE2,
          look: `Compare la place de $O$ et celle de $${l1[0]}$ et $${l2[0]}$ sur chaque droite.`,
          direction: `Sur chaque droite, regarde si $O$ est entre les deux autres points, ou de quel côté.`,
          right: yes
            ? `${list(o1)} et ${list(o2)} : les points correspondants sont aux mêmes places, c’est le même ordre.`
            : `${list(o1)} et ${list(o2)} : $O$ n’a pas la même place par rapport aux deux autres points.`,
          wrong: 'Le même ordre : $O$ a la même place sur les deux droites, et les points correspondants aussi.',
          lines: [`${list(o1)} et ${list(o2)} : ${yes ? 'même ordre' : 'pas le même ordre'}`],
          seconds: 45,
        }),
      ],
    };
  },
};

/** L1 — two lengths on each line: each ratio, as an exact decimal. */
const rapport = {
  title: 'Un rapport de longueurs',
  tags: ['rapport', 'quotient', 'réciproque de Thalès'],
  point: 'P2',
  points: '02',
  minutes: 3,
  cases: [
    [['A', 'B', 'C', 'D'], 16.9, 26, 40.3, 62],
    [['E', 'F', 'G', 'H'], 18.9, 45, 23.1, 55],
    [['R', 'S', 'T', 'U'], 25.2, 35, 68.4, 95],
    [['K', 'L', 'M', 'N'], 28.8, 45, 54.4, 85],
    [['P', 'Q', 'V', 'W'], 11.1, 74, 14.7, 98],
  ],
  build: ([[a, b, c, d], oa, ob, oc, od]) => {
    const one = (x, y, vx, vy) => {
      const v = ratio(vx, vy);
      return q({
        ask: `Calcule $\\dfrac{O${x}}{O${y}}$.`,
        answer: v,
        result: `$${t(v)}$`,
        look: `Le rapport se lit sur une seule droite : $O${x}$ et $O${y}$.`,
        direction: `Divise $${t(vx)}$ par $${t(vy)}$.`,
        right: `$\\dfrac{${t(vx)}}{${t(vy)}} = ${t(v)}$.`,
        wrong: 'Le numérateur est la longueur du haut du rapport : vérifie le sens de la division.',
        lines: [`$\\dfrac{O${x}}{O${y}} = \\dfrac{${t(vx)}}{${t(vy)}} = ${t(v)}$`],
        seconds: 50,
      });
    };
    return {
      statement: `Les points $${a}, O, ${b}$ sont alignés dans cet ordre, ainsi que $${c}, O, ${d}$. $O${a} = ${t(oa)}$ cm, $O${b} = ${t(ob)}$ cm, $O${c} = ${t(oc)}$ cm et $O${d} = ${t(od)}$ cm.`,
      questions: [one(a, b, oa, ob), one(c, d, oc, od)],
    };
  },
};

// —— level 2 ——
/** L2 — the two ratios, then « equal? » as a code. */
const comparer = {
  title: 'Comparer deux rapports',
  tags: ['rapports', 'égalité', 'réciproque de Thalès'],
  point: 'P2',
  points: '03',
  minutes: 4,
  cases: [
    [28.6, 65, 41.8, 95],
    [16.2, 45, 23.1, 66],
    [13.8, 15, 59.8, 65],
    [18.2, 65, 26.1, 90],
    [27.9, 45, 58.9, 95],
  ],
  build: ([om, ob, on, oc]) => {
    const r1 = ratio(om, ob);
    const r2 = ratio(on, oc);
    const eq = r1 === r2;
    const one = (x, y, vx, vy, v) =>
      q({
        ask: `Calcule $\\dfrac{${x}}{${y}}$.`,
        answer: v,
        result: `$${t(v)}$`,
        look: 'Un rapport est un quotient : la première longueur divisée par la seconde.',
        direction: `Divise $${t(vx)}$ par $${t(vy)}$.`,
        right: `$${t(vx)} \\div ${t(vy)} = ${t(v)}$.`,
        wrong: 'Vérifie le sens de la division, puis la virgule.',
        lines: [`$\\dfrac{${x}}{${y}} = \\dfrac{${t(vx)}}{${t(vy)}} = ${t(v)}$`],
        seconds: 50,
      });
    return {
      statement: `Les points $M, O, B$ sont alignés dans cet ordre, ainsi que $N, O, C$. $OM = ${t(om)}$ cm, $OB = ${t(ob)}$ cm, $ON = ${t(on)}$ cm et $OC = ${t(oc)}$ cm.`,
      questions: [
        one('OM', 'OB', om, ob, r1),
        one('ON', 'OC', on, oc, r2),
        q({
          ask: 'Les deux rapports sont-ils égaux ? Écris $1$ pour oui, $2$ pour non.',
          answer: eq ? 1 : 2,
          result: eq ? '1 (égaux)' : '2 (différents)',
          format: CODE2,
          look: 'Compare les deux quotients exacts que tu viens de calculer.',
          direction: `$${t(r1)}$ et $${t(r2)}$ : sont-ils le même nombre ?`,
          right: eq
            ? `$${t(r1)} = ${t(r2)}$ : les rapports sont égaux.`
            : `$${t(r1)} \\neq ${t(r2)}$ : les rapports sont différents.`,
          wrong: 'Deux rapports sont égaux seulement si leurs quotients exacts sont le même nombre.',
          lines: [eq ? `$${t(r1)} = ${t(r2)}$` : `$${t(r1)} \\neq ${t(r2)}$`],
          seconds: 30,
        }),
      ],
    };
  },
};

/** L2 — the cross products, then « equal ratios? » as a code. */
const croix = {
  title: 'Les produits en croix',
  tags: ['produits en croix', 'rapports', 'réciproque de Thalès'],
  point: 'P2',
  points: '03',
  minutes: 4,
  cases: [
    [4.5, 12, 6.3, 16.8],
    [5.2, 17, 7.3, 24],
    [11.7, 15, 42.9, 55],
    [8.8, 32, 15.4, 56],
    [19.5, 30, 20.2, 31],
  ],
  build: ([om, ob, on, oc]) => {
    const p1 = exact(om * oc);
    const p2 = exact(ob * on);
    const eq = p1 === p2;
    const prod = (x, y, vx, vy, v) =>
      q({
        ask: `Calcule $${x} \\times ${y}$.`,
        answer: v,
        result: `$${t(v)}$`,
        look: 'Un produit en croix : le haut d’un rapport par le bas de l’autre.',
        direction: `Multiplie $${t(vx)}$ par $${t(vy)}$.`,
        right: `$${t(vx)} \\times ${t(vy)} = ${t(v)}$.`,
        wrong: 'Pose la multiplication, puis place la virgule.',
        lines: [`$${t(vx)} \\times ${t(vy)} = ${t(v)}$`],
        seconds: 60,
      });
    return {
      statement: `Les points $M, O, B$ sont alignés dans cet ordre, ainsi que $N, O, C$. $OM = ${t(om)}$ cm, $OB = ${t(ob)}$ cm, $ON = ${t(on)}$ cm et $OC = ${t(oc)}$ cm. On veut savoir si $\\dfrac{OM}{OB} = \\dfrac{ON}{OC}$.`,
      questions: [
        prod('OM', 'OC', om, oc, p1),
        prod('OB', 'ON', ob, on, p2),
        q({
          ask: 'Les rapports $\\dfrac{OM}{OB}$ et $\\dfrac{ON}{OC}$ sont-ils égaux ? Écris $1$ pour oui, $2$ pour non.',
          answer: eq ? 1 : 2,
          result: eq ? '1 (égaux)' : '2 (différents)',
          format: CODE2,
          look: 'Deux quotients sont égaux exactement quand leurs produits en croix sont égaux.',
          direction: `Compare $${t(p1)}$ et $${t(p2)}$.`,
          right: eq
            ? `$${t(p1)} = ${t(p2)}$ : les rapports sont égaux.`
            : `$${t(p1)} \\neq ${t(p2)}$ : les rapports sont différents.`,
          wrong: 'Les produits en croix décident : égaux, les rapports sont égaux ; différents, ils ne le sont pas.',
          lines: [eq ? `$${t(p1)} = ${t(p2)}$` : `$${t(p1)} \\neq ${t(p2)}$`],
          seconds: 30,
        }),
      ],
    };
  },
};

// —— level 3 ——
const CONCLURE = [
  'la réciproque du théorème de Thalès prouve que les droites sont parallèles',
  'la réciproque du théorème de Thalès ne permet pas de conclure',
];
/** L3 — the order and the two ratios: does the reciprocal prove the lines parallel? */
const conclure = {
  title: 'Conclure avec la réciproque',
  tags: ['réciproque de Thalès', 'parallèles', 'même ordre'],
  point: 'P3',
  points: '03',
  minutes: 5,
  cases: [
    [['R', 'O', 'S'], ['T', 'O', 'U'], 11.2, 35, 27.2, 85],
    [['R', 'O', 'S'], ['O', 'T', 'U'], 30.8, 35, 83.6, 95],
    [['O', 'R', 'S'], ['O', 'T', 'U'], 10.4, 65, 14.4, 90],
    [['R', 'O', 'S'], ['T', 'O', 'U'], 17.1, 45, 27.3, 70],
    [['R', 'O', 'S'], ['U', 'T', 'O'], 23.1, 35, 62.7, 95],
  ],
  build: ([o1, o2, or, os, ot, ou]) => {
    const r1 = ratio(or, os);
    const r2 = ratio(ot, ou);
    const order = same(o1, ['R'], o2, ['T']);
    const yes = order && r1 === r2;
    const code = yes ? 1 : 2;
    const ratioQ = (x, y, vx, vy, v) =>
      q({
        ask: `Calcule $\\dfrac{${x}}{${y}}$.`,
        answer: v,
        result: `$${t(v)}$`,
        look: 'Chaque rapport reste sur sa droite.',
        direction: `Divise $${t(vx)}$ par $${t(vy)}$.`,
        right: `$${t(vx)} \\div ${t(vy)} = ${t(v)}$.`,
        wrong: 'Vérifie le sens de la division.',
        lines: [`$\\dfrac{${x}}{${y}} = ${t(v)}$`],
        seconds: 50,
        points: ['P2'],
      });
    return {
      statement: `Les droites $(RS)$ et $(TU)$ se coupent en $O$. Les points sont alignés dans l’ordre ${list(o1)} sur la première, ${list(o2)} sur la seconde. $OR = ${t(or)}$ cm, $OS = ${t(os)}$ cm, $OT = ${t(ot)}$ cm et $OU = ${t(ou)}$ cm.`,
      questions: [
        ratioQ('OR', 'OS', or, os, r1),
        ratioQ('OT', 'OU', ot, ou, r2),
        q({
          ask: `Écris $1$ si « ${CONCLURE[0]} », $2$ si « ${CONCLURE[1]} ».`,
          answer: code,
          result: `${code}`,
          format: CODE2,
          look: 'La réciproque demande deux choses : le même ordre, et des rapports égaux.',
          direction: `Compare ${list(o1)} et ${list(o2)}, puis $${t(r1)}$ et $${t(r2)}$.`,
          right: yes
            ? 'Même ordre et rapports égaux : d’après la réciproque du théorème de Thalès, $(RT) \\parallel (SU)$.'
            : order
              ? `Les rapports $${t(r1)}$ et $${t(r2)}$ sont différents : la réciproque ne s’applique pas.`
              : 'Les points ne sont pas dans le même ordre : la réciproque ne s’applique pas.',
          wrong: 'Vérifie l’ordre d’abord, puis l’égalité exacte des rapports.',
          lines: [yes ? '$(RT) \\parallel (SU)$' : 'la réciproque ne s’applique pas'],
          seconds: 40,
          points: ['P3', 'P1'],
        }),
      ],
    };
  },
};

const PROPS = ['la réciproque du théorème de Thalès', 'le théorème de Thalès'];
/** L3 — to prove a parallelism, or to compute with one: which property, then its number. */
const propriete = {
  title: 'Quelle propriété citer',
  tags: ['réciproque de Thalès', 'théorème de Thalès', 'rédaction'],
  point: 'P3',
  points: '03',
  minutes: 5,
  cases: [
    ['prove', 22.1, 34, 29.9, 46, 0],
    ['thales', 7, 20, 26, null, 1],
    ['prove', 27.9, 45, 52.7, 85, 1],
    ['thales', 9, 12.5, 30, null, 0],
    ['prove', 7.7, 35, 20.9, 95, 0],
  ],
  build: ([kind, om, ob, x, y, swap]) => {
    const order = swap ? [1, 0] : [0, 1];
    const right = kind === 'prove' ? 0 : 1;
    const code = order.indexOf(right) + 1;
    const codes = order.map((k, i) => `$${i + 1}$ pour « ${PROPS[k]} »`).join(', ');
    const prove = kind === 'prove';
    const statement = prove
      ? `Les points $M, O, B$ sont alignés dans cet ordre, ainsi que $N, O, C$. $OM = ${t(om)}$ cm, $OB = ${t(ob)}$ cm, $ON = ${t(x)}$ cm et $OC = ${t(y)}$ cm. On veut démontrer que $(MN)$ et $(BC)$ sont parallèles.`
      : `Les points $M, O, B$ sont alignés dans cet ordre, ainsi que $N, O, C$, et on sait que $(MN) \\parallel (BC)$. $OM = ${t(om)}$ cm, $OB = ${t(ob)}$ cm et $OC = ${t(x)}$ cm. On veut calculer $ON$.`;
    const value = prove ? ratio(om, ob) : exact((x * om) / ob);
    return {
      statement,
      questions: [
        q({
          ask: `Quelle propriété faut-il citer ? Écris ${codes}.`,
          answer: code,
          result: `${code} (${PROPS[right]})`,
          format: CODE2,
          look: 'Que sait-on déjà, et que veut-on obtenir : un parallélisme, ou une longueur ?',
          direction: prove
            ? 'On veut arriver à des droites parallèles : la propriété doit les conclure.'
            : 'On part de droites parallèles pour trouver une longueur.',
          right: prove
            ? 'Pour démontrer un parallélisme : la réciproque du théorème de Thalès.'
            : 'Les droites sont parallèles, on cherche une longueur : le théorème de Thalès.',
          wrong: 'Le théorème de Thalès part de droites parallèles ; sa réciproque y arrive.',
          lines: [PROPS[right]],
          seconds: 40,
        }),
        q({
          ask: prove ? 'Calcule $\\dfrac{OM}{OB}$.' : 'Calcule $ON$, en cm.',
          answer: value,
          result: prove ? `$${t(value)}$` : `$${t(value)}$ cm`,
          look: prove
            ? 'Le premier rapport se lit sur la droite $(MB)$.'
            : 'Les droites sont parallèles : $\\dfrac{ON}{OC} = \\dfrac{OM}{OB}$.',
          direction: prove ? `Divise $${t(om)}$ par $${t(ob)}$.` : `$ON = ${t(x)} \\times ${t(om)} \\div ${t(ob)}$.`,
          right: prove
            ? `$${t(om)} \\div ${t(ob)} = ${t(value)}$.`
            : `$ON = \\dfrac{${t(x)} \\times ${t(om)}}{${t(ob)}} = ${t(value)}$ cm.`,
          wrong: prove ? 'Vérifie le sens de la division.' : 'Écris l’égalité des rapports, puis un produit en croix.',
          lines: [prove ? `$\\dfrac{OM}{OB} = ${t(value)}$` : `$ON = ${t(value)}$ cm`],
          seconds: 70,
          points: prove ? ['P2'] : ['P3'],
        }),
      ],
    };
  },
};

// —— level 4 ——
/** L4 — three lengths given: the ratio, then the fourth length that makes the lines parallel. */
const longueur = {
  title: 'La longueur qui rend parallèles',
  tags: ['réciproque de Thalès', 'rapports égaux', 'longueur'],
  point: 'P2',
  points: '04',
  minutes: 6,
  cases: [
    [13, 20, 16.9],
    [8.4, 24, 9.8],
    [18.4, 20, 34.5],
    [5.4, 15, 8.1],
    [12.4, 40, 9.3],
  ],
  build: ([om, ob, on]) => {
    const k = ratio(om, ob);
    const oc = exact(on / k);
    return {
      statement: `Les points $M, O, B$ sont alignés dans cet ordre, ainsi que $N, O, C$. $OM = ${t(om)}$ cm, $OB = ${t(ob)}$ cm et $ON = ${t(on)}$ cm. Le point $C$ peut glisser sur sa droite.`,
      questions: [
        q({
          ask: 'Calcule $\\dfrac{OM}{OB}$.',
          answer: k,
          result: `$${t(k)}$`,
          look: 'Le rapport de la droite dont on connaît les deux longueurs.',
          direction: `Divise $${t(om)}$ par $${t(ob)}$.`,
          right: `$${t(om)} \\div ${t(ob)} = ${t(k)}$.`,
          wrong: 'Vérifie le sens de la division.',
          lines: [`$\\dfrac{OM}{OB} = ${t(k)}$`],
          seconds: 50,
        }),
        q({
          ask: 'Quelle longueur $OC$, en cm, rend les droites $(MN)$ et $(BC)$ parallèles ?',
          answer: oc,
          result: `$${t(oc)}$ cm`,
          look: 'Même ordre : il faut $\\dfrac{ON}{OC} = \\dfrac{OM}{OB}$.',
          direction: `$\\dfrac{${t(on)}}{OC} = ${t(k)}$ : divise $${t(on)}$ par $${t(k)}$.`,
          right: `$OC = ${t(on)} \\div ${t(k)} = ${t(oc)}$ cm ; alors $\\dfrac{ON}{OC} = ${t(k)}$.`,
          wrong: 'Ni la même différence, ni le rapport retourné : c’est le même rapport qu’il faut garder.',
          lines: [`$OC = ${t(on)} \\div ${t(k)} = ${t(oc)}$ cm`],
          seconds: 90,
        }),
      ],
    };
  },
};

/** L4 — two quotients equal once rounded: the cross products decide. */
const arrondis = {
  title: 'Des quotients arrondis',
  tags: ['produits en croix', 'arrondi', 'réciproque de Thalès'],
  point: 'P2',
  points: '04',
  minutes: 5,
  cases: [
    ['Léa', 13.4, 21, 16.6, 26],
    ['Noé', 11.9, 34, 16.1, 46],
    ['Inès', 25.7, 31, 28.2, 34],
    ['Hugo', 14.3, 22, 18.2, 28],
    ['Lina', 19.1, 27, 24.8, 35],
  ],
  build: ([who, om, ob, on, oc]) => {
    const round2 = (v) => Math.round(v * 100) / 100;
    const shown = round2(om / ob);
    if (shown !== round2(on / oc)) throw new Error(`bank: ${who}'s quotients do not round alike`);
    const p1 = exact(om * oc);
    const p2 = exact(ob * on);
    const eq = p1 === p2;
    const prod = (x, y, vx, vy, v) =>
      q({
        ask: `Calcule $${x} \\times ${y}$.`,
        answer: v,
        result: `$${t(v)}$`,
        look: 'Un produit en croix : le haut d’un rapport par le bas de l’autre.',
        direction: `Multiplie $${t(vx)}$ par $${t(vy)}$.`,
        right: `$${t(vx)} \\times ${t(vy)} = ${t(v)}$.`,
        wrong: 'Pose la multiplication, puis place la virgule.',
        lines: [`$${t(vx)} \\times ${t(vy)} = ${t(v)}$`],
        seconds: 60,
      });
    return {
      statement: `Les points $M, O, B$ sont alignés dans cet ordre, ainsi que $N, O, C$. $OM = ${t(om)}$ cm, $OB = ${t(ob)}$ cm, $ON = ${t(on)}$ cm et $OC = ${t(oc)}$ cm. ${who} arrondit les deux rapports au centième, trouve $${t(shown)}$ les deux fois et conclut que $(MN) \\parallel (BC)$.`,
      questions: [
        prod('OM', 'OC', om, oc, p1),
        prod('OB', 'ON', ob, on, p2),
        q({
          ask: `La conclusion de ${who} est-elle prouvée ? Écris $1$ pour oui, $2$ pour non.`,
          answer: eq ? 1 : 2,
          result: eq ? '1 (prouvée)' : '2 (pas prouvée)',
          format: CODE2,
          look: 'Deux arrondis égaux ne prouvent rien : seuls les quotients exacts comptent.',
          direction: `Compare les produits en croix $${t(p1)}$ et $${t(p2)}$.`,
          right: eq
            ? `$${t(p1)} = ${t(p2)}$ : les rapports sont égaux exactement, la réciproque prouve le parallélisme.`
            : `$${t(p1)} \\neq ${t(p2)}$ : les rapports ne sont pas égaux, la réciproque ne prouve rien.`,
          wrong: 'Les produits en croix disent si les quotients exacts sont égaux.',
          lines: [eq ? `$${t(p1)} = ${t(p2)}$` : `$${t(p1)} \\neq ${t(p2)}$`],
          seconds: 40,
          points: ['P2', 'P3'],
        }),
      ],
    };
  },
};

// —— level 5 ——
const BREVET = [
  'les droites sont parallèles, d’après la réciproque du théorème de Thalès',
  'la réciproque du théorème de Thalès ne permet pas de conclure',
];
/** L5 — an everyday X: the two ratios, then the conclusion of a brevet question. */
const brevet = {
  title: 'Un exercice de brevet',
  tags: ['réciproque de Thalès', 'brevet', 'problème'],
  point: 'P3',
  points: '05',
  minutes: 8,
  brevet: 2,
  cases: [
    [
      'Les deux pieds d’une table pliante',
      'le plateau',
      'le sol',
      ['A', 'O', 'B'],
      ['C', 'O', 'D'],
      38.7,
      45,
      55.9,
      65,
    ],
    [
      'Les deux montants d’un étendoir à linge',
      'la barre du haut',
      'la barre du bas',
      ['A', 'O', 'B'],
      ['C', 'O', 'D'],
      20.7,
      45,
      43.7,
      95,
    ],
    ['Les deux pieds d’un tréteau', 'la planche', 'le sol', ['A', 'O', 'B'], ['O', 'C', 'D'], 27.9, 45, 37.2, 60],
    ['Les deux pieds d’une chaise pliante', 'l’assise', 'le sol', ['A', 'O', 'B'], ['C', 'O', 'D'], 41.6, 65, 56.7, 90],
    [
      'Les deux côtés d’un porte-revues',
      'la barre du haut',
      'le fond',
      ['O', 'A', 'B'],
      ['O', 'C', 'D'],
      9.1,
      26,
      11.9,
      34,
    ],
  ],
  build: ([thing, top, bottom, o1, o2, oa, ob, oc, od]) => {
    const r1 = ratio(oa, ob);
    const r2 = ratio(oc, od);
    const order = same(o1, ['A'], o2, ['C']);
    const yes = order && r1 === r2;
    const code = yes ? 1 : 2;
    const ratioQ = (x, y, vx, vy, v) =>
      q({
        ask: `Calcule $\\dfrac{${x}}{${y}}$.`,
        answer: v,
        result: `$${t(v)}$`,
        look: 'Chaque rapport reste sur sa droite.',
        direction: `Divise $${t(vx)}$ par $${t(vy)}$.`,
        right: `$${t(vx)} \\div ${t(vy)} = ${t(v)}$.`,
        wrong: 'Vérifie le sens de la division.',
        lines: [`$\\dfrac{${x}}{${y}} = ${t(v)}$`],
        seconds: 60,
        points: ['P2'],
      });
    return {
      statement: `${thing} se croisent en $O$ (figure sans respecter l’échelle). Les points sont alignés dans l’ordre ${list(o1)} et ${list(o2)}. $OA = ${t(oa)}$ cm, $OB = ${t(ob)}$ cm, $OC = ${t(oc)}$ cm et $OD = ${t(od)}$ cm. ${top[0].toUpperCase()}${top.slice(1)} est porté par $(AC)$, ${bottom} par $(BD)$.`,
      questions: [
        ratioQ('OA', 'OB', oa, ob, r1),
        ratioQ('OC', 'OD', oc, od, r2),
        q({
          ask: `${top[0].toUpperCase()}${top.slice(1)} est-il parallèle à ${bottom} ? Écris $1$ si « ${BREVET[0]} », $2$ si « ${BREVET[1]} ».`,
          answer: code,
          result: `${code}`,
          format: CODE2,
          look: 'Deux conditions : le même ordre, et des rapports égaux.',
          direction: `Compare ${list(o1)} et ${list(o2)}, puis $${t(r1)}$ et $${t(r2)}$.`,
          right: yes
            ? 'On sait que les points sont alignés dans le même ordre et que les rapports sont égaux. Or, d’après la réciproque du théorème de Thalès, $(AC) \\parallel (BD)$.'
            : order
              ? `Les rapports $${t(r1)}$ et $${t(r2)}$ sont différents : la réciproque ne conclut pas.`
              : 'Les points ne sont pas dans le même ordre : la réciproque ne conclut pas.',
          wrong: 'Vérifie l’ordre, puis l’égalité exacte des rapports.',
          lines: [yes ? '$(AC) \\parallel (BD)$' : 'la réciproque ne conclut pas'],
          seconds: 60,
          points: ['P3', 'P1'],
        }),
      ],
    };
  },
};

const CONTRA = [
  'parallèles, d’après la réciproque du théorème de Thalès',
  'pas parallèles, d’après la contraposée du théorème de Thalès',
];
/** L5 — beyond the 2020 programme: same order, equal ratios or not — parallel, or provably not. */
const contraposee = {
  title: 'La contraposée, hors programme',
  tags: ['contraposée', 'hors programme', 'non parallèles'],
  point: 'P4',
  points: '05',
  minutes: 6,
  brevet: 2,
  cases: [
    [13.3, 35, 34.2, 90],
    [8.1, 45, 17.1, 95],
    [23.4, 45, 35.1, 65],
    [11.7, 45, 18.9, 70],
    [65.1, 70, 83.7, 90],
  ],
  build: ([om, ob, on, oc]) => {
    const r1 = ratio(om, ob);
    const r2 = ratio(on, oc);
    const eq = r1 === r2;
    const code = eq ? 1 : 2;
    const ratioQ = (x, y, vx, vy, v) =>
      q({
        ask: `Calcule $\\dfrac{${x}}{${y}}$.`,
        answer: v,
        result: `$${t(v)}$`,
        look: 'Chaque rapport reste sur sa droite.',
        direction: `Divise $${t(vx)}$ par $${t(vy)}$.`,
        right: `$${t(vx)} \\div ${t(vy)} = ${t(v)}$.`,
        wrong: 'Vérifie le sens de la division.',
        lines: [`$\\dfrac{${x}}{${y}} = ${t(v)}$`],
        seconds: 50,
        points: ['P2'],
      });
    return {
      statement: `Hors programme en 2020, au programme en 2028. Les points $M, O, B$ sont alignés dans cet ordre, ainsi que $N, O, C$. $OM = ${t(om)}$ cm, $OB = ${t(ob)}$ cm, $ON = ${t(on)}$ cm et $OC = ${t(oc)}$ cm.`,
      questions: [
        ratioQ('OM', 'OB', om, ob, r1),
        ratioQ('ON', 'OC', on, oc, r2),
        q({
          ask: `Les droites $(MN)$ et $(BC)$ sont-elles parallèles ? Écris $1$ pour « ${CONTRA[0]} », $2$ pour « ${CONTRA[1]} ».`,
          answer: code,
          result: `${code}`,
          format: CODE2,
          look: 'Le même ordre est donné : tout se joue sur l’égalité des rapports.',
          direction: `Compare $${t(r1)}$ et $${t(r2)}$.`,
          right: eq
            ? 'Rapports égaux, même ordre : d’après la réciproque du théorème de Thalès, $(MN) \\parallel (BC)$.'
            : `$${t(r1)} \\neq ${t(r2)}$, même ordre : d’après la contraposée du théorème de Thalès, $(MN)$ et $(BC)$ ne sont pas parallèles.`,
          wrong:
            'Même ordre : des rapports égaux donnent des parallèles ; des rapports différents, des droites qui se coupent.',
          lines: [eq ? '$(MN) \\parallel (BC)$' : '$(MN)$ et $(BC)$ ne sont pas parallèles'],
          seconds: 50,
        }),
      ],
    };
  },
};

export default {
  levels: {
    1: [ordre, rapport],
    2: [comparer, croix],
    3: [conclure, propriete],
    4: [longueur, arrondis],
    5: [brevet, contraposee],
  },
};
