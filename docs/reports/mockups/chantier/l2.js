/**
 * Lesson 2 — « Développer un produit de deux sommes » (3e, unit « Développer et factoriser »): the double distributivity.
 * Learning points: P1 expand (a + b)(c + d) by multiplying each term by each term; P2 show the equality by applying the
 * simple distributivity twice; P3 expand and reduce with minus signs and isolated terms; P4 check an expansion with a value.
 * Situation: a customer wants a terrace x + 3 by x + 2 but has not chosen x; the tiler (Zéro) must order the slabs now.
 * Own rounds of this file: `bands` (cut with the scissors, then label the bands and the pieces), `proof` (put the lines
 * of the general proof in order and give each its reason), `copies` (three students' expansions unmasked by values).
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
  U,
  X,
  G,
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
  clamp,
  num,
} from './core.js';
import { cover, order, stretch, cutter, canceller, cheater, terraceTest, holesMsg } from './gestures.js';
import { story, quiz, sprint, forge, written, brevet, fiche } from './panels.js';

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pickOne = (a) => a[rnd(0, a.length - 1)];
const de = (w) => (/^[AEIOUÉÈÂÎ]/.test(w) ? `d’${w}` : `de ${w}`);
const shuffle = (a) =>
  a
    .map((v) => [Math.random(), v])
    .sort((p, q) => p[0] - q[0])
    .map((p) => p[1]);
const O = ['+', '−'];

// —— drawings of the story ——
const dark = (x, y, w, h) => el('rect', { x, y, width: w, height: h, rx: 14, fill: '#0e1426', opacity: 0.85 });
const white = (t, x, y, s = 20) => {
  const e = text(t, x, y, s);
  e.style.fill = '#fff';
  return e;
};
/** The customer's plan: a terrace outline x + 3 by x + 2 (x drawn 120 px, 1 m drawn 30 px). */
function plan(x0, y0, inside = 'x = ?') {
  el('rect', {
    x: x0 - 40,
    y: y0 - 56,
    width: 330,
    height: 290,
    rx: 12,
    fill: '#f4f6ff',
    transform: `rotate(-2 ${x0 + 125} ${y0 + 90})`,
  });
  el('rect', {
    x: x0 + 20,
    y: y0,
    width: 210,
    height: 180,
    fill: '#dfe6f7',
    stroke: '#16203d',
    'stroke-width': 4,
    'stroke-dasharray': '12 7',
  });
  text('x + 3', x0 + 125, y0 - 16, 22).style.fill = '#16203d';
  text('x + 2', x0 - 12, y0 + 96, 22).style.fill = '#16203d';
  text(inside, x0 + 125, y0 + 100, 30).style.fill = '#3b6fd4';
}
const art = {
  ask() {
    backdrop();
    person(null, 170, 222, { shirt: '#e07a3f', s: 1.35 });
    zeroArt(null, 830, 300, 1.7, '?');
    plan(380, 120);
  },
  slabs() {
    backdrop();
    zeroArt(null, 150, 290, 1.9, '3');
    dark(300, 110, 600, 260);
    el('rect', { x: 330, y: 140, width: 120, height: 120, rx: 8, fill: FILL.sq });
    white('x sur x', 390, 296, 18);
    white('x²', 390, 208, 26);
    el('rect', { x: 490, y: 140, width: 40, height: 120, rx: 6, fill: FILL.strip });
    white('bande x', 510, 296, 18);
    el('rect', { x: 600, y: 220, width: 40, height: 40, rx: 6, fill: FILL.unit });
    white('dalle 1', 620, 296, 18);
    el('rect', { x: 740, y: 140, width: 40, height: 120, rx: 6, fill: NEG });
    white('à retirer', 760, 296, 18);
    white('le côté x d’une bande = le côté du grand carré', 600, 348, 16);
  },
  question() {
    backdrop();
    zeroArt(null, 180, 290, 2.1, '?');
    plan(470, 120, '? ? ?');
  },
};

// —— k1: the forge — his rule orders the slabs of (x + 2)(x + 5); the board lays them and shows holes or leftovers ——
const RULE = { 'a + b': 7, 'a × b': 10, a: 2, b: 5 };
function testOrder(pk) {
  const s = RULE[pk.s],
    u = RULE[pk.u],
    r = terraceTest(2, 5, [1, s, u]);
  if (!r.empty && !r.over)
    return {
      ok: true,
      line: '(x + 2)(x + 5) = x² + 7x + 10',
      msg: 'Ta règle commande 7 bandes et 10 dalles 1 : la terrasse est couverte, rien en trop.',
    };
  return {
    ok: false,
    line: `(x + 2)(x + 5) = x² + ${s}x + ${u} ?`,
    msg: `Ta règle commande ${s} bandes et ${u} dalles 1. ${holesMsg(r)}`,
  };
}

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
      bad('La coupe s’est arrêtée en route : le morceau tient encore. Va jusqu’au bout des pointillés.');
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

/**
 * CUT and LABEL — the block (x + 2)(x + 5). Phase 1: one cut, forced vertical, splits x + 2 into x | 2; the two bands are
 * labelled x(x + 5) and 2(x + 5). Phase 2: each band is cut across (x | 5) and the four pieces get their names.
 */
function bands(phase, intro) {
  const [ox, oy, GAP, W2, D5] = [130, 112, 18, 2 * U, 5 * U];
  zero(intro, phase === 1 ? '✂' : '6');
  const BAND = { L: 'x(x + 5)', R: '2(x + 5)' },
    PIECE = { TL: 'x²', BL: '5x', TR: '2x', BR: '10' };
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
          name: '(x + 2)(x + 5)',
          dims: ['x + 2', 'x + 5'],
        },
      ];
    const out = [];
    for (const [s, x, w, wl] of [
      ['L', ox, X, 'x'],
      ['R', ox + X + GAP, W2, '2'],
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
          dims: [wl, 'x + 5'],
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
        dims: [wl, '5'],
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
    text('2', rx + W2 / 2, oy - 14, 22, '', layer);
    if (phase === 2 && st.h.L) {
      text('x', ox - 26, oy + X / 2 + 8, 22, '', layer);
      text('5', ox - 26, oy + X + GAP + D5 / 2 + 8, 22, '', layer);
    } else text('x + 5', ox - 52, oy + (X + D5) / 2 + 8, 22, '', layer);
    if (phase === 2 && st.h.R) {
      text('x', rx + W2 + 22, oy + X / 2 + 8, 22, '', layer);
      text('5', rx + W2 + 22, oy + X + GAP + D5 / 2 + 8, 22, '', layer);
    }
  };
  const left = () =>
    phase === 1
      ? (st.v ? 0 : 1) + Object.values(st.name).filter((n) => !n).length
      : Object.values(st.h).filter((c) => !c).length + Object.values(st.four).filter((n) => !n).length;
  const refresh = () => {
    render();
    chest(left());
    if (phase === 1) {
      line(st.v ? `(x + 2)(x + 5) = ${st.name.L || '…'} + ${st.name.R || '…'}` : '(x + 2)(x + 5) = ?');
      if (st.name.L && st.name.R)
        done(
          'Deux bandes, deux produits : x + 2 s’est ouvert, (x + 5) est resté en bloc. C’est la distributivité simple.',
          { chestText: '✓' },
        );
      return;
    }
    const f = st.four;
    line(`x(x + 5) + 2(x + 5) = ${[f.TL, f.BL, f.TR, f.BR].map((n) => n || '…').join(' + ')}`);
    if (Object.values(f).every(Boolean)) {
      line('x(x + 5) + 2(x + 5) = x² + 5x + 2x + 10 = x² + 7x + 10');
      done(
        'Chaque bande s’est ouverte à son tour : deux distributivités simples, quatre produits. Réduit : x² + 7x + 10.',
        { chestText: '✓' },
      );
    }
  };
  const chips = [];
  const drop = (c, q) => {
    if (G.busy) return c.home();
    const p = geo().find((g) => q.x > g.x && q.x < g.x + g.w && q.y > g.y && q.y < g.y + g.h);
    if (!p) return c.home();
    c.home();
    if (p.id === 'all') return bad('Le bloc est encore entier : il garde ses deux parenthèses. Coupe-le d’abord.');
    if (!p.open) return bad(`Cette bande n’est pas encore coupée : ${p.name} garde sa parenthèse. Coupe-la d’abord.`);
    if (p.name) return zero('Ce morceau a déjà son étiquette.', null);
    if (c.v !== p.want)
      return bad(`Ce morceau mesure ${p.dims[0]} de large sur ${p.dims[1]} de haut : ${c.v} n’est pas son aire.`);
    name(c, p.id);
  };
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
    const tip = text('Coupe le bloc : fais glisser les ciseaux', 720, 120, 17, 'soft');
    const b = blade(ox + X, oy - 44, ox + X, oy + X + D5 + 16, () => {
      st.v = true;
      tip.textContent = 'Nomme chaque bande : glisse son étiquette';
      zero('Deux bandes. Glisse sur chacune l’étiquette de son aire.', null);
      showChips([BAND.L, BAND.R, 'x(x + 2)', '2x + 5', '5(x + 2)'], 180, 2);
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
        zero(`La bande ${BAND[s]} est coupée : deux morceaux simples à nommer.`, null);
        refresh();
      }),
    );
    showChips(['x²', '5x', '2x', '10', '7x', '7'], 110, 3);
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

/**
 * ORDER and JUSTIFY — the general proof: three lines to drag into their rows, then the reason of each line.
 * The distractor « a par c, b par d » is the classic mistake ac + bd: the board says which two products it forgets.
 */
function proof(intro) {
  zero(intro, '6');
  text('Prouve-le pour TOUS les nombres a, b, c, d :  (a + b)(c + d) = ac + ad + bc + bd', 480, 52, 18, 'soft');
  const LINES = [
    '(a + b)(c + d) = a(c + d) + b(c + d)',
    'a(c + d) = ac + ad   et   b(c + d) = bc + bd',
    'donc (a + b)(c + d) = ac + ad + bc + bd',
  ];
  const WHY = [
    'distributivité sur a + b',
    'distributivité sur c + d',
    'on remplace dans la ligne 1',
    'a par c, b par d, c’est tout',
  ];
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
    r.t2 = text('pourquoi ?', JX + JW / 2, r.y + 34, 17, 'soft');
  });
  text('Glisse chaque ligne à sa place, puis sa raison à côté.', 480, 306, 16, 'soft');
  const filled = () => ROWS.reduce((n, r) => n + !!r.line + !!r.why, 0);
  const refresh = () => {
    chest(6 - filled());
    const a = ROWS[0].line ? 'a(c + d) + b(c + d)' : '…',
      c = ROWS[2].line ? 'ac + ad + bc + bd' : '…';
    line(`(a + b)(c + d) = ${a} = ${c}`);
    if (filled() === 6)
      done('Prouvé pour tous les nombres : la distributivité simple, deux fois. Plus besoin de terrasse.', {
        chestText: '✓',
      });
  };
  const LINE_WHY = (i, r) =>
    i === 2
      ? 'Ce « donc » conclut : il vient en dernier.'
      : i === 0
        ? 'Cette ligne part du produit (a + b)(c + d) : c’est le point de départ.'
        : r === 0
          ? 'Cette ligne ouvre a(c + d) et b(c + d) : il faut d’abord les avoir écrits.'
          : 'Avant de conclure, il faut ouvrir a(c + d) et b(c + d).';
  const JUST_WHY = [
    'Dans cette ligne, c + d reste en bloc : c’est a + b qu’on ouvre.',
    'Dans cette ligne, c’est c + d qu’on ouvre : a et b restent devant.',
    'Cette ligne ne distribue rien : elle remet dans la ligne 1 ce que dit la ligne 2.',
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
          const r = rowAt(q, JX - 10, JW + 20);
          if (r < 0) return c.home();
          if (ROWS[r].why) return c.home();
          if (!ROWS[r].line) {
            c.home();
            return zero('Pose d’abord la ligne, puis sa raison.', null);
          }
          if (c.i === 3) {
            c.home();
            return bad('a × c et b × d seulement : sur la terrasse, ad et bc resteraient deux trous.');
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

/**
 * CLICK A VALUE, then DRAG — three copies of the same expansion; a value of x strikes the copies that do not give the
 * product's value. x = 0 strikes only the copy with the wrong constant: the copy « ac + bd » agrees at 0, so a second
 * value is needed. The last copy standing is dragged onto the product.
 */
function copies(intro) {
  const P = (x) => (x + 5) * (x - 3);
  const C = shuffle([
    { who: 'Inès', t: 'x² + 2x − 15', f: (x) => x * x + 2 * x - 15, ok: true },
    { who: 'Léo', t: 'x² − 15', f: (x) => x * x - 15 },
    { who: 'Sami', t: 'x² + 2x + 15', f: (x) => x * x + 2 * x + 15 },
  ]);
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
  text('(x + 5)(x − 3)', 480, 98, 30);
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
  const xs = [-1, 0, 1, 2, 3];
  const pick = (x) => {
    if (G.busy) return;
    const v = P(x),
      hit = [];
    tried.push(x);
    said.textContent = `pour x = ${num(x)} : ${num(x + 5)} × (${num(x - 3)}) = ${num(v)}`;
    said.setAttribute('class', '');
    line(`x = ${num(x)} : (x + 5)(x − 3) = ${num(x + 5)} × (${num(x - 3)}) = ${num(v)}`);
    C.forEach((c) => {
      const w = c.f(x);
      c.val.textContent = `pour x = ${num(x)} : ${num(w)}`;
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
      zero(`Une seule copie résiste : celle ${de(alive()[0].who)}. Glisse-la sur le produit.`, null);
    else if (hit.length)
      zero(
        `Pour x = ${num(x)}, la copie ${de(hit[0])} ne donne pas ${num(v)} : barrée. Mais deux copies donnent encore ${num(v)}…`,
        null,
      );
    else
      zero(
        `Pour x = ${num(x)}, les copies restantes donnent toutes ${num(v)}. Ça ne départage rien : essaie une autre valeur.`,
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
    if (G.busy || !(q.x > BX - 20 && q.x < BX + BW + 20 && q.y > BY - 20 && q.y < BY + BH + 30)) return;
    if (c.struck)
      return bad(
        `Cette copie est barrée : pour x = ${num(c.struck.x)}, elle donne ${num(c.struck.w)}, le produit donne ${num(P(c.struck.x))}.`,
      );
    if (alive().length > 1)
      return bad(
        `${['', 'Une', 'Deux', 'Trois'][alive().length]} copies donnent encore le même nombre que le produit${tried.length ? '. Choisis une autre valeur de x.' : ' : tu n’as essayé aucune valeur. Choisis-en une.'}`,
      );
    good();
    SFX.win();
    moveTo(n, BX + 20, BY + BH + 10);
    line('(x + 5)(x − 3) = x² − 3x + 5x − 15 = x² + 2x − 15');
    done(
      `La copie ${de(c.who)} résiste. Les valeurs ont barré les autres ; c’est le développement, lui, qui prouve la sienne.`,
      { chestText: '✓' },
    );
  }
  setSolver(async () => {
    pick(0);
    await wait(500);
    if (alive().length > 1) {
      pick(1);
      await wait(500);
    }
    dropCopy(
      C.find((c) => c.ok),
      { x: 480, y: 90 },
    );
  });
  hint([480 - 90, 404]);
  line('(x + 5)(x − 3) = ?');
}

// —— the sprint: (x + a)(x + b) with a, b between −6 and 6, not zero; distractors = the real mistakes ——
function gen() {
  const nz = () => pickOne([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);
  const a = nz(),
    b = nz(),
    s = a + b,
    p = a * b;
  const o = [poly(1, s, p)];
  const add = (list) => {
    for (const t of list)
      if (!o.includes(t)) {
        o.push(t);
        return;
      }
  };
  add([...shuffle([poly(1, 0, p), poly(1, -s, p)]), poly(1, -s, -p)]); // the middle term forgotten, or its sign wrong
  add([poly(1, s, s), poly(1, s, -p), poly(1, s, p + 1)]); // the constant a + b instead of ab (or its sign wrong)
  return { q: `(${side(a)})(${side(b)})`, o, a: 0 };
}

const LESSON = {
  id: 'l2',
  n: 2,
  title: 'Développer un produit de deux sommes',
  tagline: 'la double distributivité',
  world: 'Le chantier des dalles',
  hello:
    'Un client veut une terrasse… mais il n’a pas encore choisi sa taille. On commande quand même ! Clique la première étape.',
  goals: [
    'développer (a + b)(c + d) : chaque terme par chaque terme',
    'prouver cette règle avec deux distributivités simples',
    'développer et réduire avec des moins et des termes isolés',
    'contrôler un développement en remplaçant x par une valeur',
  ],
  next: { title: 'Factoriser une différence de deux carrés', href: 'chantier-lecon-3.html' },
  steps: [
    {
      id: 'warm',
      name: 'Échauffement',
      icon: '⚡',
      gesture: 'toucher',
      text: 'Six calculs rapides sur ce que tu sais déjà : distribuer, réduire, multiplier des x, une aire.',
      bravo: 'Tes outils sont prêts. La suite : multiplier deux sommes entre elles.',
      rounds: [
        () =>
          quiz({
            intro: 'Six calculs éclair pour réveiller les outils de cette leçon.',
            items: [
              {
                q: '3(x + 4)',
                o: ['3x + 12', '3x + 4', '3x + 7'],
                a: 0,
                why: 'Le 3 multiplie chaque terme : 3 × x et 3 × 4.',
              },
              { q: '3x + 2x', o: ['5x', '6x', '5x²'], a: 0, why: 'Trois bandes x et deux bandes x : cinq bandes x.' },
              { q: 'x × x', o: ['x²', '2x', 'x'], a: 0, why: 'x × x, c’est x au carré. 2x, c’est x + x.' },
              { q: 'x × 3', o: ['3x', 'x + 3', 'x³'], a: 0, why: 'x × 3 = 3 × x = 3x : trois fois x.' },
              {
                q: 'L’aire d’un rectangle de 5 m sur 3 m',
                o: ['15 m²', '8 m²', '16 m²'],
                a: 0,
                why: 'Une aire, c’est longueur × largeur : 5 × 3.',
              },
              {
                q: '2(x + 5)',
                o: ['2x + 10', '2x + 5', '2x + 7'],
                a: 0,
                why: 'Le 2 multiplie les deux termes : 2 × x et 2 × 5.',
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
      text: 'Un client, une terrasse… et une taille inconnue.',
      rounds: [
        () =>
          story([
            {
              art: art.ask,
              who: 'LE CLIENT',
              say: 'Ma terrasse fera x + 3 mètres sur x + 2 mètres. Le x ? Je le choisirai plus tard !',
              zero: 'Une terrasse dont on ne connaît pas la taille…',
              line: 'la terrasse : (x + 3) sur (x + 2)',
            },
            {
              art: art.slabs,
              who: 'ZÉRO',
              say: 'Au dépôt, trois sortes de dalles : x sur x, la bande x (x sur 1) et la dalle 1. Hachurée rouge : une dalle à retirer.',
              zero: 'Trois sortes de dalles, et une dalle à retirer.',
              chest: '3',
              line: 'x²   ·   x   ·   1',
            },
            {
              art: art.question,
              who: 'ZÉRO',
              say: 'Je dois commander MAINTENANT. Combien de dalles de chaque sorte, quel que soit x ?',
              line: '(x + 3)(x + 2) = ?',
            },
          ]),
      ],
    },
    {
      id: 'k1',
      name: 'Quatre produits',
      icon: '🗝',
      gesture: 'glisser · commander · tirer · couper · écrire sa règle',
      key: { name: 'la clé des quatre produits', rule: '(a + b)(c + d) = ac + ad + bc + bd' },
      text: 'Couvre la terrasse, commande avant de poser, puis découpe : chaque morceau doit avoir un nom simple.',
      bet: { q: 'Pour couvrir x + 3 sur x + 2, combien de bandes x ?', o: ['3', '5', '6'], a: 1 },
      rounds: [
        () => cover(3, 2, 'La terrasse x + 3 sur x + 2. Glisse les dalles du dépôt jusqu’à la couvrir, sans trou.'),
        () => order(1, 4, 'Terrasse x + 1 sur x + 4. Cette fois, commande AVANT de poser : combien de chaque sorte ?'),
        () => stretch(1, 4, 'Le client hésite sur x. Tire la poignée : la terrasse change… et ta commande ?'),
        () =>
          cutter(
            ['x', 1, 1, 1],
            ['x', 1, 1, 1, 1],
            2,
            'Un bloc (x + 3)(x + 4). Coupe-le pour que chaque morceau ait un nom simple.',
          ),
        () =>
          forge({
            intro:
              'Trois terrasses réussies. Écris TA règle ; je la teste sur une terrasse jamais vue : (x + 2)(x + 5).',
            evidence: {
              head: ['la terrasse', 'bandes x', 'dalles 1'],
              rows: [
                ['(x + 3)(x + 2)', '5', '6'],
                ['(x + 1)(x + 4)', '5', '4'],
                ['(x + 3)(x + 4)', '7', '12'],
              ],
            },
            sentence: [
              'Pour (x + a)(x + b) : bandes x = ',
              { id: 's', o: ['a + b', 'a × b', 'a', 'b'], a: 'a + b' },
              ' ; dalles 1 = ',
              { id: 'u', o: ['a + b', 'a × b', 'a', 'b'], a: 'a × b' },
              '.',
            ],
            idle: () => terraceTest(2, 5, [0, 0, 0]),
            lineText: '(x + 2)(x + 5) = x² + ?x + ?',
            test: testOrder,
            seal: { name: 'la double distributivité', rule: '(a + b)(c + d) = ac + ad + bc + bd' },
          }),
      ],
    },
    {
      id: 'k2',
      name: 'En deux temps',
      icon: '🗝',
      gesture: 'couper · glisser · ranger',
      key: { name: 'la clé de la preuve', rule: '(a + b)(c + d) = a(c + d) + b(c + d)' },
      text: 'Pourquoi quatre produits ? Coupe en deux temps : d’abord une somme, puis l’autre. Chaque coupe est une distributivité simple.',
      rounds: [
        () => bands(1, 'Le bloc (x + 2)(x + 5). Une seule coupe, verticale : fais glisser les ciseaux de haut en bas.'),
        () => bands(2, 'Chaque bande est encore un produit. Coupe-les en travers, puis nomme les quatre morceaux.'),
        () =>
          proof('Même chose avec des lettres : range les trois lignes de la preuve, et donne la raison de chacune.'),
        () =>
          cutter(['x', 1, 1, 1], ['x', 'x', 1], 2, '(x + 3)(2x + 1) : deux x côte à côte. Faut-il couper entre eux ?'),
      ],
    },
    {
      id: 'k3',
      name: 'Avec des moins',
      icon: '🗝',
      gesture: 'glisser · valider · écrire',
      key: { name: 'la clé des signes', rule: 'poser et retirer s’annulent\nmoins par moins donne plus' },
      text: 'Des bandes à retirer (hachurées) arrivent. Glisse une bande sur une bande de signe contraire : elles s’annulent.',
      bet: {
        q: '(x − 3)(x + 2) : après avoir annulé les paires, il restera…',
        o: ['+ x', '− x', 'aucune bande'],
        a: 1,
      },
      rounds: [
        () => canceller(-3, 2, '(x − 3)(x + 2) : 3 bandes à retirer, 2 à poser. Annule les paires, puis valide.'),
        () => canceller(4, -1, '(x + 4)(x − 1) : regarde les 4 dalles 1. Pourquoi sont-elles à retirer ?'),
        () => canceller(-2, -3, '(x − 2)(x − 3) : que des bandes à retirer. Et les dalles 1 ?'),
        () =>
          written({
            intro: 'Sans dalles, comme sur ta copie : développe et réduis.',
            prompt: 'Développe et réduis.',
            template: ['(x − 4)(x + 6) = x² ', { a: '+', o: O }, ' ', { a: 2 }, 'x ', { a: '−', o: O }, ' ', { a: 24 }],
            help: 'x² + 6x − 4x − 24 : les bandes donnent 6x − 4x, les dalles −4 × 6.',
            bravo: 'x² + 2x − 24 : 6 bandes posées, 4 retirées, et −4 × 6 = −24.',
          }),
        () =>
          written({
            intro: 'Un produit, puis un moins devant une parenthèse : deux leçons d’un coup.',
            prompt: 'Développe, puis réduis.',
            template: ['(x + 3)(x − 2) − (x² − 5) = ', { a: 1 }, 'x ', { a: '−', o: O }, ' ', { a: 1 }],
            help: 'x² − 2x + 3x − 6 − x² + 5 : le moins change le signe de x² ET de −5.',
            bravo: 'x² + x − 6 − x² + 5 = x − 1 : les x² s’annulent.',
          }),
      ],
    },
    {
      id: 'k4',
      name: 'Le contrôle',
      icon: '🗝',
      gesture: 'choisir une valeur · glisser · écrire',
      key: {
        name: 'la clé du contrôle',
        rule: 'une valeur qui ne marche pas suffit à réfuter\nune valeur qui marche ne prouve rien',
      },
      text: 'Remplace x par un nombre : si les deux côtés diffèrent, le développement a une erreur.',
      rounds: [
        () =>
          cheater({
            intro: 'Un camarade a écrit (x − 3)(x + 2) = x² − 6. Teste-le avec des valeurs de x.',
            who: 'Un camarade a développé :',
            fl: '(x − 3)(x + 2)',
            gl: 'x² − 6',
            f: (x) => (x - 3) * (x + 2),
            g: (x) => x * x - 6,
          }),
        () => copies('Trois copies de (x + 5)(x − 3), une seule est juste. Démasque les autres avec des valeurs de x.'),
        () =>
          written({
            intro: 'Ton tour de contrôler : calcule les deux côtés pour x = 2.',
            prompt: 'On a développé : (2x − 1)(x + 3) = 2x² + 5x − 3. Contrôle avec x = 2.',
            template: [
              '(2x − 1)(x + 3) = ',
              { a: 3, w: 50 },
              ' × ',
              { a: 5, w: 50 },
              ' = ',
              { a: 15, w: 56 },
              ' ; 2x² + 5x − 3 = ',
              { a: 15, w: 56 },
            ],
            help: '2 × 2 − 1 = 3 et 2 + 3 = 5. Puis 2 × 2² = 2 × 4 = 8 (pas 16), 5 × 2 = 10, et 8 + 10 − 3.',
            bravo:
              'Les deux côtés valent 15 : le contrôle passe. Il ne prouve rien, mais il aurait attrapé une erreur.',
            lineText: 'x = 2 : (2x − 1)(x + 3) = ?   2x² + 5x − 3 = ?',
          }),
      ],
    },
    {
      id: 'sprint',
      name: 'Le sprint',
      icon: '🏁',
      gesture: 'toucher vite',
      text: 'Soixante secondes. Un produit, trois développements, tu touches le bon.',
      bravo: 'Quatre produits et leurs signes, même à toute vitesse.',
      rounds: [
        () =>
          sprint({
            intro: 'Soixante secondes de produits (x + a)(x + b). Attention aux signes. Prêt ?',
            gen,
            goals: [5, 8, 11],
          }),
      ],
    },
    {
      id: 'brevet',
      name: 'Défi brevet',
      icon: '🎓',
      gesture: 'écrire',
      text: 'Un exercice comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'Quatre réponses justes : c’est exactement ce qu’on te demandera.',
      rounds: [
        () =>
          brevet({
            title: 'Une expression à réduire',
            statement: 'On donne <b>A = (x + 5)(x − 2) − x(x + 6)</b>.',
            parts: [
              {
                q: 'Développe (x + 5)(x − 2).',
                template: [
                  '(x + 5)(x − 2) = x² ',
                  { a: '+', o: O },
                  ' ',
                  { a: 3 },
                  'x ',
                  { a: '−', o: O },
                  ' ',
                  { a: 10 },
                ],
                help: 'x × x, x × (−2), 5 × x, 5 × (−2) : x² − 2x + 5x − 10.',
                ok: '(x + 5)(x − 2) = x² + 3x − 10',
              },
              {
                q: 'Développe x(x + 6).',
                template: ['x(x + 6) = x² + ', { a: 6 }, 'x'],
                help: 'x × x = x² et x × 6 = 6x.',
                ok: 'x(x + 6) = x² + 6x',
              },
              {
                q: 'Déduis-en la forme réduite de A.',
                template: ['A = ', { a: -3 }, 'x ', { a: '−', o: O }, ' ', { a: 10 }],
                help: 'A = x² + 3x − 10 − (x² + 6x) = x² + 3x − 10 − x² − 6x.',
                ok: 'A = −3x − 10',
              },
              {
                q: 'Calcule A pour x = −4.',
                template: ['A = ', { a: 2 }],
                help: 'Dans −3x − 10 : −3 × (−4) = 12, puis 12 − 10.',
                ok: '−3 × (−4) − 10 = 2',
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
      text: 'Ta page de révision : les règles, un exemple, les pièges.',
      rounds: [
        () =>
          fiche({
            rules: [
              {
                rule: '(a + b)(c + d) = ac + ad + bc + bd',
                name: 'la double distributivité',
                ex: '(x + 3)(x + 2) = x² + 5x + 6',
              },
              {
                rule: '(a + b)(c + d) = a(c + d) + b(c + d)',
                name: 'la preuve : la distributivité simple, deux fois',
                ex: '(x + 2)(x + 5) = x(x + 5) + 2(x + 5)',
              },
              {
                rule: 'moins par plus donne moins, moins par moins donne plus',
                name: 'les signes',
                ex: '(x − 3)(x + 2) = x² + 2x − 3x − 6 = x² − x − 6',
              },
              {
                rule: 'une valeur qui ne marche pas suffit à réfuter',
                name: 'le contrôle',
                ex: 'x = 1 : (x − 3)(x + 2) = −6 mais x² − 6 = −5',
              },
            ],
            example: ['A = (x + 5)(x − 2) − x(x + 6)', '= x² − 2x + 5x − 10 − x² − 6x', '= −3x − 10'],
            traps: [
              '(a + b)(c + d) n’est pas ac + bd : il manque ad et bc, deux trous sur la terrasse.',
              'Les signes : dans (x − 3)(x + 2), −3 × 2 = −6 et −3x + 2x = −x.',
              'Une valeur qui marche ne prouve rien : x = 0 ne voit pas qu’un terme en x manque.',
            ],
            words: [
              ['développer', 'transformer un produit en somme'],
              ['réduire', 'regrouper les termes de même sorte'],
              ['terme', 'ce qu’on additionne ou soustrait dans une somme'],
              ['facteur', 'ce qu’on multiplie dans un produit'],
            ],
          }),
      ],
    },
  ],
};
mount(LESSON);
