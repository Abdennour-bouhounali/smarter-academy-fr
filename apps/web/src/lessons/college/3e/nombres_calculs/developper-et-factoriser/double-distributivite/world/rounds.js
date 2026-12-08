/**
 * The ROUNDS OF THIS LESSON that the slab yard does not have (ported from the prototype
 * `docs/reports/mockups/chantier/l2.js`, rewritten on `slabYard/index.js`):
 *   `bands`  — cut the block (x + a)(x + b) with the scissors, then label the bands and the pieces (key 2);
 *   `proof`  — put the three lines of the general proof in order and give each its reason (key 2);
 *   `copies` — three students' expansions of one product, unmasked by values of x (key 4).
 * Their data (`BANDS`, `PROOF`, `COPIES`) is exported: `yard.test.js` checks every label and every value.
 *
 * LOCAL HELPERS (not in `slabYard/index.js`, which is not this lesson's to edit): `shuffle`, `de` (« de Léo » /
 * « d’Inès »), the scissors `blade`, the label `card`. The prototype read the engine's `G.busy` to refuse a gesture once
 * the round is solved; `G` is not exported by the index, so each round keeps its own `over` flag, set when it calls
 * `done()` (the engine's `drag` and `button` already refuse to start while the engine is busy).
 */
import {
  U,
  X,
  el,
  text,
  sum,
  poly,
  side,
  num,
  clamp,
  valueAt,
  expand,
  zero,
  chest,
  line,
  good,
  bad,
  done,
  setSolver,
  hint,
  drag,
  piece,
  moveTo,
  wait,
  SFX,
  burst,
} from '../../../../../../common/gameworld/slabYard';

export const shuffle = (a) =>
  a
    .map((v) => [Math.random(), v])
    .sort((p, q) => p[0] - q[0])
    .map((p) => p[1]);
/** « de Léo », « d’Inès ». */
const de = (w) => (/^[AEIOUÉÈÂÎ]/.test(w) ? `d’${w}` : `de ${w}`);

// —— a pair of scissors dragged along a dotted line: the cut happens only if the hand goes to the end ——
function blade(x1, y1, x2, y2, onCut) {
  const g = el('g');
  el('line', { x1, y1, x2, y2, stroke: 'var(--hot)', 'stroke-width': 3, 'stroke-dasharray': '3 9', opacity: 0.75 }, g);
  const trail = el('line', { class: 'cutline', x1, y1, x2: x1, y2: y1 }, g);
  const h = el('g', { class: 'pc', transform: `translate(${x1},${y1})` }, g);
  el('circle', { r: 19, fill: 'var(--panel2)', stroke: 'var(--hot)', 'stroke-width': 3 }, h);
  text('✂', 0, 7, 20, '', h);
  const L2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
  let t = 0,
    cut = false;
  const at = (v) => {
    const x = x1 + (x2 - x1) * v,
      y = y1 + (y2 - y1) * v;
    h.setAttribute('transform', `translate(${x},${y})`);
    trail.setAttribute('x2', x);
    trail.setAttribute('y2', y);
  };
  const finish = () => {
    if (cut) return;
    cut = true;
    g.remove();
    SFX.cut();
    good();
    onCut();
  };
  drag(h, {
    move: (q) => {
      if (cut) return;
      t = clamp(((q.x - x1) * (x2 - x1) + (q.y - y1) * (y2 - y1)) / L2, 0, 1);
      at(t);
      if (t > 0.96) finish();
    },
    end: (q, moved) => {
      if (cut) return;
      if (!moved) return zero('Glisse les ciseaux le long des pointillés, jusqu’au bout.', null);
      t = 0;
      at(0);
      bad('La coupe s’est arrêtée en route : le morceau tient encore. Va jusqu’au bout des pointillés.');
    },
  });
  return { finish, from: [x1, y1], to: [x2, y2] };
}

/** A label card that can be dragged; `onDrop(card, point)` decides; it comes home otherwise. */
function card(v, x, y, w, h, size, onDrop, stroke = 'var(--sq)') {
  const c = piece(x, y, w, h, 'var(--panel2)');
  c.r.setAttribute('stroke', stroke);
  c.r.setAttribute('stroke-width', 3);
  text(v, w / 2, h / 2 + size / 3 + 1, size, '', c);
  Object.assign(c, { v, hx: x, hy: y });
  c.home = () => moveTo(c, c.hx, c.hy);
  drag(c, {
    start: () => c.parentNode.appendChild(c),
    move: (q, dx, dy) => moveTo(c, c.hx + dx, c.hy + dy),
    end: (q, moved) => {
      if (!moved) return c.home();
      onDrop(c, q);
    },
  });
  return c;
}

// ───────────────────────────── bands ─────────────────────────────
/** The block of key 2: (x + a)(x + b), its two bands and its four pieces — every label computed. */
const A2 = 2;
const B5 = 5;
export const BANDS = {
  a: A2,
  b: B5,
  block: `(${side(A2)})(${side(B5)})`,
  band: { L: `x(${side(B5)})`, R: `${A2}(${side(B5)})` },
  bandDecoys: [`x(${side(A2)})`, `${A2}x + ${B5}`, `${B5}(${side(A2)})`],
  piece: { TL: 'x²', BL: `${B5}x`, TR: `${A2}x`, BR: String(A2 * B5) },
  pieceDecoys: [`${A2 + B5}x`, String(A2 + B5)],
  /** Each label's expression, as Σ k·Π(a·x + b): what the area of its piece is (`yard.test.js`). */
  terms: {
    L: [
      {
        k: 1,
        f: [
          [1, 0],
          [1, B5],
        ],
      },
    ],
    R: [{ k: A2, f: [[1, B5]] }],
    TL: [
      {
        k: 1,
        f: [
          [1, 0],
          [1, 0],
        ],
      },
    ],
    BL: [{ k: B5, f: [[1, 0]] }],
    TR: [{ k: A2, f: [[1, 0]] }],
    BR: [{ k: A2 * B5, f: [] }],
  },
};
const reduced = poly(
  ...expand([
    {
      k: 1,
      f: [
        [1, A2],
        [1, B5],
      ],
    },
  ]),
);
const fourProducts = sum([
  [1, 'x²'],
  [B5, 'x'],
  [A2, 'x'],
  [A2 * B5, ''],
]);
export const BANDS_LINE = `${BANDS.band.L} + ${BANDS.band.R} = ${fourProducts} = ${reduced}`;

/**
 * CUT and LABEL — the block (x + 2)(x + 5). Phase 1: one cut, forced vertical, splits x + 2 into x | 2; the two bands are
 * labelled x(x + 5) and 2(x + 5). Phase 2: each band is cut across (x | 5) and the four pieces get their names.
 */
export function bands(phase, intro) {
  const [ox, oy, GAP, W2, D5] = [130, 112, 18, A2 * U, B5 * U];
  zero(intro, phase === 1 ? '✂' : '6');
  let over = false;
  const BAND = BANDS.band,
    PIECE = BANDS.piece;
  const st = {
    v: phase === 2,
    h: { L: false, R: false },
    name: phase === 2 ? { ...BAND } : { L: null, R: null },
    four: { TL: null, BL: null, TR: null, BR: null },
  };
  const layer = el('g');
  const geo = () => {
    if (!st.v)
      return [
        {
          id: 'all',
          x: ox,
          y: oy,
          w: X + W2,
          h: X + D5,
          fill: 'blk',
          name: BANDS.block,
          dims: [side(A2), side(B5)],
        },
      ];
    const out = [];
    for (const [s, x, w, wl] of [
      ['L', ox, X, 'x'],
      ['R', ox + X + GAP, W2, String(A2)],
    ]) {
      if (phase === 1 || !st.h[s]) {
        out.push({
          id: s,
          x,
          y: oy,
          w,
          h: X + D5,
          fill: 'blk',
          name: st.name[s],
          want: BAND[s],
          dims: [wl, side(B5)],
          open: phase === 1,
        });
        continue;
      }
      out.push({
        id: `T${s}`,
        x,
        y: oy,
        w,
        h: X,
        fill: s === 'L' ? 'sq' : 'strip',
        name: st.four[`T${s}`],
        want: PIECE[`T${s}`],
        dims: [wl, 'x'],
        open: true,
      });
      out.push({
        id: `B${s}`,
        x,
        y: oy + X + GAP,
        w,
        h: D5,
        fill: s === 'L' ? 'strip' : 'unit',
        name: st.four[`B${s}`],
        want: PIECE[`B${s}`],
        dims: [wl, String(B5)],
        open: true,
      });
    }
    return out;
  };
  const render = () => {
    layer.innerHTML = '';
    for (const p of geo()) {
      el(
        'rect',
        { class: 'cell', x: p.x + 3, y: p.y + 3, width: p.w - 6, height: p.h - 6, rx: 8, fill: `var(--${p.fill})` },
        layer,
      );
      if (p.name) text(p.name, p.x + p.w / 2, p.y + p.h / 2 + 7, p.w > 100 ? 20 : 16, '', layer).style.fill = '#fff';
      else if (p.open) {
        el(
          'rect',
          {
            x: p.x + p.w / 2 - 32,
            y: p.y + p.h / 2 - 20,
            width: 64,
            height: 40,
            rx: 10,
            fill: 'none',
            stroke: '#fff',
            'stroke-width': 3,
            'stroke-dasharray': '7 5',
          },
          layer,
        );
        text('?', p.x + p.w / 2, p.y + p.h / 2 + 8, 22, '', layer).style.fill = '#fff';
      }
    }
    const rx = ox + X + (st.v ? GAP : 0);
    text('x', ox + X / 2, oy - 14, 22, '', layer);
    text(String(A2), rx + W2 / 2, oy - 14, 22, '', layer);
    if (phase === 2 && st.h.L) {
      text('x', ox - 26, oy + X / 2 + 8, 22, '', layer);
      text(String(B5), ox - 26, oy + X + GAP + D5 / 2 + 8, 22, '', layer);
    } else text(side(B5), ox - 52, oy + (X + D5) / 2 + 8, 22, '', layer);
    if (phase === 2 && st.h.R) {
      text('x', rx + W2 + 22, oy + X / 2 + 8, 22, '', layer);
      text(String(B5), rx + W2 + 22, oy + X + GAP + D5 / 2 + 8, 22, '', layer);
    }
  };
  const left = () =>
    phase === 1
      ? (st.v ? 0 : 1) + Object.values(st.name).filter((n) => !n).length
      : Object.values(st.h).filter((c) => !c).length + Object.values(st.four).filter((n) => !n).length;
  const finish = (msg) => {
    over = true;
    done(msg, { chestText: '✓' });
  };
  const refresh = () => {
    render();
    chest(left());
    if (phase === 1) {
      line(st.v ? `${BANDS.block} = ${st.name.L || '…'} + ${st.name.R || '…'}` : `${BANDS.block} = ?`);
      if (st.name.L && st.name.R)
        finish(
          `Deux bandes, deux produits : ${side(A2)} s’est ouvert, (${side(B5)}) est resté en bloc. C’est la distributivité simple.`,
        );
      return;
    }
    const f = st.four;
    line(`${BAND.L} + ${BAND.R} = ${[f.TL, f.BL, f.TR, f.BR].map((n) => n || '…').join(' + ')}`);
    if (Object.values(f).every(Boolean)) {
      line(BANDS_LINE);
      finish(
        `Chaque bande s’est ouverte à son tour : deux distributivités simples, quatre produits. Réduit : ${reduced}.`,
      );
    }
  };
  const chips = [];
  const name = (c, id) => {
    if (phase === 1) st.name[id] = c.v;
    else st.four[id] = c.v;
    c.remove();
    good();
    SFX.snap();
    const p = geo().find((g) => g.id === id);
    burst(p.x + p.w / 2, p.y + p.h / 2, 'var(--unit)', 12);
    refresh();
  };
  const drop = (c, q) => {
    if (over) return c.home();
    const p = geo().find((g) => q.x > g.x && q.x < g.x + g.w && q.y > g.y && q.y < g.y + g.h);
    if (!p) return c.home();
    c.home();
    if (p.id === 'all') return bad('Le bloc est encore entier : il garde ses deux parenthèses. Coupe-le d’abord.');
    if (!p.open) return bad(`Cette bande n’est pas encore coupée : ${p.name} garde sa parenthèse. Coupe-la d’abord.`);
    if (p.name) return zero('Ce morceau a déjà son étiquette.', null);
    if (c.v !== p.want)
      return bad(`Ce morceau mesure ${p.dims[0]} de large sur ${p.dims[1]} de haut : ${c.v} n’est pas son aire.`);
    name(c, p.id);
  };
  const showChips = (list, w, cols) => {
    text('Les étiquettes', 720, 160, 18, 'soft');
    text('une aire = largeur × hauteur', 720, 440, 16, 'soft');
    shuffle(list).forEach((v, i) =>
      chips.push(card(v, 540 + (i % cols) * (w + 14), 186 + Math.floor(i / cols) * 70, w, 54, 21, drop)),
    );
  };
  render();
  let cuts = [];
  if (phase === 1) {
    const tip = text('Coupe le bloc : fais glisser les ciseaux', 720, 120, 17, 'soft');
    const b = blade(ox + X, oy - 44, ox + X, oy + X + D5 + 16, () => {
      st.v = true;
      tip.textContent = 'Nomme chaque bande : glisse son étiquette';
      zero('Deux bandes. Glisse sur chacune l’étiquette de son aire.', null);
      showChips([BAND.L, BAND.R, ...BANDS.bandDecoys], 180, 2);
      refresh();
      hint([540 + 90, 213], [ox + X / 2, oy + 200]);
    });
    cuts = [b];
    hint(b.from, [ox + X, oy + 200]);
  } else {
    text('Coupe chaque bande, puis nomme les morceaux', 720, 120, 17, 'soft');
    const rx = ox + X + GAP;
    cuts = [
      ['L', ox - 44, ox + X + 10],
      ['R', rx + W2 + 44, rx - 10],
    ].map(([s, a, b]) =>
      blade(a, oy + X, b, oy + X, () => {
        st.h[s] = true;
        zero(`La bande ${BAND[s]} est coupée : deux morceaux simples à nommer.`, null);
        refresh();
      }),
    );
    showChips([...Object.values(PIECE), ...BANDS.pieceDecoys], 110, 3);
    hint(cuts[0].from, cuts[0].to);
  }
  setSolver(async () => {
    for (const b of cuts) {
      b.finish();
      await wait(350);
    }
    for (const p of geo()) {
      if (p.name || !p.open) continue;
      const c = chips.find((k) => k.v === p.want && k.isConnected);
      name(c, p.id);
      await wait(350);
    }
  });
  refresh();
}

// ───────────────────────────── proof ─────────────────────────────
/** The three lines of the general proof, their three reasons and the decoy reason (the mistake ac + bd). */
export const PROOF = {
  claim: '(a + b)(c + d) = ac + ad + bc + bd',
  lines: [
    '(a + b)(c + d) = a(c + d) + b(c + d)',
    'a(c + d) = ac + ad   et   b(c + d) = bc + bd',
    'donc (a + b)(c + d) = ac + ad + bc + bd',
  ],
  why: [
    'distributivité sur a + b',
    'distributivité sur c + d',
    'on remplace dans la ligne 1',
    'a par c, b par d, c’est tout',
  ],
};

/**
 * ORDER and JUSTIFY — the general proof: three lines to drag into their rows, then the reason of each line.
 * The distractor « a par c, b par d » is the classic mistake ac + bd: the board says which two products it forgets.
 */
export function proof(intro) {
  zero(intro, '6');
  let over = false;
  text(`Prouve-le pour TOUS les nombres a, b, c, d :  ${PROOF.claim}`, 480, 52, 18, 'soft');
  const LINES = PROOF.lines;
  const WHY = PROOF.why;
  const ROWS = [0, 1, 2].map((r) => ({ y: 76 + r * 70, line: null, why: null }));
  const [LX, LW, JX, JW, RH] = [30, 520, 570, 360, 54];
  ROWS.forEach((r, i) => {
    el('rect', {
      x: LX,
      y: r.y,
      width: LW,
      height: RH,
      rx: 12,
      fill: 'none',
      stroke: 'var(--line)',
      'stroke-width': 3,
      'stroke-dasharray': '8 6',
    });
    r.t1 = text(`ligne ${i + 1}`, LX + LW / 2, r.y + 34, 17, 'soft');
    el('rect', {
      x: JX,
      y: r.y,
      width: JW,
      height: RH,
      rx: 12,
      fill: 'none',
      stroke: 'var(--hot)',
      'stroke-width': 3,
      'stroke-dasharray': '8 6',
    });
    r.t2 = text('pourquoi ?', JX + JW / 2, r.y + 34, 17, 'soft');
  });
  text('Glisse chaque ligne à sa place, puis sa raison à côté.', 480, 306, 16, 'soft');
  const filled = () => ROWS.reduce((n, r) => n + !!r.line + !!r.why, 0);
  const refresh = () => {
    chest(6 - filled());
    const a = ROWS[0].line ? 'a(c + d) + b(c + d)' : '…',
      c = ROWS[2].line ? 'ac + ad + bc + bd' : '…';
    line(`(a + b)(c + d) = ${a} = ${c}`);
    if (filled() === 6) {
      over = true;
      done('Prouvé pour tous les nombres : la distributivité simple, deux fois. Plus besoin de terrasse.', {
        chestText: '✓',
      });
    }
  };
  const LINE_WHY = (i, r) =>
    i === 2
      ? 'Ce « donc » conclut : il vient en dernier.'
      : i === 0
        ? 'Cette ligne part du produit (a + b)(c + d) : c’est le point de départ.'
        : r === 0
          ? 'Cette ligne ouvre a(c + d) et b(c + d) : il faut d’abord les avoir écrits.'
          : 'Avant de conclure, il faut ouvrir a(c + d) et b(c + d).';
  const JUST_WHY = [
    'Dans cette ligne, c + d reste en bloc : c’est a + b qu’on ouvre.',
    'Dans cette ligne, c’est c + d qu’on ouvre : a et b restent devant.',
    'Cette ligne ne distribue rien : elle remet dans la ligne 1 ce que dit la ligne 2.',
  ];
  const rowAt = (q, x0, w) => ROWS.findIndex((r) => q.x > x0 && q.x < x0 + w && q.y > r.y - 8 && q.y < r.y + RH + 8);
  const putLine = (c, r) => {
    ROWS[r].line = c;
    ROWS[r].t1.remove();
    moveTo(c, LX, ROWS[r].y + 2);
    c.style.pointerEvents = 'none';
    c.r.setAttribute('stroke', 'var(--ok)');
    good();
    SFX.snap();
    refresh();
  };
  const putWhy = (c, r) => {
    ROWS[r].why = c;
    ROWS[r].t2.remove();
    moveTo(c, JX, ROWS[r].y + 2);
    c.style.pointerEvents = 'none';
    c.r.setAttribute('stroke', 'var(--ok)');
    good();
    SFX.snap();
    burst(JX + JW / 2, ROWS[r].y + 26, 'var(--unit)', 10);
    refresh();
  };
  const lineCards = shuffle([0, 1, 2]).map((i, k) =>
    Object.assign(
      card(LINES[i], LX, 326 + k * 64, LW, 50, 19, (c, q) => {
        if (over) return c.home();
        const r = rowAt(q, LX - 10, LW + 20);
        if (r < 0) return c.home();
        if (ROWS[r].line) return c.home();
        if (r !== c.i) {
          c.home();
          return bad(LINE_WHY(c.i, r));
        }
        putLine(c, r);
      }),
      { i },
    ),
  );
  const whyCards = shuffle([0, 1, 2, 3]).map((i, k) =>
    Object.assign(
      card(
        WHY[i],
        JX,
        322 + k * 54,
        JW,
        46,
        17,
        (c, q) => {
          if (over) return c.home();
          const r = rowAt(q, JX - 10, JW + 20);
          if (r < 0) return c.home();
          if (ROWS[r].why) return c.home();
          if (!ROWS[r].line) {
            c.home();
            return zero('Pose d’abord la ligne, puis sa raison.', null);
          }
          if (c.i === 3) {
            c.home();
            return bad('a × c et b × d seulement : sur la terrasse, ad et bc resteraient deux trous.');
          }
          if (r !== c.i) {
            c.home();
            return bad(JUST_WHY[r]);
          }
          putWhy(c, r);
        },
        'var(--hot)',
      ),
      { i },
    ),
  );
  setSolver(async () => {
    for (let r = 0; r < 3; r++) {
      if (!ROWS[r].line) {
        putLine(
          lineCards.find((c) => c.i === r),
          r,
        );
        await wait(300);
      }
      if (!ROWS[r].why) {
        putWhy(
          whyCards.find((c) => c.i === r),
          r,
        );
        await wait(300);
      }
    }
  });
  const first = lineCards.find((c) => c.i === 0);
  hint([first.hx + LW / 2, first.hy + 25], [LX + LW / 2, ROWS[0].y + 27]);
  refresh();
}

// ───────────────────────────── copies ─────────────────────────────
/** The product of key 4 and the three copies of its expansion: one right, one without its middle term, one sign wrong. */
const P5 = 5;
const M3 = -3;
const PRODUCT_TERMS = [
  {
    k: 1,
    f: [
      [1, P5],
      [1, M3],
    ],
  },
];
const RIGHT = expand(PRODUCT_TERMS);
export const COPIES = {
  product: `(${side(P5)})(${side(M3)})`,
  /** the product's value at x, computed from its two factors */
  at: (x) => (x + P5) * (x + M3),
  /** the values a student may pick */
  xs: [-1, 0, 1, 2, 3],
  copies: [
    { who: 'Inès', c: RIGHT, ok: true },
    { who: 'Léo', c: [RIGHT[0], 0, RIGHT[2]] },
    { who: 'Sami', c: [RIGHT[0], RIGHT[1], -RIGHT[2]] },
  ],
  /** the right expansion, its four products written */
  line: `${`(${side(P5)})(${side(M3)})`} = ${sum([
    [1, 'x²'],
    [M3, 'x'],
    [P5, 'x'],
    [P5 * M3, ''],
  ])} = ${poly(...RIGHT)}`,
};
/** The values the solver picks: x = 0, then x = 1 while more than one copy stands. */
export const COPIES_SOLVER_XS = [0, 1];

/**
 * CLICK A VALUE, then DRAG — three copies of the same expansion; a value of x strikes the copies that do not give the
 * product's value. x = 0 strikes only the copy with the wrong constant: the copy without its middle term agrees at 0, so
 * a second value is needed. The last copy standing is dragged onto the product.
 */
export function copies(intro) {
  const P = COPIES.at;
  let over = false;
  const C = shuffle(COPIES.copies.map((c) => ({ ...c, t: poly(...c.c), f: (x) => valueAt(c.c, x) })));
  zero(intro, '2');
  const [BX, BY, BW, BH] = [320, 52, 320, 70];
  el('rect', {
    x: BX,
    y: BY,
    width: BW,
    height: BH,
    rx: 16,
    fill: 'var(--bed)',
    stroke: 'var(--sq)',
    'stroke-width': 4,
  });
  text(COPIES.product, 480, 98, 30);
  const said = text('le produit à développer', 480, 152, 18, 'soft');
  const tried = [];
  const alive = () => C.filter((c) => !c.struck);
  C.forEach((c, i) => {
    const x0 = 40 + i * 300;
    c.node = card('', x0, 180, 280, 124, 16, (n, q) => dropCopy(c, q));
    c.node.querySelector('text').remove();
    text(`copie ${de(c.who)}`, 140, 28, 16, 'soft', c.node);
    text(c.t, 140, 70, 27, '', c.node);
    c.val = text('', 140, 106, 19, '', c.node);
  });
  text('Choisis une valeur de x', 480, 352, 18, 'soft');
  const xs = COPIES.xs;
  const pick = (x) => {
    if (over) return;
    const v = P(x),
      hit = [];
    tried.push(x);
    said.textContent = `pour x = ${num(x)} : ${num(x + P5)} × (${num(x + M3)}) = ${num(v)}`;
    said.setAttribute('class', '');
    line(`x = ${num(x)} : ${COPIES.product} = ${num(x + P5)} × (${num(x + M3)}) = ${num(v)}`);
    C.forEach((c) => {
      const w = c.f(x);
      c.val.textContent = `pour x = ${num(x)} : ${num(w)}`;
      c.val.style.fill = w === v ? 'var(--ok)' : 'var(--red)';
      if (w !== v && !c.struck) {
        c.struck = { x, w };
        hit.push(c.who);
        el(
          'line',
          { x1: 14, y1: 62, x2: 266, y2: 62, stroke: 'var(--red)', 'stroke-width': 5, 'stroke-linecap': 'round' },
          c.node,
        );
        c.node.r.setAttribute('stroke', 'var(--red)');
        c.node.style.opacity = 0.55;
        burst(c.node.px + 140, c.node.py + 62, 'var(--red)', 12);
      }
    });
    good();
    SFX.flip();
    chest(alive().length - 1);
    if (alive().length === 1)
      zero(`Une seule copie résiste : celle ${de(alive()[0].who)}. Glisse-la sur le produit.`, null);
    else if (hit.length)
      zero(
        `Pour x = ${num(x)}, la copie ${de(hit[0])} ne donne pas ${num(v)} : barrée. Mais deux copies donnent encore ${num(v)}…`,
        null,
      );
    else
      zero(
        `Pour x = ${num(x)}, les copies restantes donnent toutes ${num(v)}. Ça ne départage rien : essaie une autre valeur.`,
        null,
      );
  };
  xs.forEach((x, i) => {
    const g = el('g', { class: 'btn', transform: `translate(${480 - 2 * 90 + i * 90},404)` });
    el('circle', { r: 30, fill: 'var(--panel2)', stroke: 'var(--sq)', 'stroke-width': 3 }, g);
    text(num(x), 0, 9, 26, '', g);
    g.addEventListener('click', () => pick(x));
  });
  text('Puis glisse la seule copie qui reste sur le produit.', 480, 476, 16, 'soft');
  function dropCopy(c, q) {
    const n = c.node;
    n.home();
    if (over || !(q.x > BX - 20 && q.x < BX + BW + 20 && q.y > BY - 20 && q.y < BY + BH + 30)) return;
    if (c.struck)
      return bad(
        `Cette copie est barrée : pour x = ${num(c.struck.x)}, elle donne ${num(c.struck.w)}, le produit donne ${num(P(c.struck.x))}.`,
      );
    if (alive().length > 1)
      return bad(
        `${['', 'Une', 'Deux', 'Trois'][alive().length]} copies donnent encore le même nombre que le produit${tried.length ? '. Choisis une autre valeur de x.' : ' : tu n’as essayé aucune valeur. Choisis-en une.'}`,
      );
    good();
    SFX.win();
    moveTo(n, BX + 20, BY + BH + 10);
    line(COPIES.line);
    over = true;
    done(
      `La copie ${de(c.who)} résiste. Les valeurs ont barré les autres ; c’est le développement, lui, qui prouve la sienne.`,
      { chestText: '✓' },
    );
  }
  setSolver(async () => {
    for (const x of COPIES_SOLVER_XS) {
      if (alive().length === 1) break;
      pick(x);
      await wait(500);
    }
    dropCopy(
      C.find((c) => c.ok),
      { x: 480, y: 90 },
    );
  });
  hint([480 - 90, 404]);
  line(`${COPIES.product} = ?`);
}
