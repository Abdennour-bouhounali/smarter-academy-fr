/**
 * Lesson 3 — « Factoriser une différence de deux carrés » (3e, unit « Développer et factoriser »).
 * Learning points: P1 expand (a + b)(a − b) and recognise a² − b²; P2 recognise a² − b² and name a and b;
 * P3 factorise a² − b²; P4 expand and factorise with (a + b)² and (a − b)².
 * Situation: a SQUARE terrace of side a with a square pond of side b in its corner; the slabs arrive on rectangular
 * pallets — can what is left around the pond make ONE rectangle?
 */
import {
  mount,
  el,
  text,
  poly,
  side,
  person,
  zeroArt,
  backdrop,
  FILL,
  NEG,
  G,
  piece,
  drag,
  moveTo,
  inside,
  line,
  zero,
  chest,
  good,
  bad,
  hint,
  done,
  setSolver,
  SFX,
  burst,
  wait,
} from './core.js';
import { canceller, corner, namer, order, terraceTest, holesMsg } from './gestures.js';
import { story, quiz, sprint, forge, written, brevet, fiche } from './panels.js';

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = (a) =>
  a
    .map((v) => [Math.random(), v])
    .sort((p, q) => p[0] - q[0])
    .map((p) => p[1]);
const W = (t) => ((t.style.fill = '#fff'), t);

// —— drawings of the story ——
/** The square terrace a × a with its square pond b × b in the bottom-right corner. */
function terraceArt(x, y, A, B, names = true) {
  el('rect', { x, y, width: A, height: A, rx: 8, fill: FILL.strip, stroke: '#0e1426', 'stroke-width': 3 });
  for (let k = 26; k < A; k += 26)
    el('path', {
      d: `M${x + k} ${y}v${A}M${x} ${y + k}h${A}`,
      stroke: '#0e1426',
      'stroke-opacity': 0.18,
      'stroke-width': 2,
    });
  el('rect', {
    x: x + A - B,
    y: y + A - B,
    width: B,
    height: B,
    rx: 8,
    fill: '#4aa8e8',
    stroke: '#0e1426',
    'stroke-width': 3,
  });
  el('path', {
    d: `M${x + A - B + 16} ${y + A - B / 2}q12 -8 24 0t24 0`,
    stroke: '#fff',
    'stroke-opacity': 0.6,
    'stroke-width': 3,
    fill: 'none',
  });
  if (!names) return;
  W(text('a', x + A / 2, y - 14, 26));
  W(text('a', x - 22, y + (A - B) / 2 + 8, 26));
  W(text('b', x + A - B / 2, y + A + 28, 24));
  W(text('b', x + A + 20, y + A - B / 2 + 8, 24));
}
function pallet(x, y, w, h, label) {
  el('rect', { x: x - 8, y, width: w + 16, height: 16, rx: 3, fill: '#8a5a2b' });
  [x - 4, x + w / 2 - 8, x + w - 12].forEach((px) =>
    el('rect', { x: px, y: y + 16, width: 16, height: 12, fill: '#6b4420' }),
  );
  el('rect', { x, y: y - h, width: w, height: h, rx: 5, fill: FILL.strip, stroke: '#0e1426', 'stroke-width': 3 });
  for (let k = 22; k < w; k += 22)
    el('path', { d: `M${x + k} ${y - h}v${h}`, stroke: '#0e1426', 'stroke-opacity': 0.2, 'stroke-width': 2 });
  W(text(label, x + w / 2, y - h - 14, 18));
}
const art = {
  terrace() {
    backdrop();
    person(null, 170, 222, { shirt: '#4a8fe0', hair: '#1c1c1c', s: 1.35 });
    zeroArt(null, 830, 300, 1.7, 'a²');
    terraceArt(380, 100, 240, 88);
  },
  pallets() {
    backdrop();
    zeroArt(null, 160, 300, 1.9, '▭');
    pallet(320, 380, 150, 70, 'L × l');
    pallet(530, 380, 110, 120, 'L × l');
    pallet(700, 380, 190, 50, 'L × l');
    el('rect', { x: 380, y: 92, width: 420, height: 48, rx: 14, fill: '#0e1426', opacity: 0.85 });
    W(text('une palette = UN rectangle', 590, 124, 22));
  },
  question() {
    backdrop();
    zeroArt(null, 880, 300, 1.5, '?');
    terraceArt(110, 100, 240, 88);
    el('rect', { x: 120, y: 180, width: 124, height: 40, rx: 10, fill: '#0e1426', opacity: 0.8 });
    W(text('a² − b²', 182, 208, 22));
    el('path', {
      d: 'M392 226h70m-16 -14l16 14-16 14',
      stroke: '#fff',
      'stroke-width': 5,
      fill: 'none',
      'stroke-linecap': 'round',
    });
    el('rect', {
      x: 490,
      y: 160,
      width: 300,
      height: 140,
      rx: 10,
      fill: 'none',
      stroke: '#ffd27a',
      'stroke-width': 4,
      'stroke-dasharray': '12 9',
    });
    W(text('UN rectangle ?', 640, 238, 26));
    W(text('? × ?', 640, 330, 24));
  },
};

// —— the forge of key 1: the board lays (x + 4)(x − 4); the strips cancel; his rule announces the unit slabs ——
const RULE1 = { '− a²': -16, '+ a²': 16, '− 2a': -8, '− a': -4 };
function minis(g, n, x0, y0) {
  for (let i = 0; i < Math.abs(n); i++)
    el('rect', { x: x0 + i * 15, y: y0, width: 12, height: 12, rx: 2, fill: n < 0 ? NEG : FILL.unit }, g);
}
function productTest(said) {
  const a = 4;
  document.getElementById('ptest')?.remove();
  const g = el('g', { id: 'ptest' });
  el('rect', { x: 30, y: 90, width: 490, height: 380, rx: 16, fill: 'var(--bed)' }, g);
  text(`(x + ${a})(x − ${a}) posé sur la table`, 275, 74, 18, 'soft', g);
  const [ox, oy, s, u] = [64, 116, 130, 28];
  el('rect', { x: ox + 2, y: oy + 2, width: s - 4, height: s - 4, rx: 7, fill: FILL.sq }, g);
  W(text('x²', ox + s / 2, oy + s / 2 + 8, 24, '', g));
  const strips = [];
  for (let i = 0; i < a; i++)
    strips.push(
      el('rect', { x: ox + s + 8 + i * u + 2, y: oy + 2, width: u - 4, height: s - 4, rx: 5, fill: FILL.strip }, g),
    );
  for (let j = 0; j < a; j++)
    strips.push(el('rect', { x: ox + 2, y: oy + s + 8 + j * u + 2, width: s - 4, height: u - 4, rx: 5, fill: NEG }, g));
  for (let j = 0; j < a; j++)
    for (let i = 0; i < a; i++)
      el(
        'rect',
        { x: ox + s + 8 + i * u + 2, y: oy + s + 8 + j * u + 2, width: u - 4, height: u - 4, rx: 4, fill: NEG },
        g,
      );
  text(`+ ${a}x`, ox + s + 8 + (a * u) / 2, oy - 8, 17, '', g);
  text(`− ${a}x`, ox + s / 2, oy + s + 8 + a * u + 22, 17, '', g);
  text(`${a} × ${a} = ${a * a} dalles 1`, ox + s + 8 + (a * u) / 2 + 30, oy + s + 8 + a * u + 22, 16, '', g);
  strips.forEach((r) =>
    r.animate([{ opacity: 1 }, { opacity: 0.16 }], { duration: 500, delay: 500, fill: 'forwards' }),
  );
  const t1 = text(`+ ${a}x − ${a}x = 0`, 430, 170, 19, '', g),
    t2 = text('les bandes', 430, 200, 15, 'soft', g),
    t3 = text('s’annulent', 430, 220, 15, 'soft', g);
  [t1, t2, t3].forEach((t) =>
    t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 900, fill: 'backwards' }),
  );
  text(`le plateau : x² − ${a * a}`, 140, 414, 18, '', g).style.fill = 'var(--ok)';
  minis(g, -a * a, 262, 402);
  const mine = said ? RULE1[said] : null;
  const t = text(`ta règle : ${mine === null ? '?' : poly(1, 0, mine)}`, 140, 452, 18, '', g);
  if (mine !== null) {
    t.style.fill = mine === -a * a ? 'var(--ok)' : 'var(--hot)';
    minis(g, mine, 262, 440);
  }
  return mine;
}
function testDiff(pick) {
  const mine = productTest(pick.r);
  if (mine === -16)
    return {
      ok: true,
      line: '(x + 4)(x − 4) = x² − 16',
      msg: 'Les bandes s’annulent, il reste x² et 16 dalles à retirer : x² − 16. Ta règle tient.',
    };
  const why = mine > 0 ? 'Ta règle en pose 16, sans hachures.' : `Ta règle n’en annonce que ${-mine}.`;
  return {
    ok: false,
    line: `(x + 4)(x − 4) = ${poly(1, 0, mine)} ?`,
    msg: `Le plateau montre 4 × 4 = 16 dalles 1 à retirer. ${why}`,
  };
}

// —— the forge of key 3: his rule orders the terrace (x + 4)² ——
const VAL3 = { '2a': 8, a: 4, 'a²': 16 };
function testSquare(pick) {
  const n = [1, VAL3[pick.b], VAL3[pick.c]],
    r = terraceTest(4, 4, n);
  if (!r.empty && !r.over)
    return {
      ok: true,
      line: '(x + 4)² = x² + 8x + 16',
      msg: 'Terrasse x + 4 de côté : ta règle commande pile x² + 8x + 16. Les deux bandes de 4 : c’est le 2ab.',
    };
  return { ok: false, line: `(x + 4)² = ${poly(...n)} ?`, msg: holesMsg(r) };
}

// —— SORT — « Est-ce une différence de deux carrés ? »: drag each card into the bin « oui » or « non » ——
const CARDS = [
  { e: 'x² − 16', yes: true, why: '= x² − 4²' },
  { e: '4x² − 1', yes: true, why: '= (2x)² − 1²' },
  { e: '9x² − 25', yes: true, why: '= (3x)² − 5²' },
  { e: '49 − x²', yes: true, why: '= 7² − x²' },
  { e: 'x² + 16', yes: false, why: 'un plus, une somme', no: 'Un plus : x² + 16 est une somme, pas une différence.' },
  { e: 'x² − 4x', yes: false, why: '4x n’est pas un carré', no: '4x, ce sont 4 bandes x : pas une dalle carrée.' },
  { e: 'x² − 10', yes: false, why: '10 n’est pas un carré', no: '10 n’est le carré d’aucun entier : 3² = 9, 4² = 16.' },
  {
    e: '2x² − 9',
    yes: false,
    why: '2x² n’est pas un carré',
    no: '2x² n’est pas un carré : x² donne 1x², (2x)² donne 4x².',
  },
];
function sorter(intro) {
  zero(intro, CARDS.length);
  text('Glisse chaque carte dans son bac.', 480, 64, 18, 'soft');
  const bins = [
    { yes: true, px: 30, py: 236, pw: 440, ph: 300, title: 'oui : un carré − un carré' },
    { yes: false, px: 490, py: 236, pw: 440, ph: 300, title: 'non' },
  ];
  bins.forEach((b) => {
    el('rect', {
      x: b.px,
      y: b.py,
      width: b.pw,
      height: b.ph,
      rx: 16,
      fill: 'var(--bed)',
      stroke: b.yes ? 'var(--ok)' : 'var(--red)',
      'stroke-width': 3,
      'stroke-dasharray': '10 7',
    });
    text(b.title, b.px + b.pw / 2, b.py + 34, 21).style.fill = b.yes ? 'var(--ok)' : 'var(--red)';
    b.n = 0;
  });
  const cards = shuffle(CARDS).map((c, i) => {
    const hx = 30 + (i % 4) * 228,
      hy = 82 + Math.floor(i / 4) * 70;
    const p = piece(hx, hy, 200, 56, 'var(--panel2)');
    p.r.setAttribute('stroke', 'var(--sq)');
    p.r.setAttribute('stroke-width', 3);
    text(c.e, 100, 37, 25, '', p);
    return Object.assign(p, c, { hx, hy });
  });
  const left = () => cards.filter((c) => !c.in).length;
  const drop = (p, b) => {
    if (b.yes !== p.yes) {
      moveTo(p, p.hx, p.hy);
      line(p.yes ? `${p.e} ${p.why}` : `${p.e} : ${p.why}`);
      return bad(p.yes ? `${p.e} ${p.why} : un carré, un moins, un carré.` : p.no);
    }
    const x = b.px + 12 + (b.n % 2) * 216,
      y = b.py + 56 + Math.floor(b.n / 2) * 116;
    b.n++;
    p.in = true;
    p.style.pointerEvents = 'none';
    moveTo(p, x, y);
    p.r.setAttribute('stroke', b.yes ? 'var(--ok)' : 'var(--red)');
    text(p.why, x + 100, y + 82, 16, 'soft');
    good();
    SFX.snap();
    burst(x + 100, y + 28, b.yes ? 'var(--ok)' : 'var(--red)');
    line(p.yes ? `${p.e} ${p.why}` : `${p.e} : ${p.why}`);
    chest(left());
    if (!left()) {
      line('x² − 16 · 4x² − 1 · 9x² − 25 · 49 − x² : a² − b²');
      return done(
        'Quatre différences de deux carrés : un carré, un moins, un carré. Les autres ne se factorisent pas ainsi.',
      );
    }
    zero(
      p.yes
        ? `Oui : ${p.e} ${p.why}. Encore ${left()} carte${left() > 1 ? 's' : ''}.`
        : `Non : ${p.why}. Encore ${left()} carte${left() > 1 ? 's' : ''}.`,
      null,
    );
  };
  cards.forEach((p) =>
    drag(p, {
      move: (q, dx, dy) => !p.in && moveTo(p, p.hx + dx, p.hy + dy),
      end: (q, moved) => {
        if (p.in || G.busy) return;
        const b = bins.find((k) => inside(q, k));
        if (!moved || !b) return moveTo(p, p.hx, p.hy);
        drop(p, b);
      },
    }),
  );
  setSolver(async () => {
    for (const p of cards) {
      if (p.in || G.busy) continue;
      drop(
        p,
        bins.find((b) => b.yes === p.yes),
      );
      await wait(260);
    }
  });
  const first = cards.find((c) => c.yes);
  hint([first.hx + 100, first.hy + 28], [250, 380]);
  line('a² − b² : un carré, un moins, un carré');
}

// —— the sprint: three families of bare calculations, taken from the lesson's own computations ——
const three = (ans, ds) => ({ o: [ans, ...shuffle([...new Set(ds.filter((d) => d !== ans))]).slice(0, 2)], a: 0 });
function gen() {
  const fam = rnd(0, 2);
  if (fam === 0) {
    const a = rnd(1, 9);
    if (Math.random() < 0.3)
      return {
        q: `(2x + ${a})(2x − ${a})`,
        ...three(poly(4, 0, -a * a), [poly(2, 0, -a * a), poly(4, 0, a * a), poly(4, 0, -2 * a)]),
      };
    return {
      q: `(x + ${a})(x − ${a})`,
      ...three(poly(1, 0, -a * a), [poly(1, 0, a * a), poly(1, 0, -2 * a), poly(1, -2 * a, a * a)]),
    };
  }
  if (fam === 1) {
    const n = rnd(2, 9);
    return {
      q: poly(1, 0, -n * n),
      ...three(`(x + ${n})(x − ${n})`, [`(x − ${n})²`, `(x + ${n * n})(x − ${n * n})`, `(x + ${n})²`]),
    };
  }
  const a = rnd(1, 9),
    s = Math.random() < 0.5 ? 1 : -1;
  return {
    q: `(${side(s * a)})²`,
    ...three(poly(1, 2 * s * a, a * a), [
      poly(1, 0, a * a),
      poly(1, s * a, a * a),
      poly(1, 0, s * a * a),
      poly(1, 2 * s * a, s * a * a),
    ]),
  };
}

const LESSON = {
  id: 'l3',
  n: 3,
  title: 'Factoriser une différence de deux carrés',
  tagline: 'et les carrés d’une somme, d’une différence',
  world: 'Le chantier des dalles',
  hello:
    'Une cliente veut une terrasse carrée avec un bassin dans un coin. Et nos palettes sont rectangulaires… Clique la première étape.',
  goals: [
    'développer (a + b)(a − b) et reconnaître a² − b²',
    'reconnaître une différence de deux carrés et nommer a et b',
    'factoriser x² − 64 ou 4x² − 49',
    'développer et factoriser avec (a + b)² et (a − b)²',
  ],
  next: { title: 'Prouver avec des lettres', href: 'chantier-lecon-4.html' },
  steps: [
    {
      id: 'warm',
      name: 'Échauffement',
      icon: '⚡',
      gesture: 'toucher',
      text: 'Six calculs rapides : des carrés, des côtés, et la double distributivité de la leçon 2.',
      bravo: 'Carrés et côtés sont prêts. La suite : des terrasses carrées.',
      rounds: [
        () =>
          quiz({
            intro: 'Six calculs éclair : on va parler de carrés tout le temps.',
            items: [
              { q: '7²', o: ['49', '14', '72'], a: 0, why: '7² = 7 × 7, pas 7 × 2.' },
              {
                q: 'Le côté d’un carré d’aire 49',
                o: ['7', '24,5', '49'],
                a: 0,
                why: 'Quel nombre, multiplié par lui-même, donne 49 ?',
              },
              { q: '(2x)²', o: ['4x²', '2x²', '4x'], a: 0, why: '(2x)² = 2x × 2x : le 2 aussi est au carré.' },
              { q: '(−3)²', o: ['9', '−9', '−6'], a: 0, why: '(−3) × (−3) : moins par moins donne plus.' },
              { q: 'x × x', o: ['x²', '2x', 'x'], a: 0, why: 'x fois lui-même : c’est x au carré.' },
              {
                q: '(x + 2)(x + 5)',
                o: ['x² + 7x + 10', 'x² + 10', 'x² + 7x + 7'],
                a: 0,
                why: 'Chaque terme multiplie chaque terme : x², 5x, 2x et 10.',
              },
            ],
          }),
      ],
    },
    {
      id: 'story',
      name: 'La terrasse',
      icon: '💬',
      auto: true,
      text: 'Une cliente, une terrasse carrée, un bassin… et des palettes.',
      rounds: [
        () =>
          story([
            {
              art: art.terrace,
              who: 'LA CLIENTE',
              say: 'Je veux une terrasse CARRÉE de côté a, avec un bassin carré de côté b dans un coin.',
              zero: 'Terrasse : a × a = a². Bassin : b × b = b².',
              chest: 'a²',
              line: 'la terrasse : a²     le bassin : b²',
            },
            {
              art: art.pallets,
              who: 'ZÉRO',
              say: 'Nos dalles arrivent sur des palettes rectangulaires. Une palette, c’est longueur × largeur.',
              zero: 'Un rectangle, c’est un produit.',
              chest: '▭',
              line: 'une palette : longueur × largeur',
            },
            {
              art: art.question,
              who: 'ZÉRO',
              say: 'Autour du bassin, il reste a² − b². Peut-on en faire UN seul rectangle, une seule palette ?',
              zero: 'Si oui, a² − b² s’écrit comme un produit.',
              line: 'a² − b² = ? × ?',
            },
          ]),
      ],
    },
    {
      id: 'k1',
      name: '(a + b)(a − b)',
      icon: '🗝',
      gesture: 'glisser · valider · écrire sa règle',
      key: { name: 'la clé du produit somme × différence', rule: '(a + b)(a − b) = a² − b²' },
      text: 'Une bande à poser et une bande à retirer s’annulent : glisse l’une sur l’autre. Quand tout est réduit, valide.',
      bet: { q: '(x + 3)(x − 3) : combien de bandes x restera-t-il ?', o: ['6', '0', '3'], a: 1 },
      rounds: [
        () => canceller(3, -3, 'Un côté x + 3, l’autre x − 3. Développe, puis annule ce qui s’annule.'),
        () => canceller(-5, 5, '(x − 5)(x + 5) : le moins passe devant. Ça change quelque chose ?'),
        () => canceller(1, -1, '(x + 1)(x − 1) : le plus petit cas. Que reste-t-il ?'),
        () =>
          forge({
            intro: 'Trois fois, les bandes ont disparu. Écris TA règle : je la teste sur (x + 4)(x − 4).',
            evidence: {
              head: ['le produit', 'réduit'],
              rows: [
                ['(x + 3)(x − 3)', 'x² − 9'],
                ['(x − 5)(x + 5)', 'x² − 25'],
                ['(x + 1)(x − 1)', 'x² − 1'],
              ],
            },
            sentence: ['(x + a)(x − a) = x² ', { id: 'r', o: ['− a²', '+ a²', '− 2a', '− a'], a: '− a²' }],
            idle: () => productTest(null),
            lineText: '(x + a)(x − a) = ?',
            test: testDiff,
            seal: { name: 'la différence de deux carrés', rule: '(a + b)(a − b) = a² − b²' },
          }),
        () =>
          written({
            intro: 'Sans dalles, comme sur ta copie.',
            prompt: 'Développe.',
            template: ['(x + 7)(x − 7) = x² − ', { a: 49 }],
            help: 'Les bandes s’annulent ; il reste 7 × 7 dalles à retirer.',
            bravo: 'x² − 49 : un carré moins un carré.',
          }),
        () =>
          written({
            intro: 'Ici a = 2x : son carré aussi compte.',
            prompt: 'Développe.',
            template: ['(2x + 3)(2x − 3) = ', { a: 4 }, 'x² − ', { a: 9 }],
            help: '(2x)² = 2x × 2x = 4x², et 3² = 9.',
            bravo: '4x² − 9 = (2x)² − 3².',
          }),
      ],
    },
    {
      id: 'k2',
      name: 'Factoriser a² − b²',
      icon: '🗝',
      gesture: 'couper · tourner · trier · glisser',
      key: { name: 'la clé de la factorisation', rule: 'a² − b² = (a + b)(a − b)' },
      text: 'Le bassin est creusé. Coupe ce qui reste, tourne le morceau, et fais UN rectangle : une seule palette.',
      bet: { q: 'Un carré troué d’un carré dans son coin : peut-on en faire UN rectangle ?', o: ['oui', 'non'], a: 0 },
      rounds: [
        () => corner('Il reste a² − b² autour du bassin. Coupe, tourne, déplace : fais UN rectangle.'),
        () => sorter('Toutes les commandes ne sont pas des carrés troués. Lesquelles sont un carré MOINS un carré ?'),
        () =>
          namer({
            expr: 'x² − 9',
            t1: 'x²',
            t2: '9',
            A: 'x',
            B: '3',
            chips: ['x²', '3', '9', 'x', '4,5', '81'],
            result: '(x + 3)(x − 3)',
            intro: 'x² − 9 : glisse le côté de chaque carré, pas son aire.',
          }),
        () =>
          namer({
            expr: '4x² − 49',
            t1: '4x²',
            t2: '49',
            A: '2x',
            B: '7',
            chips: ['4x', '7', '49', '2x', 'x', '24,5'],
            result: '(2x + 7)(2x − 7)',
            intro: '4x² − 49 : quel côté donne 4x² ? Et 49 ?',
          }),
        () =>
          written({
            intro: 'Par écrit : a = x, et b ?',
            prompt: 'Factorise.',
            template: ['x² − 64 = (x + ', { a: 8 }, ')(x − ', { a: 8 }, ')'],
            help: '64 = 8 × 8 : b = 8, pas 32.',
            bravo: 'x² − 64 = (x + 8)(x − 8).',
          }),
        () =>
          written({
            intro: 'Deux côtés à trouver : celui de 9x² et celui de 25.',
            prompt: 'Factorise.',
            template: ['9x² − 25 = (', { a: 3 }, 'x + ', { a: 5 }, ')(', { a: 3 }, 'x − ', { a: 5 }, ')'],
            help: '9x² = 3x × 3x et 25 = 5 × 5.',
            bravo: '9x² − 25 = (3x + 5)(3x − 5).',
          }),
      ],
    },
    {
      id: 'k3',
      name: 'Le carré d’une somme',
      icon: '🗝',
      gesture: 'commander · glisser · écrire sa règle',
      key: { name: 'la clé des carrés', rule: '(a + b)² = a² + 2ab + b²\n(a − b)² = a² − 2ab + b²' },
      text: 'Une terrasse carrée sans bassin, de côté x + 3. Commande ses dalles, puis développe (x − 3)².',
      bet: { q: '(x + 3)² = ?', o: ['x² + 9', 'x² + 6x + 9', 'x² + 3x + 9'], a: 1 },
      rounds: [
        () =>
          order(3, 3, 'Terrasse carrée de côté x + 3. On entend « (x + 3)² = x² + 9 »… Commande, et le plateau dira.'),
        () => canceller(-3, -3, '(x − 3)² = (x − 3)(x − 3). Cette fois, y a-t-il quelque chose à annuler ?'),
        () =>
          forge({
            intro: 'Écris TA règle du carré d’une somme. Je commande avec elle la terrasse (x + 4)².',
            evidence: {
              head: ['le carré', 'développé'],
              rows: [
                ['(x + 3)²', 'x² + 6x + 9'],
                ['(x − 3)²', 'x² − 6x + 9'],
              ],
            },
            sentence: [
              '(x + a)² = x² + ',
              { id: 'b', o: ['2a', 'a', 'a²'], a: '2a' },
              'x + ',
              { id: 'c', o: ['a²', '2a', 'a'], a: 'a²' },
            ],
            idle: () => terraceTest(4, 4, [0, 0, 0]),
            lineText: '(x + a)² = ?',
            test: testSquare,
            seal: { name: 'le carré d’une somme', rule: '(a + b)² = a² + 2ab + b²' },
          }),
        () =>
          written({
            intro: 'Par écrit : a² + 2ab + b².',
            prompt: 'Développe.',
            template: ['(x + 5)² = x² + ', { a: 10 }, 'x + ', { a: 25 }],
            help: '2 × x × 5 = 10x, et 5² = 25.',
            bravo: 'x² + 10x + 25 : deux bandes de 5, et 25 dalles.',
          }),
        () =>
          written({
            intro: 'Avec un moins : a² − 2ab + b².',
            prompt: 'Développe.',
            template: ['(x − 4)² = x² − ', { a: 8 }, 'x + ', { a: 16 }],
            help: '2 × x × 4 = 8x à retirer ; (−4)² = + 16.',
            bravo: 'x² − 8x + 16 : le dernier terme est à poser.',
          }),
        () =>
          written({
            intro: 'À l’envers : retrouve le carré.',
            prompt: 'Factorise.',
            template: ['x² + 6x + 9 = (x + ', { a: 3 }, ')²'],
            help: '9 = 3², et 2 × x × 3 = 6x.',
            bravo: 'x² + 6x + 9 = (x + 3)² : une terrasse carrée.',
          }),
      ],
    },
    {
      id: 'sprint',
      name: 'Le sprint',
      icon: '🏁',
      gesture: 'toucher vite',
      text: 'Soixante secondes. Un calcul, trois réponses, tu touches la bonne.',
      bravo: 'Somme × différence, carrés : tu les reconnais au premier coup d’œil.',
      rounds: [
        () =>
          sprint({ intro: 'Soixante secondes d’identités : développer, factoriser. Prêt ?', gen, goals: [5, 8, 11] }),
      ],
    },
    {
      id: 'brevet',
      name: 'Défi brevet',
      icon: '🎓',
      gesture: 'écrire',
      text: 'Un exercice comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'Développer, factoriser, vérifier : l’exercice complet du brevet.',
      rounds: [
        () =>
          brevet({
            title: 'Une expression, deux formes',
            statement: 'On donne <b>E = (2x + 3)² − 16</b>.',
            parts: [
              {
                q: 'Développe et réduis E.',
                template: ['E = ', { a: 4 }, 'x² + ', { a: 12 }, 'x ', { a: '−', o: ['+', '−'] }, ' ', { a: 7 }],
                help: '(2x + 3)² = 4x² + 12x + 9, puis 9 − 16 = −7.',
                ok: 'E = 4x² + 12x − 7',
              },
              {
                q: 'Factorise E : 16 = 4², c’est une différence de deux carrés.',
                template: ['E = (2x + ', { a: 7 }, ')(2x ', { a: '−', o: ['+', '−'] }, ' ', { a: 1 }, ')'],
                help: 'a = 2x + 3, b = 4 : (2x + 3 + 4)(2x + 3 − 4).',
                ok: 'E = (2x + 7)(2x − 1)',
              },
              {
                q: 'Calcule E pour x = 0 avec les deux formes.',
                template: ['4 × 0² + 12 × 0 − 7 = ', { a: -7 }, '   (2 × 0 + 7)(2 × 0 − 1) = ', { a: -7 }],
                help: '7 × (−1) = −7 : les deux formes donnent la même valeur.',
                ok: '−7 des deux côtés : les formes sont d’accord',
              },
              {
                q: 'Calcule E pour x = 1.',
                template: ['E = ', { a: 9 }],
                help: 'Avec la forme factorisée : (2 + 7)(2 − 1) = 9 × 1.',
                ok: '(2 + 7)(2 − 1) = 9',
              },
            ],
          }),
      ],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      auto: true,
      text: 'Ta page de révision : les identités, un exemple, les pièges.',
      rounds: [
        () =>
          fiche({
            rules: [
              { rule: '(a + b)(a − b) = a² − b²', name: 'somme × différence', ex: '(x + 7)(x − 7) = x² − 49' },
              {
                rule: 'a² − b² = (a + b)(a − b)',
                name: 'factoriser a² − b²',
                ex: '4x² − 49 = (2x + 7)(2x − 7)',
              },
              { rule: '(a + b)² = a² + 2ab + b²', name: 'carré d’une somme', ex: '(x + 3)² = x² + 6x + 9' },
              { rule: '(a − b)² = a² − 2ab + b²', name: 'carré d’une différence', ex: '4x² − 12x + 9 = (2x − 3)²' },
            ],
            example: ['E = (2x + 3)² − 16 = (2x + 3)² − 4²', '= (2x + 3 + 4)(2x + 3 − 4)', '= (2x + 7)(2x − 1)'],
            traps: [
              '(a + b)² n’est pas a² + b² : il manque les deux rectangles 2ab.',
              'a² − b² n’est pas (a − b)² : (a − b)² = a² − 2ab + b².',
              'Le côté, pas l’aire : dans 4x² − 49, a = 2x et b = 7.',
            ],
            words: [
              ['factoriser', 'transformer une somme en produit'],
              ['développer', 'transformer un produit en somme'],
              ['carré', 'a² = a × a ; le côté d’un carré d’aire 49 est 7'],
              ['identité', 'une égalité vraie pour toutes les valeurs des lettres'],
            ],
          }),
      ],
    },
  ],
};
mount(LESSON);
