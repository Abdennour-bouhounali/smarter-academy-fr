/**
 * The lesson's OWN drawings and rounds (`difference-de-deux-carres`), ported from the prototype
 * `docs/reports/mockups/chantier/l3.js`, rewritten on the imports of `slabYard/index.js` only:
 *   - the story's pictures (the square terrace with its pond, the pallets, the question);
 *   - the forge boards of keys 1 and 3 (`productTest`, `testDiff`, `testSquare`);
 *   - the SORT round « Est-ce une différence de deux carrés ? » (`sorter`).
 * Two pieces of the prototype's `core.js` are NOT exported by `slabYard/index.js` and are replaced HERE, locally:
 *   - `G.busy` (is the round over?): `sorter` keeps its own `over` flag, set when it calls `done()` (a drag cannot start
 *     while the engine is busy anyway: `drag` refuses it);
 *   - `document.getElementById('ptest')`: `productTest` keeps the node it drew and removes it before drawing again.
 * The pure parts (`ruleProduct`, `ruleSquare`, `CARDS`) are what `yard.test.js` checks.
 */
import {
  el,
  text,
  poly,
  person,
  zeroArt,
  backdrop,
  FILL,
  NEG,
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
  terraceTest,
  holesMsg,
  expand,
} from '../../../../../../common/gameworld/slabYard';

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
export const art = {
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
    W(text('UN rectangle ?', 640, 238, 26));
    W(text('? × ?', 640, 330, 24));
  },
};

// —— the forge of key 1: the board lays (x + 4)(x − 4); the strips cancel; his rule announces the unit slabs ——
/** The case the forge of key 1 tests: (x + 4)(x − 4). */
export const FORGE1_A = 4;
/** The unit slabs (signed) that each sentence of his rule announces for (x + a)(x − a) — PURE. */
export const ruleProduct = (said, a = FORGE1_A) =>
  ({ '− a²': -a * a, '+ a²': a * a, '− 2a': -2 * a, '− a': -a })[said] ?? null;

function minis(g, n, x0, y0) {
  for (let i = 0; i < Math.abs(n); i++)
    el('rect', { x: x0 + i * 15, y: y0, width: 12, height: 12, rx: 2, fill: n < 0 ? NEG : FILL.unit }, g);
}
let productBoard = null;
export function productTest(said) {
  const a = FORGE1_A;
  productBoard?.remove();
  const g = el('g', { id: 'ptest' });
  productBoard = g;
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
  text(`le plateau : x² − ${a * a}`, 140, 414, 18, '', g).style.fill = 'var(--ok)';
  minis(g, -a * a, 262, 402);
  const mine = said ? ruleProduct(said) : null;
  const t = text(`ta règle : ${mine === null ? '?' : poly(1, 0, mine)}`, 140, 452, 18, '', g);
  if (mine !== null) {
    t.style.fill = mine === -a * a ? 'var(--ok)' : 'var(--hot)';
    minis(g, mine, 262, 440);
  }
  return mine;
}
export function testDiff(pick) {
  const a = FORGE1_A;
  const mine = productTest(pick.r);
  if (mine === -a * a)
    return {
      ok: true,
      line: `(x + ${a})(x − ${a}) = ${poly(1, 0, -a * a)}`,
      msg: `Les bandes s’annulent, il reste x² et ${a * a} dalles à retirer : ${poly(1, 0, -a * a)}. Ta règle tient.`,
    };
  const why = mine > 0 ? `Ta règle en pose ${mine}, sans hachures.` : `Ta règle n’en annonce que ${-mine}.`;
  return {
    ok: false,
    line: `(x + ${a})(x − ${a}) = ${poly(1, 0, mine)} ?`,
    msg: `Le plateau montre ${a} × ${a} = ${a * a} dalles 1 à retirer. ${why}`,
  };
}

// —— the forge of key 3: his rule orders the terrace (x + 4)² ——
/** The case the forge of key 3 tests: (x + 4)². */
export const FORGE3_A = 4;
/** The order [x², x, 1] his rule « (x + a)² = x² + [b]x + [c] » makes for the terrace (x + a)² — PURE. */
export const ruleSquare = (pick, a = FORGE3_A) => {
  const v = { '2a': 2 * a, a, 'a²': a * a };
  return [1, v[pick.b], v[pick.c]];
};
export function testSquare(pick) {
  const a = FORGE3_A;
  const n = ruleSquare(pick),
    r = terraceTest(a, a, n);
  const right = expand([
    {
      k: 1,
      f: [
        [1, a],
        [1, a],
      ],
    },
  ]);
  if (!r.empty && !r.over)
    return {
      ok: true,
      line: `(x + ${a})² = ${poly(...right)}`,
      msg: `Terrasse x + ${a} de côté : ta règle commande pile ${poly(...right)}. Les deux bandes de ${a} : c’est le 2ab.`,
    };
  return { ok: false, line: `(x + ${a})² = ${poly(...n)} ?`, msg: holesMsg(r) };
}

// —— SORT — « Est-ce une différence de deux carrés ? »: drag each card into the bin « oui » or « non » ——
export const CARDS = [
  { e: 'x² − 16', yes: true, why: '= x² − 4²' },
  { e: '4x² − 1', yes: true, why: '= (2x)² − 1²' },
  { e: '9x² − 25', yes: true, why: '= (3x)² − 5²' },
  { e: '49 − x²', yes: true, why: '= 7² − x²' },
  { e: 'x² + 16', yes: false, why: 'un plus, une somme', no: 'Un plus : x² + 16 est une somme, pas une différence.' },
  { e: 'x² − 4x', yes: false, why: '4x n’est pas un carré', no: '4x, ce sont 4 bandes x : pas une dalle carrée.' },
  { e: 'x² − 10', yes: false, why: '10 n’est pas un carré', no: '10 n’est le carré d’aucun entier : 3² = 9, 4² = 16.' },
  {
    e: '2x² − 9',
    yes: false,
    why: '2x² n’est pas un carré',
    no: '2x² n’est pas un carré : x² donne 1x², (2x)² donne 4x².',
  },
];
export function sorter(intro) {
  let over = false; // the prototype read G.busy, which slabYard/index.js does not export
  zero(intro, CARDS.length);
  text('Glisse chaque carte dans son bac.', 480, 64, 18, 'soft');
  const bins = [
    { yes: true, px: 30, py: 236, pw: 440, ph: 300, title: 'oui : un carré − un carré' },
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
      line(p.yes ? `${p.e} ${p.why}` : `${p.e} : ${p.why}`);
      return bad(p.yes ? `${p.e} ${p.why} : un carré, un moins, un carré.` : p.no);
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
    line(p.yes ? `${p.e} ${p.why}` : `${p.e} : ${p.why}`);
    chest(left());
    if (!left()) {
      over = true;
      line(
        `${CARDS.filter((c) => c.yes)
          .map((c) => c.e)
          .join(' · ')} : a² − b²`,
      );
      return done(
        'Quatre différences de deux carrés : un carré, un moins, un carré. Les autres ne se factorisent pas ainsi.',
      );
    }
    zero(
      p.yes
        ? `Oui : ${p.e} ${p.why}. Encore ${left()} carte${left() > 1 ? 's' : ''}.`
        : `Non : ${p.why}. Encore ${left()} carte${left() > 1 ? 's' : ''}.`,
      null,
    );
  };
  cards.forEach((p) =>
    drag(p, {
      move: (q, dx, dy) => !p.in && moveTo(p, p.hx + dx, p.hy + dy),
      end: (q, moved) => {
        if (p.in || over) return;
        const b = bins.find((k) => inside(q, k));
        if (!moved || !b) return moveTo(p, p.hx, p.hy);
        drop(p, b);
      },
    }),
  );
  setSolver(async () => {
    for (const p of cards) {
      if (p.in || over) continue;
      drop(
        p,
        bins.find((b) => b.yes === p.yes),
      );
      await wait(260);
    }
  });
  const first = cards.find((c) => c.yes);
  hint([first.hx + 100, first.hy + 28], [250, 380]);
  line('a² − b² : un carré, un moins, un carré');
}
