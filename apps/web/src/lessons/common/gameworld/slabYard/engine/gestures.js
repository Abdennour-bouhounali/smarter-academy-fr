/**
 * The hand gestures of « Le chantier des dalles »: each function sets up ONE round on the board and calls `done()` when
 * the student has solved it. Each also registers a solver (`setSolver`) that plays the solution through the same
 * handlers as the hand — used by the « Démo » button and by the automatic walk.
 * Rule of every round: the board never says « faux »; it shows a hole, a slab left over, a pair that does not cancel,
 * or a value that does not match.
 */
import {
  U,
  X,
  FILL,
  NEG,
  fillOf,
  G,
  el,
  text,
  html,
  wait,
  later,
  anim,
  line,
  SFX,
  zero,
  chest,
  burst,
  floatText,
  good,
  bad,
  penalty,
  hint,
  drag,
  piece,
  tagPiece,
  nameOf,
  moveTo,
  inside,
  dropIn,
  popOut,
  flipAnim,
  button,
  sides,
  terraceSlots,
  done,
  setSolver,
  setText,
  $,
  zeroArt,
  resources,
  setHelp,
} from './core.js';
import { KINDS, LET, exprOf, reduce, sum, poly, side, clamp, valueAt, same, witness, shown, m } from './poly';
import { tex } from './tex';

/** Two formulas side by side on the bottom line (an em space between them, outside the formulas). */
const both = (...f) => f.map(m).join('\u2003\u2003');

// the slabs of the table games (a strip is still x long: the same length as the side of the square). They are as BIG as
// their zone allows — the manipulation is the main part of the screen (owner, 2026-12-01): `layout` tries the largest
// scale whose rows fit `maxW` × `maxH`.
const MINI = { sq: [104, 104], strip: [32, 104], unit: [32, 32] };
function place(list, x0, y0, maxW, k) {
  const out = [];
  const gap = 8 * k,
    rowH = MINI.sq[1] * k + 14 * k;
  let cx = x0,
    cy = y0,
    urow = 0,
    right = x0,
    bottom = y0;
  const put = (x, y, w, h) => {
    out.push([x, y, w, h]);
    right = Math.max(right, x + w);
    bottom = Math.max(bottom, y + h);
  };
  list.forEach((o) => {
    const [w, h] = MINI[o.k].map((v) => v * k);
    if (o.k === 'unit') {
      if (urow === 3) {
        urow = 0;
        cx += w + gap;
      }
      if (urow === 0 && cx + w > x0 + maxW) {
        cx = x0;
        cy += rowH;
      }
      put(cx, cy + urow * (h + 4 * k), w, h);
      urow++;
      return;
    }
    if (urow) {
      cx += MINI.unit[0] * k + gap;
      urow = 0;
    }
    if (cx + w > x0 + maxW) {
      cx = x0;
      cy += rowH;
    }
    put(cx, cy, w, h);
    cx += w + gap;
  });
  return { out, w: right - x0, h: bottom - y0 };
}
function layout(list, x0, y0, maxW = 360, maxH = 215) {
  for (let k = 2; k >= 0.7; k -= 0.1) {
    const p = place(list, x0, y0, maxW, k);
    if (p.w <= maxW + 0.5 && p.h <= maxH + 0.5) return p.out;
  }
  return place(list, x0, y0, maxW, 0.7).out;
}
const slab = (o, at, cls = 'pc') =>
  tagPiece(
    Object.assign(piece(at[0], at[1], at[2], at[3], fillOf(o.k, o.neg), cls), {
      k: o.k,
      neg: o.neg,
      hx: at[0],
      hy: at[1],
    }),
  );
/**
 * AN EXPRESSION ABOVE ITS SLABS, BIG, each term in the colour of the slabs it counts (owner, 2026-12-01: « the operation
 * could be bigger on the top of the shapes to help the student see them both and connect the number with the shape (if
 * possible with similair colors) »): the x² term blue, the x term green, the units amber, a term to remove red.
 * Returns `set(list)`: the expression follows the slabs when they change.
 */
const TERM_INK = { sq: 'var(--sq)', strip: 'var(--strip)', unit: '#c9870f' };
function exprLabel(label, list, x, y, { size = 32, open = '', close = '' } = {}) {
  const t = el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', class: 'expr-label' });
  const span = (str, fill, fs) => {
    const n = el('tspan', fs ? { 'font-size': fs } : {}, t);
    setText(n, str);
    n.style.fill = fill;
    return n;
  };
  const set = (now) => {
    t.textContent = '';
    if (label) span(`${label}\u2002`, 'var(--soft)', Math.round(size * 0.62));
    if (open) span(m(open), 'var(--ink)');
    const terms = KINDS.flatMap((k) =>
      [false, true].map((neg) => ({ k, neg, c: now.filter((o) => o.k === k && o.neg === neg).length })),
    ).filter((o) => o.c);
    if (!terms.length) span(m('0'), 'var(--ink)');
    terms.forEach((o, i) => {
      const body = `${o.c === 1 && LET[o.k] ? '' : o.c}${LET[o.k]}`;
      const sign = o.neg ? '−' : i ? '+' : '';
      const ink = o.neg ? 'var(--red)' : TERM_INK[o.k];
      // a binary sign breathes on both sides (thin spaces: an SVG text keeps them)
      if (i) span(`\u2009${sign}\u2009`, ink).setAttribute('class', 'sy-tx');
      const n = span(m(i ? body : `${sign}${body}`), ink);
      // a term that ends on its exponent leaves the line raised: bring the next one back to the baseline
      if (n.lastChild?.getAttribute?.('font-size')) el('tspan', { dy: '0.36em' }, t).textContent = '\u200b';
    });
    if (close) span(m(close), 'var(--ink)');
  };
  set(list);
  return set;
}
/**
 * ZÉRO IS THE HAND (owner, 2026-12-01: « the student literally moves the robot … do the same thing for all the steps »):
 * in a round where slabs of a lot are turned over and carried, a small Zéro hovers over the slab he will act on, and
 * the keyboard steers him — ← → choose the slab, ↑ (or space) turn it over, ↓ (or Entrée) carry it to the table. The
 * mouse still works; a click or a drag takes Zéro to that slab. `flip(p)` / `drop(p)` are the round's own handlers.
 */
function zeroHand(lot, { flip: turn, drop: carry }) {
  const free = () => lot.filter((p) => !p.used && !p.gone);
  let sel = null;
  const ring = el('rect', {
    rx: 12,
    fill: 'none',
    stroke: 'var(--hot)',
    'stroke-width': 4,
    'stroke-dasharray': '9 6',
    'pointer-events': 'none',
  });
  const z = el('g', { class: 'handz', 'pointer-events': 'none' });
  zeroArt(z, 0, 0, 0.46, '');
  const show = () => {
    const f = free();
    if (!f.includes(sel)) sel = f[0] ?? null;
    z.style.display = ring.style.display = sel ? '' : 'none';
    if (!sel) return;
    z.style.transition = 'transform .16s ease';
    z.style.transform = `translate(${sel.px + sel.pw / 2}px,${sel.py - 22}px)`;
    ring.setAttribute('x', sel.px - 5);
    ring.setAttribute('y', sel.py - 5);
    ring.setAttribute('width', sel.pw + 10);
    ring.setAttribute('height', sel.ph + 10);
  };
  const off = resources().listen(window, 'keydown', (e) => {
    if (!G || G.busy || G.view !== 'play' || e.target?.closest?.('input, textarea')) return;
    const f = free();
    if (!f.length) return;
    const i = Math.max(0, f.indexOf(sel));
    if (e.key === 'ArrowRight') sel = f[(i + 1) % f.length];
    else if (e.key === 'ArrowLeft') sel = f[(i - 1 + f.length) % f.length];
    else if (e.key === 'ArrowUp' || e.key === ' ') turn(sel);
    else if (e.key === 'ArrowDown' || e.key === 'Enter') carry(sel);
    else return;
    e.preventDefault();
    show();
  });
  const before = G.onLeave;
  G.onLeave = () => {
    before?.();
    off();
  };
  show();
  return {
    show,
    at: (p) => {
      sel = p;
      show();
    },
  };
}
/** THE SLABS FADE (owner, 2026-12-01): the last round with the hands shows outlines carrying their written term. */
const ghostify = (pieces) => pieces.forEach((p) => p.classList.add('ghost'));
function legend(y = 500) {
  el('rect', { x: 40, y: y - 20, width: 28, height: 28, rx: 6, fill: FILL.strip });
  text(`plein = à poser ${m('(+)')}`, 165, y, 18, 'soft');
  el('rect', { x: 300, y: y - 20, width: 28, height: 28, rx: 6, fill: NEG });
  text(`hachuré = à retirer ${m('(−)')}`, 440, y, 18, 'soft');
  text(`une dalle ${m('+')} et la même dalle ${m('−')} s’annulent`, 750, y, 18, 'soft');
}
function flip(p) {
  p.neg = !p.neg;
  flipAnim(p, () => {
    p.r.setAttribute('fill', fillOf(p.k, p.neg));
    setText(p.t, nameOf(p));
  });
  SFX.flip();
}

/**
 * Lays an order and a lot together on the table, pairs every slab with its opposite, and shows what is left.
 * Used by the rule forges: the student's rule makes the lot, the table says whether everything cancels.
 */
export function cancelTest(orderList, lotList, title) {
  $('ctest')?.remove();
  const g = el('g', { id: 'ctest' });
  el('rect', { x: 30, y: 90, width: 480, height: 330, rx: 16, fill: 'var(--bed)' }, g);
  text(title, 270, 74, 19, 'soft', g);
  const all = [...orderList.map((o) => ({ ...o })), ...lotList.map((o) => ({ ...o }))];
  all.forEach((p) => {
    if (p.off) return;
    const t = all.find((q) => !q.off && q !== p && q.k === p.k && q.neg !== p.neg);
    if (t) p.off = t.off = true;
  });
  const sorted = KINDS.flatMap((k) => all.filter((p) => p.k === k));
  layout(sorted, 50, 120, 440).forEach((at, i) => {
    const p = slab(sorted[i], at, '');
    g.appendChild(p);
    if (sorted[i].off) p.style.opacity = 0.22;
    else {
      p.r.setAttribute('stroke', 'var(--hot)');
      p.r.setAttribute('stroke-width', 4);
    }
  });
  const left = all.filter((p) => !p.off);
  text(left.length ? `il reste : ${m(exprOf(left))}` : 'il ne reste rien', 270, 400, 22, '', g).style.fill = left.length
    ? 'var(--hot)'
    : 'var(--ok)';
  return left;
}

// ————————————————————————— the terrace: cover, order, stretch —————————————————————————

/** DRAG / PAINT-DRAG — cover the terrace (x + a)(x + b) with slabs taken at the depot. */
export function cover(a, b, intro) {
  const [ox, oy] = [90, 96];
  zero(intro, '?');
  el('rect', { x: ox - 6, y: oy - 6, width: X + a * U + 12, height: X + b * U + 12, rx: 10, fill: 'var(--bed)' });
  sides(null, ox, oy, a, b);
  const slots = terraceSlots(ox, oy, a, b);
  const hot = el('rect', { class: 'hotslot', rx: 7, visibility: 'hidden' });
  const refresh = () => {
    const n = KINDS.map((k) => slots.filter((s) => s.k === k && s.p).length),
      left = slots.filter((s) => !s.p).length;
    line(m(`(x + ${a})(x + ${b}) = ${n.some(Boolean) ? poly(...n) : '?'}${left && n.some(Boolean) ? ' + …' : ''}`));
    chest(left);
    if (!left) done('Couverte, sans trou ni reste. Lis la ligne du bas : c’est la commande.');
  };
  const place = (s) => {
    const p = piece(s.x, s.y, s.w, s.h, FILL[s.k]);
    dropIn(p);
    s.p = p;
    good();
    SFX.snap();
    p.addEventListener('click', () => {
      if (G.busy) return;
      p.remove();
      s.p = null;
      refresh();
    });
    refresh();
  };
  const nearest = (k, p) =>
    slots
      .filter((s) => s.k === k && !s.p)
      .map((s) => ({ s, d: Math.hypot(p.x - s.x - s.w / 2, p.y - s.y - s.h / 2) }))
      .sort((u, v) => u.d - v.d)[0];
  text('le dépôt', 780, 64, 19, 'soft');
  el('rect', { x: 630, y: 76, width: 300, height: 290, rx: 14, fill: 'var(--bed)' });
  [
    ['sq', 646, 96, X, X],
    ['strip', 812, 96, U, X],
    ['unit', 868, 96, U, U],
  ].forEach(([k, x, y, w, h]) => {
    const src = piece(x, y, w, h, FILL[k]);
    text(
      { sq: `${m('x')} sur ${m('x')}`, strip: `${m('x')} sur ${m('1')}`, unit: `${m('1')} sur ${m('1')}` }[k],
      x + w / 2,
      y + h + 26,
      17,
      'soft',
    );
    let ghost = null,
      target = null,
      laid = 0;
    drag(src, {
      start: () => {
        laid = 0;
        target = null;
        ghost = piece(x, y, w, h, FILL[k]);
        ghost.style.opacity = 0.85;
        ghost.style.pointerEvents = 'none';
      },
      move: (q) => {
        const c = nearest(k, q);
        target = c && c.d < 110 ? c.s : null;
        // paint-drag: a strip or a small slab is laid as soon as the pointer is on a free place of its kind
        if (
          target &&
          k !== 'sq' &&
          q.x > target.x &&
          q.x < target.x + target.w &&
          q.y > target.y &&
          q.y < target.y + target.h
        ) {
          place(target);
          laid++;
          target = null;
        }
        const [gw, gh] = target ? [target.w, target.h] : [w, h];
        ghost.r.setAttribute('width', gw - 4);
        ghost.r.setAttribute('height', gh - 4);
        moveTo(ghost, q.x - gw / 2, q.y - gh / 2);
        hot.setAttribute('visibility', target ? 'visible' : 'hidden');
        if (target) {
          hot.setAttribute('x', target.x + 2);
          hot.setAttribute('y', target.y + 2);
          hot.setAttribute('width', target.w - 4);
          hot.setAttribute('height', target.h - 4);
        }
      },
      end: (q, moved) => {
        ghost.remove();
        hot.setAttribute('visibility', 'hidden');
        if (!moved || G.busy) return;
        if (target) place(target);
        else if (!laid) bad('Cette dalle ne tient pas ici : regarde sa taille.');
      },
    });
  });
  setSolver(async () => {
    for (const s of slots)
      if (!s.p) {
        place(s);
        await wait(70);
      }
  });
  hint([890, 118], [ox + X + 22, oy + X + 22]);
  refresh();
}

/** Draws the terrace with `n` slabs of each kind laid and returns what the board shows: holes and slabs left over. */
export function terraceTest(a, b, n, { ox = 90, oy = 96 } = {}) {
  $('ttest')?.remove();
  const g = el('g', { id: 'ttest' });
  el('rect', { x: ox - 6, y: oy - 6, width: X + a * U + 12, height: X + b * U + 12, rx: 10, fill: 'var(--bed)' }, g);
  sides(g, ox, oy, a, b);
  const sl = terraceSlots(ox, oy, a, b);
  let empty = 0,
    over = 0,
    i = 0;
  KINDS.forEach((k, ki) => {
    const mine = sl.filter((s) => s.k === k);
    mine.forEach((s, j) => {
      if (j < n[ki])
        anim(
          el(
            'rect',
            { class: 'cell', x: s.x + 2, y: s.y + 2, width: s.w - 4, height: s.h - 4, rx: 7, fill: FILL[k] },
            g,
          ),
          [
            { opacity: 0, transform: 'translateY(-20px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          { duration: 260, delay: i++ * 40, fill: 'backwards' },
        );
      else {
        anim(
          el(
            'rect',
            {
              x: s.x + 3,
              y: s.y + 3,
              width: s.w - 6,
              height: s.h - 6,
              rx: 7,
              fill: 'none',
              stroke: 'var(--hot)',
              'stroke-width': 3,
              'stroke-dasharray': '7 6',
            },
            g,
          ),
          [{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }],
          { duration: 1000, iterations: Infinity },
        );
        empty++;
      }
    });
    const extra = Math.max(0, n[ki] - mine.length);
    over += extra;
    for (let e = 0; e < Math.min(extra, 8); e++)
      el(
        'rect',
        {
          x: 440 + ki * 40,
          y: 380 - e * 16,
          width: k === 'sq' ? 34 : k === 'strip' ? 14 : 14,
          height: k === 'unit' ? 12 : 12,
          rx: 3,
          fill: FILL[k],
        },
        g,
      );
  });
  if (over) text('ce qui reste', 480, 410, 15, 'soft', g);
  return { empty, over, need: [1, a + b, a * b] };
}
export const holesMsg = (r) =>
  [
    r.empty
      ? `Il reste ${r.empty} emplacement${r.empty > 1 ? 's' : ''} vide${r.empty > 1 ? 's' : ''} : regarde où.`
      : '',
    r.over ? `${r.over} dalle${r.over > 1 ? 's sont restées' : ' est restée'} en trop.` : '',
  ]
    .filter(Boolean)
    .join(' ');

/** COUNT then LAY — the student writes his order (how many of each slab), the board lays it and shows holes. */
export function order(a, b, intro) {
  zero(intro, '?');
  const n = [1, 0, 0];
  terraceTest(a, b, [0, 0, 0]);
  const names = [`dalles ${tex(m('x²'))}`, `bandes ${tex(m('x'))}`, `dalles ${tex(m('1'))}`];
  const L =
    html(`<div class="panel right order"><h3>Ta commande</h3><p>Combien de dalles de chaque sorte, quelle que soit ${tex(m('x'))} ?</p>
    ${names.map((t, i) => `<div class="count"><span class="cn">${t}</span><button class="chip" data-m="${i}">−</button><span class="cv" id="on${i}">${n[i]}</span><button class="chip" data-p="${i}">+</button></div>`).join('')}
    <button class="big go" id="olay">Poser les dalles</button></div>`);
  const set = (i, v) => {
    n[i] = clamp(v, 0, 30);
    $(`on${i}`).textContent = n[i];
    SFX.tick();
  };
  L.querySelectorAll('[data-m]').forEach((b2) => (b2.onclick = () => set(+b2.dataset.m, n[+b2.dataset.m] - 1)));
  L.querySelectorAll('[data-p]').forEach((b2) => (b2.onclick = () => set(+b2.dataset.p, n[+b2.dataset.p] + 1)));
  const lay = () => {
    if (G.busy) return;
    const r = terraceTest(a, b, n);
    good();
    SFX.snap();
    if (!r.empty && !r.over) {
      line(m(`(x + ${a})(x + ${b}) = ${poly(...r.need)}`));
      return done('Pile ce qu’il faut : ni trou, ni reste.');
    }
    line(`${m(`(x + ${a})(x + ${b}) = ?`)}\u2003\u2003ta commande : ${m(poly(...n))}`);
    bad(holesMsg(r));
    chest(r.empty + r.over);
  };
  $('olay').onclick = lay;
  setSolver(async () => {
    [1, a + b, a * b].forEach((v, i) => set(i, v));
    await wait(250);
    lay();
  });
  line(m(`(x + ${a})(x + ${b}) = ?`));
}

/** STRETCH — pull the handle of x: the terrace changes, the order does not. */
export function stretch(a, b, intro) {
  const [ox, oy] = [90, 110];
  zero(intro, 'x');
  const g = el('g');
  let x = X,
    lo = X,
    hi = X;
  const draw = () => {
    g.innerHTML = '';
    el('rect', { x: ox - 6, y: oy - 6, width: x + a * U + 12, height: x + b * U + 12, rx: 10, fill: 'var(--bed)' }, g);
    terraceSlots(ox, oy, a, b, x).forEach((s) =>
      el('rect', { x: s.x + 2, y: s.y + 2, width: s.w - 4, height: s.h - 4, rx: 7, fill: FILL[s.k] }, g),
    );
    sides(g, ox, oy, a, b, x);
    text(`${m(`x = ${(x / U).toFixed(1).replace('.', ',')}`)} m`, 780, 150, 32, '', g);
    text(`commande : ${m(poly(1, a + b, a * b))}`, 780, 200, 22, 'soft', g);
    text(
      lo > 100
        ? `← tire ${m('x')} jusqu’à le rendre petit`
        : hi < 220
          ? `tire ${m('x')} jusqu’à le rendre grand →`
          : '',
      780,
      250,
      19,
      'soft',
      g,
    );
  };
  draw();
  const h = el('g', { class: 'pc', transform: `translate(${ox + x},${oy - 52})` });
  el('circle', { r: 18, fill: 'var(--hot)' }, h);
  text('↔', 0, 7, 20, '', h).style.fill = '#2b1d00';
  const setX = (v) => {
    x = clamp(v, 84, 236);
    lo = Math.min(lo, x);
    hi = Math.max(hi, x);
    h.setAttribute('transform', `translate(${ox + x},${oy - 52})`);
    draw();
  };
  const check = () => {
    good();
    if (lo <= 100 && hi >= 220)
      done(`${m('x')} a changé du simple au double, la commande n’a pas bougé : elle est vraie pour TOUT ${m('x')}.`);
  };
  drag(h, { move: (q) => setX(q.x - ox), end: check });
  setSolver(async () => {
    for (const v of [120, 84, 160, 236]) {
      setX(v);
      await wait(180);
    }
    check();
  });
  line(m(`(x + ${a})(x + ${b}) = ${poly(1, a + b, a * b)}`));
  hint([ox + x, oy - 52], [ox + 90, oy - 52]);
}

// ————————————————————————————————— cut —————————————————————————————————

/** CUT — one block; a scissor cuts it from edge to edge (click again to join). Atoms of a side: 'x' or 1. */
export function cutter(cols, rows, par, intro) {
  const [ox, oy] = [170, 104],
    size = (t) => (t === 'x' ? X : U);
  zero(intro, '?');
  const edges = (atoms) => atoms.reduce((e, t) => [...e, e[e.length - 1] + size(t)], [0]);
  const bx = edges(cols),
    by = edges(rows),
    W = bx[bx.length - 1],
    D = by[by.length - 1];
  const V = new Set(),
    H = new Set(),
    layer = el('g');
  const seg = (atoms, i0, i1) => ({
    x: atoms.slice(i0, i1).filter((t) => t === 'x').length,
    c: atoms.slice(i0, i1).filter((t) => t === 1).length,
  });
  const nm = (s) =>
    sum([
      [s.x, 'x'],
      [s.c, ''],
    ]);
  const single = (s) => !(s.x && s.c);
  const pow = (A, B) => (A.x ? 1 : 0) + (B.x ? 1 : 0),
    coef = (A, B) => (A.x || A.c) * (B.x || B.c);
  const label = (A, B) => {
    if (single(A) && single(B)) return (coef(A, B) === 1 && pow(A, B) ? '' : coef(A, B)) + ['', 'x', 'x²'][pow(A, B)];
    if (single(A)) return `${nm(A)}(${nm(B)})`;
    if (single(B)) return `${nm(B)}(${nm(A)})`;
    return `(${nm(A)})(${nm(B)})`;
  };
  const whole = `(${nm(seg(cols, 0, cols.length))})(${nm(seg(rows, 0, rows.length))})`;
  const runs = (atoms, e, put) => {
    let i = 0;
    while (i < atoms.length) {
      let j = i;
      if (atoms[i] === 1) while (j + 1 < atoms.length && atoms[j + 1] === 1) j++;
      put(atoms[i] === 'x' ? 'x' : `${j - i + 1}`, (e[i] + e[j + 1]) / 2);
      i = j + 1;
    }
  };
  runs(cols, bx, (t, at) => text(m(t), ox + at, oy - 76, 24));
  runs(rows, by, (t, at) => text(m(t), ox - 104, oy + at + 8, 24));
  const render = () => {
    layer.innerHTML = '';
    const xs = [0, ...[...V].sort((m, n) => m - n), cols.length],
      ys = [0, ...[...H].sort((m, n) => m - n), rows.length];
    const names = [],
      tot = [0, 0, 0];
    let blocks = 0;
    for (let j = 0; j < ys.length - 1; j++)
      for (let i = 0; i < xs.length - 1; i++) {
        const A = seg(cols, xs[i], xs[i + 1]),
          B = seg(rows, ys[j], ys[j + 1]),
          ok = single(A) && single(B);
        const k = !ok ? 'blk' : ['unit', 'strip', 'sq'][pow(A, B)];
        if (ok) tot[2 - pow(A, B)] += coef(A, B);
        else blocks++;
        const x0 = bx[xs[i]],
          y0 = by[ys[j]],
          w = bx[xs[i + 1]] - x0,
          h = by[ys[j + 1]] - y0;
        anim(
          el(
            'rect',
            { class: 'cell', x: ox + x0 + 3, y: oy + y0 + 3, width: w - 6, height: h - 6, rx: 8, fill: `var(--${k})` },
            layer,
          ),
          [{ transform: 'scale(.92)' }, { transform: 'scale(1)' }],
          { duration: 180 },
        );
        if (w > 40 && h > 26)
          text(m(label(A, B)), ox + x0 + w / 2, oy + y0 + h / 2 + 7, w > 100 ? 21 : 16, '', layer).style.fill = '#fff';
        names.push(label(A, B));
      }
    V.forEach((i) =>
      el('line', { class: 'cutline', x1: ox + bx[i], y1: oy - 6, x2: ox + bx[i], y2: oy + D + 6 }, layer),
    );
    H.forEach((i) =>
      el('line', { class: 'cutline', x1: ox - 6, y1: oy + by[i], x2: ox + W + 6, y2: oy + by[i] }, layer),
    );
    const cuts = V.size + H.size;
    line(m(`${whole} = ${cuts ? names.join(' + ') : '?'}`));
    chest(cuts ? blocks : '?');
    if (!blocks && cuts) {
      const extra = Math.max(0, cuts - par);
      if (extra) penalty(extra);
      line(m(`${whole} = ${poly(...tot)}`));
      done(
        extra
          ? `Réussi en ${cuts} coupes ; ${par} suffisaient. Réduit : ${m(poly(...tot))}.`
          : `${par} coupes, pas une de plus : chaque terme multiplie chaque terme. Réduit : ${m(poly(...tot))}.`,
      );
    } else if (cuts === 1)
      zero(`Deux bandes : ${names.map(m).join(' et ')}. C’est la distributivité simple. Coupe encore.`, null);
    else if (cuts) zero('Un morceau violet garde une parenthèse : il n’a pas encore de nom simple.', null);
  };
  const toggle = (set, i) => {
    if (G.busy) return;
    set.has(i) ? set.delete(i) : set.add(i);
    good();
    SFX.cut();
    render();
  };
  const scissor = (set, i, cx, cy) => {
    const g = el('g', { class: 'btn', transform: `translate(${cx},${cy})` });
    el('circle', { r: 16, fill: 'var(--panel2)', stroke: 'var(--hot)', 'stroke-width': 3 }, g);
    text('✂', 0, 6, 17, '', g);
    g.addEventListener('click', () => toggle(set, i));
  };
  for (let i = 1; i < cols.length; i++) scissor(V, i, ox + bx[i], oy - 40);
  for (let j = 1; j < rows.length; j++) scissor(H, j, ox - 54, oy + by[j]);
  text(`objectif : ${par} coupes`, 780, 130, 22, 'soft');
  // the solution cuts where the kind of atom changes (between an x and a metre), nowhere else
  const change = (atoms) => atoms.map((t, i) => (i && atoms[i - 1] !== t ? i : 0)).filter(Boolean);
  setSolver(async () => {
    [...V].forEach((i) => V.delete(i));
    [...H].forEach((i) => H.delete(i));
    for (const i of change(cols)) {
      toggle(V, i);
      await wait(350);
    }
    for (const j of change(rows)) {
      toggle(H, j);
      await wait(350);
    }
  });
  hint([ox + bx[change(cols)[0] || 1], oy - 40]);
  render();
}

// ————————————————————————— the table: flip, subtract, multiply —————————————————————————

/** FLIP then DRAG — the return slip: every slab of the order must meet its opposite on the table. */
export function flipper(orderList, lotNeg, intro, { teach = false, ghost = false } = {}) {
  // `teach`: the lot was prepared by Zéro, with mistakes — he must find them (turning a right slab is a miss)
  // `ghost`: the slabs are outlines carrying their written term — the step before the copy
  zero(intro, orderList.length);
  el('rect', { x: 40, y: 84, width: 420, height: 300, rx: 16, fill: 'var(--bed)' });
  el('rect', { x: 500, y: 84, width: 420, height: 300, rx: 16, fill: 'var(--bed)', 'fill-opacity': 0.5 });
  const table = layout(orderList, 70, 120).map((at, i) => slab(orderList[i], at, ''));
  const lot = layout(orderList, 530, 120).map((at, i) => slab({ k: orderList[i].k, neg: lotNeg[i] }, at));
  exprLabel('① la commande :', orderList, 250, 62);
  const lotLabel = exprLabel(teach ? '② le lot de Zéro :' : '② ton lot de retour :', lot, 710, 62);
  text(teach ? 'But : corriger le lot, puis vider la table' : 'But : vider la table', 250, 362, 19, 'soft');
  text('clic ou ↑ : retourner · glisser ou ↓ : poser', 710, 362, 18, 'soft');
  if (ghost) ghostify([...table, ...lot]);
  let hand = null;
  legend(492);
  let touched = false;
  const refresh = () => {
    line(m(`−(${exprOf(orderList)}) = ${touched ? exprOf(lot) : '?'}`));
    lotLabel(lot);
    hand?.show();
    const left = table.filter((p) => !p.gone).length;
    chest(left);
    if (!left) done('Table vide : l’opposé d’une somme, c’est l’opposé de CHAQUE terme.');
  };
  const doFlip = (p) => {
    // Zéro's lot: a slab that was already the opposite of its twin must be left alone
    if (teach && p.neg !== orderList[lot.indexOf(p)].neg)
      return bad(
        `${nameOf(p)} était juste : elle annule bien sa jumelle. Cherche une dalle qui a gardé le signe de la commande.`,
      );
    touched = true;
    flip(p);
    good();
    zero(p.neg ? 'Retournée : hachurée, c’est une dalle à retirer.' : 'Retournée : c’est une dalle à poser.', null);
    refresh();
  };
  const drop = (p) => {
    const twin = table.find((t) => !t.gone && t.k === p.k && t.neg !== p.neg);
    if (twin) {
      touched = true;
      p.used = true;
      p.style.pointerEvents = 'none';
      moveTo(p, twin.px, twin.py);
      good();
      SFX.pop();
      burst(twin.px + twin.pw / 2, twin.py + twin.ph / 2);
      floatText(`${nameOf(twin)} et ${nameOf(p)} : ${m('0')}`, 250, 340);
      popOut(twin);
      popOut(p);
      zero('Une dalle et son opposée : il ne reste rien à cet endroit.', null);
      return refresh();
    }
    // no opposite on the table: it lands on a slab of its own sign, the board shows the pair counts double, and it comes back
    const twinSame = table.find((t) => !t.gone && t.k === p.k);
    if (twinSame) {
      moveTo(p, twinSame.px + 10, twinSame.py + 10);
      floatText(`${nameOf(twinSame)} et ${nameOf(p)} : ça fait ${m('2')}, pas ${m('0')}`, 250, 340, 'var(--hot)');
    }
    bad(`Sur la table, aucune dalle n’est l’opposée de « ${nameOf(p)} » : retourne-la d’abord (clic).`);
    later(() => !p.used && moveTo(p, p.hx, p.hy), twinSame ? 1100 : 0);
  };
  lot.forEach((p) =>
    drag(p, {
      move: (q, dx, dy) => !p.used && moveTo(p, p.hx + dx, p.hy + dy),
      end: (q, moved) => {
        if (p.used) return;
        hand?.at(p);
        if (!moved) return doFlip(p);
        if (q.x > 470) return moveTo(p, p.hx, p.hy);
        drop(p);
      },
    }),
  );
  setSolver(async () => {
    for (let i = 0; i < lot.length; i++) {
      const p = lot[i];
      if (p.used) continue;
      if (p.neg === orderList[i].neg) {
        doFlip(p);
        await wait(380);
      }
      drop(p);
      await wait(260);
    }
  });
  // « Vérifier mon lot »: the whole lot is judged at once, and what does not fit is said for THIS lot (owner, 2026-12-01)
  const check = async () => {
    const mine = lot.filter((p) => !p.used);
    if (G.busy || !mine.length) return;
    const need = (p) => !orderList[lot.indexOf(p)].neg; // the slab that cancels its twin has the opposite sign
    const off = mine.filter((p) => p.neg !== need(p));
    if (!off.length) {
      zero('Ton lot est l’opposé de la commande, terme par terme. Regarde-les s’annuler !', null, 'ok');
      for (const p of mine) {
        if (p.used) continue;
        drop(p);
        await wait(240);
      }
      return;
    }
    off.forEach((p) => anim(p, [{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }], { duration: 420, iterations: 3 }));
    const first = orderList[0].k;
    const firstOk = mine.filter((p) => p.k === first).every((p) => p.neg === need(p));
    const allOff = off.length === mine.length;
    if (allOff && !touched)
      return bad(
        'Ton lot est encore la commande elle-même. Pour l’annuler il faut son opposé : retourne les dalles (clic).',
      );
    if (firstOk && mine.some((p) => p.k !== first))
      return bad(
        `Tu as changé le signe du premier terme seulement. L’opposé change le signe de CHAQUE terme : regarde ${nameOf(off[0])}.`,
      );
    const p = off[0];
    bad(
      `${nameOf(p)} rencontrerait ${nameOf({ k: p.k, neg: p.neg })} sur la table : même signe, elles s’ajoutent au lieu de s’annuler. Retourne-la.`,
    );
  };
  button('✓ Vérifier mon lot', 560, 398, 300, check).setAttribute('data-sy-verify', '');
  hand = zeroHand(lot, { flip: doFlip, drop });
  // the hint (one diamond): one slab that still has the order's sign is turned over for him
  setHelp(() => {
    const p = lot.find((o) => !o.used && o.neg === orderList[lot.indexOf(o)].neg);
    if (!p) {
      zero('Ton lot est déjà l’opposé de la commande : il ne reste qu’à le poser.', null);
      return false;
    }
    touched = true;
    flip(p);
    hand.at(p);
    zero(`Indice : cette dalle avait gardé le signe de la commande. Retournée, elle annulera sa jumelle.`, null, 'ok');
    refresh();
    return true;
  });
  hint([lot[0].hx + 16, lot[0].hy + 40]);
  line(m(`−(${exprOf(orderList)}) = ?`));
}

/** FLIP then DRAG — A − (B): the slabs of B are returned; each must reach the table as its opposite. */
export function subtract(base, sub, intro, { plus = false, ghost = false } = {}) {
  // `plus`: the CONTRAST — a + before the bracket: the slabs join the table as they are, no sign changes
  const op = plus ? '+' : '−';
  zero(intro, sub.length);
  el('rect', { x: 40, y: 84, width: 460, height: 330, rx: 16, fill: 'var(--bed)' });
  el('rect', { x: 540, y: 84, width: 380, height: 330, rx: 16, fill: 'var(--bed)', 'fill-opacity': 0.5 });
  exprLabel('① sur la table :', base, 270, 62);
  exprLabel(plus ? '② le client ajoute :' : '② le client rend :', sub, 730, 62, { open: '(', close: ')' });
  text(m(op), 562, 200, 54);
  text(m('('), 596, 204, 80, 'soft');
  text(m(')'), 900, 204, 80, 'soft');
  text('clic ou ↑ : retourner · glisser ou ↓ : poser', 730, 394, 18, 'soft');
  legend(450);
  const table = layout(base, 60, 110, 420).map((at, i) => slab(base[i], at, ''));
  const lot = layout(sub, 620, 120, 260).map((at, i) => Object.assign(slab(sub[i], at), { was: sub[i].neg }));
  if (ghost) ghostify([...table, ...lot]);
  let hand = null;
  const joined = [];
  const want = reduce(base).map((v, i) => v + (plus ? 1 : -1) * reduce(sub)[i]);
  const now = () => [...table.filter((p) => !p.gone), ...joined.filter((p) => !p.gone)];
  const refresh = () => {
    const used = lot.filter((p) => p.used);
    line(
      m(
        `${exprOf(base)} ${op} (${exprOf(sub)}) = ${exprOf(base)}${
          used.length
            ? ' ' +
              sum(
                KINDS.flatMap((k) =>
                  [false, true].map((neg) => [
                    (neg ? -1 : 1) * used.filter((o) => o.k === k && o.neg === neg).length,
                    LET[k],
                  ]),
                ).filter(([c]) => c),
              )
                .replace(/^−/, '− ')
                .replace(/^(?=[^−])/, '+ ')
            : ' …'
        }`,
      ),
    );
    chest(lot.filter((p) => !p.used).length);
    hand?.show();
    if (lot.some((p) => !p.used)) return;
    const got = reduce(now());
    if (same(got, want)) {
      line(m(`${exprOf(base)} ${op} (${exprOf(sub)}) = ${poly(...want)}`));
      return done(
        plus
          ? `Réduit : ${m(poly(...want))}. Un + devant la parenthèse : chaque terme garde son signe.`
          : `Réduit : ${m(poly(...want))}. Soustraire une parenthèse, c’est ajouter l’opposé de chacun de ses termes.`,
      );
    }
    const x = witness(want, got);
    bad(
      `Contrôle avec ${m(`x = ${x}`)} : le calcul vaut ${m(shown(valueAt(want, x)))}, ta table vaut ${m(shown(valueAt(got, x)))}. ${plus ? 'Avec un + devant la parenthèse, aucun signe ne change' : 'Un terme n’a pas changé de signe'} : recommence la manche.`,
    );
  };
  const doFlip = (p) => {
    flip(p);
    good();
    zero(p.neg ? 'Retournée : une dalle à retirer.' : 'Retournée : une dalle à poser.', null);
  };
  const drop = (p) => {
    p.used = true;
    p.style.pointerEvents = 'none';
    const twin = now().find((t) => t.k === p.k && t.neg !== p.neg);
    if (twin) {
      moveTo(p, twin.px, twin.py);
      good();
      SFX.pop();
      burst(twin.px + twin.pw / 2, twin.py + twin.ph / 2);
      popOut(twin);
      popOut(p);
      zero('Elle rencontre son opposée : toutes deux disparaissent.', null);
    } else {
      const at = [70 + joined.length * 40, 300];
      moveTo(p, at[0], at[1]);
      p.gone = false;
      joined.push(p);
      good();
      SFX.snap();
      zero('Aucune opposée sur la table : elle s’ajoute.', null);
    }
    refresh();
  };
  lot.forEach((p) =>
    drag(p, {
      move: (q, dx, dy) => !p.used && moveTo(p, p.hx + dx, p.hy + dy),
      end: (q, moved) => {
        if (p.used) return;
        hand?.at(p);
        if (!moved) return doFlip(p);
        if (q.x > 520) return moveTo(p, p.hx, p.hy);
        drop(p);
      },
    }),
  );
  setSolver(async () => {
    for (const p of lot) {
      if (p.used) continue;
      if ((p.neg === p.was) !== plus) {
        doFlip(p);
        await wait(380);
      }
      drop(p);
      await wait(280);
    }
  });
  hand = zeroHand(lot, { flip: doFlip, drop });
  // the hint (one diamond): one slab of the bracket gets the sign it must have before it joins the table
  setHelp(() => {
    const p = lot.find((o) => !o.used && (o.neg === o.was) !== plus);
    if (!p) {
      zero('Chaque dalle a déjà le bon signe : il ne reste qu’à les poser sur la table.', null);
      return false;
    }
    flip(p);
    hand.at(p);
    zero(
      plus
        ? 'Indice : avec un + devant la parenthèse, cette dalle garde son signe.'
        : 'Indice : avec un − devant la parenthèse, cette dalle change de signe.',
      null,
      'ok',
    );
    return true;
  });
  hint([lot[0].hx + 16, lot[0].hy + 30]);
  line(m(`${exprOf(base)} ${op} (${exprOf(sub)}) = ?`));
}

/** STAMP and FLIP — k(lot) with k negative or positive: copy the lot |k| times, then give every slab its sign. */
export function multiply(k, lot, intro) {
  zero(intro, '?');
  const kText = `${k < 0 ? '−' : ''}${Math.abs(k) === 1 ? '' : Math.abs(k)}`;
  const title = `${kText}(${exprOf(lot)})`;
  exprLabel('le lot :', lot, 150, 72, { size: 26, open: '(', close: ')' });
  el('rect', { x: 40, y: 92, width: 220, height: 130, rx: 14, fill: 'var(--bed)', 'fill-opacity': 0.5 });
  // a row of the order is as big as the zone allows (four rows of 78 fit its height; the lot's width sets the scale)
  const BASE = { sq: [62, 62], strip: [170, 62], unit: [62, 62] };
  const rowW = (f) => lot.reduce((t, o) => t + BASE[o.k][0] * f + 10 * f, -10 * f);
  const fit = Math.min(1, 540 / rowW(1));
  const mini = Object.fromEntries(Object.entries(BASE).map(([k, [w, h]]) => [k, [w * fit, h * fit]]));
  const rowAt = (r) => {
    let cx = 360;
    return lot.map((o) => {
      const [w, h] = mini[o.k];
      const at = [cx, 106 + r * 78 + (62 - h) / 2, w, h];
      cx += w + 10 * fit;
      return at;
    });
  };
  {
    // the lot itself, shown whole in its box
    const f = Math.min(0.72, 196 / rowW(1));
    let cx = 40 + (220 - rowW(f)) / 2;
    lot.forEach((o) => {
      const [w, h] = BASE[o.k].map((v) => v * f);
      tagPiece(Object.assign(piece(cx, 92 + (130 - h) / 2, w, h, fillOf(o.k, o.neg), ''), { k: o.k, neg: o.neg }));
      cx += w + 10 * f;
    });
  }
  exprLabel('la commande :', lot, 620, 72, { open: `${kText}(`, close: ')' });
  el('rect', { x: 300, y: 92, width: 620, height: 320, rx: 14, fill: 'var(--bed)' });
  const rowsG = el('g');
  let rows = [];
  const all = () => rows.flat();
  const refresh = () => {
    line(m(`${title} = ${rows.length ? exprOf(all()) : '?'}`));
    chest(rows.length);
  };
  const addRow = () => {
    if (G.busy || rows.length >= 4) return;
    const r = rows.length,
      ps = rowAt(r).map((at, i) => {
        const p = slab(lot[i], at, 'pc');
        rowsG.appendChild(p);
        dropIn(p);
        p.addEventListener('click', () => {
          if (G.busy) return;
          flip(p);
          good();
          refresh();
        });
        return p;
      });
    const h = el('g', { class: 'btn', transform: `translate(${330},${137 + r * 78})` }, rowsG);
    el('circle', { r: 20, fill: 'var(--panel)', stroke: 'var(--hot)', 'stroke-width': 3 }, h);
    text('↻', 0, 8, 24, '', h);
    h.addEventListener('click', () => {
      if (G.busy) return;
      ps.forEach(flip);
      good();
      refresh();
    });
    ps.handle = h;
    rows.push(ps);
    good();
    SFX.snap();
    refresh();
  };
  const delRow = () => {
    if (G.busy || !rows.length) return;
    const ps = rows.pop();
    ps.forEach((p) => p.remove());
    ps.handle.remove();
    SFX.tick();
    refresh();
  };
  const check = () => {
    const want = reduce(lot).map((v) => v * k),
      got = reduce(all());
    const exact =
      all().every((p) => p.neg === (lot[all().indexOf(p) % lot.length].neg !== k < 0)) && rows.length === Math.abs(k);
    if (same(got, want) && exact) {
      good();
      line(m(`${title} = ${poly(...want)}`));
      return done(`${m(`${title} = ${poly(...want)}`)} : le facteur multiplie CHAQUE terme, signe compris.`);
    }
    if (rows.length !== Math.abs(k))
      return bad(`Il faut ${Math.abs(k)} lot${Math.abs(k) > 1 ? 's' : ''} : compte les rangées.`);
    const x = witness(want, got);
    bad(
      `Contrôle avec ${m(`x = ${x}`)} : ${m(title)} vaut ${m(shown(valueAt(want, x)))}, ta commande vaut ${m(shown(valueAt(got, x)))}. Regarde le signe de chaque dalle.`,
    );
  };
  button('+ un lot', 40, 250, 220, addRow, 'var(--unit)');
  button('− un lot', 40, 312, 220, delRow, 'var(--panel2)').querySelector('text').style.fill = 'var(--ink)';
  button('✓ Valider', 40, 392, 220, check);
  text('↻ retourne toute une rangée · clic sur une dalle : elle seule', 610, 442, 18, 'soft');
  legend(500);
  setSolver(async () => {
    while (rows.length > Math.abs(k)) delRow();
    while (rows.length < Math.abs(k)) {
      addRow();
      await wait(250);
    }
    for (const ps of rows)
      for (const p of ps) {
        const wantNeg = lot[ps.indexOf(p)].neg !== k < 0;
        if (p.neg !== wantNeg) {
          flip(p);
          await wait(120);
        }
      }
    refresh();
    await wait(400);
    check();
  });
  hint([150, 276]);
  refresh();
}

// ————————————————————————— cancel, the corner, the names, the cheat —————————————————————————

/** DRAG ONTO — reduce (x + a)(x + b): a strip to lay and a strip to remove cancel; like strips add up. */
export function canceller(a, b, intro) {
  const [ox, oy] = [90, 96];
  zero(intro, '?');
  text(m(`(${side(a)})(${side(b)})`), ox + 160, oy - 34, 24, 'soft');
  piece(ox, oy, X, X, FILL.sq, '');
  const strips = [];
  for (let i = 0; i < Math.abs(a); i++)
    strips.push(Object.assign(piece(ox + X + 16 + i * U, oy, U, X, fillOf('strip', a < 0)), { neg: a < 0 }));
  for (let j = 0; j < Math.abs(b); j++)
    strips.push(Object.assign(piece(ox, oy + X + 16 + j * U, X, U, fillOf('strip', b < 0)), { neg: b < 0 }));
  const units = [];
  for (let j = 0; j < Math.abs(b); j++)
    for (let i = 0; i < Math.abs(a); i++)
      units.push(piece(ox + X + 16 + i * U, oy + X + 16 + j * U, U, U, fillOf('unit', a * b < 0), ''));
  const live = (neg) => strips.filter((s) => !s.gone && s.neg === neg);
  const refresh = () => {
    line(
      m(
        sum([
          [1, 'x²'],
          [live(false).length, 'x'],
          [-live(true).length, 'x'],
          [a * b, ''],
        ]),
      ),
    );
    chest(Math.min(live(false).length, live(true).length));
  };
  const cancel = (p, other) => {
    good();
    SFX.pop();
    burst(other.hx + other.pw / 2, other.hy + other.ph / 2);
    floatText(m('x − x = 0'), other.hx + other.pw / 2, other.hy - 4);
    popOut(p);
    popOut(other);
    zero('Une bande à poser, une bande à retirer : zéro.', null);
    refresh();
  };
  strips.forEach((p) => {
    p.hx = p.px;
    p.hy = p.py;
    drag(p, {
      move: (q, dx, dy) => moveTo(p, p.hx + dx, p.hy + dy),
      end: (q, moved) => {
        const other = strips.find(
          (s) => s !== p && !s.gone && inside(q, { px: s.hx, py: s.hy, pw: s.pw, ph: s.ph }, 8),
        );
        if (moved && other && other.neg !== p.neg) return cancel(p, other);
        moveTo(p, p.hx, p.hy);
        if (moved && other) bad('Deux bandes de même signe ne s’annulent pas : elles s’ajoutent.');
        else if (moved && units.some((u) => inside(q, u, 4)))
          bad(`Une bande ${m('x')} et une dalle ${m('1')} ne sont pas de la même sorte.`);
      },
    });
  });
  const check = () => {
    if (live(false).length && live(true).length)
      return bad('Il reste une bande à poser et une bande à retirer : elles s’annulent.');
    good();
    line(m(`(${side(a)})(${side(b)}) = ${poly(1, a + b, a * b)}`));
    done(
      a < 0 && b < 0
        ? 'Rien à annuler : les bandes à retirer s’ajoutent, et moins par moins donne des dalles à poser.'
        : `Réduite : ${m(poly(1, a + b, a * b))}.`,
    );
  };
  button('✓ Commande réduite', 640, 400, 270, check);
  text('Glisse une bande sur une bande', 775, 140, 18, 'soft');
  text('de signe contraire.', 775, 166, 18, 'soft');
  text('Quand tout est réduit, valide.', 775, 204, 18, 'soft');
  setSolver(async () => {
    while (live(false).length && live(true).length) {
      cancel(live(false)[0], live(true)[0]);
      await wait(420);
    }
    check();
  });
  const from = live(false)[0],
    to = live(true)[0];
  if (from && to) hint([from.hx + from.pw / 2, from.hy + from.ph / 2], [to.hx + to.pw / 2, to.hy + to.ph / 2]);
  refresh();
}

/** CUT – TURN – MOVE — the square terrace with its square pond becomes one rectangle. */
export function corner(intro) {
  const [a, b, ox, oy] = [230, 90, 110, 130];
  zero(intro, '?');
  el('rect', { x: ox + a - b, y: oy + a - b, width: b, height: b, rx: 8, fill: 'var(--water)', 'fill-opacity': 0.75 });
  text(`bassin ${m('b²')}`, ox + a - b / 2, oy + a - b / 2 + 6, 17);
  piece(ox, oy, a, a - b, FILL.strip, '');
  const part = piece(ox, oy + a - b, a - b, b, FILL.strip, '');
  const seam = el('rect', { x: ox + 3, y: oy + a - b - 4, width: a - b - 6, height: 8, fill: FILL.strip });
  const labels = el('g');
  text(m('a'), ox + a / 2, oy - 16, 24, '', labels);
  text(m('a'), ox - 24, oy + a / 2 + 60, 24, '', labels);
  text(m('b'), ox + a + 18, oy + a - b / 2 + 6, 22, '', labels);
  let cut = false,
    rot = false,
    tries = 0;
  const sc = el('g', { class: 'btn', transform: `translate(${ox - 54},${oy + a - b})` });
  el('circle', { r: 16, fill: 'var(--panel2)', stroke: 'var(--hot)', 'stroke-width': 3 }, sc);
  text('✂', 0, 6, 17, '', sc);
  const doCut = () => {
    if (cut || G.busy) return;
    cut = true;
    seam.remove();
    sc.remove();
    part.classList.add('pc');
    moveTo(part, ox, oy + a - b + 14);
    good();
    SFX.cut();
    line(m('a² − b² = a(a − b) + b(a − b)'));
    zero(
      `Deux rectangles : ${m('a')} sur ${m('a − b')}, et ${m('a − b')} sur ${m('b')}. Clique le petit pour le tourner, puis glisse-le.`,
      1,
    );
    hint([ox + 70, oy + a - b + 60], [ox + a + 45, oy + 70]);
  };
  sc.addEventListener('click', doCut);
  const turn = () => {
    const cx = part.px + part.pw / 2,
      cy = part.py + part.ph / 2;
    rot = !rot;
    const [w, h] = rot ? [b, a - b] : [a - b, b];
    part.pw = w;
    part.ph = h;
    part.r.setAttribute('width', w - 4);
    part.r.setAttribute('height', h - 4);
    moveTo(part, cx - w / 2, cy - h / 2);
    good();
    SFX.flip();
  };
  const settle = () => {
    const near = Math.abs(part.px - (ox + a)) < 46 && Math.abs(part.py - oy) < 46;
    if (near && rot) {
      moveTo(part, ox + a, oy);
      good();
      SFX.snap();
      burst(ox + a + b / 2, oy + (a - b) / 2, 'var(--strip)', 16);
      labels.innerHTML = '';
      text(m('a + b'), ox + (a + b) / 2, oy - 16, 24, '', labels);
      text(m('a − b'), ox - 44, oy + (a - b) / 2 + 6, 22, '', labels);
      line(m('a² − b² = (a + b)(a − b)'));
      return done(`Un rectangle de ${m('a + b')} sur ${m('a − b')} : une différence de deux carrés est un produit.`);
    }
    tries++;
    if (near) bad('Dans ce sens il dépasse : clique-le pour le tourner.');
    else
      zero(
        tries > 2
          ? 'Indice : à droite du grand rectangle, à la même hauteur.'
          : 'Pas encore un rectangle. Où peut-il prolonger le grand morceau ?',
        1,
      );
  };
  let home = null;
  drag(part, {
    start: () => {
      home = [part.px, part.py];
    },
    move: (q, dx, dy) => cut && moveTo(part, home[0] + dx, home[1] + dy),
    end: (q, moved) => {
      if (!cut) return bad('Le morceau tient encore à la terrasse : coupe d’abord.');
      if (!moved) return turn();
      settle();
    },
  });
  setSolver(async () => {
    doCut();
    await wait(450);
    if (!rot) turn();
    await wait(450);
    moveTo(part, ox + a + 6, oy + 6);
    settle();
  });
  hint([ox - 54, oy + a - b]);
  line(m('a² − b² = ?'));
}

/** DRAG A LABEL — name the two sides a and b of a difference of two squares, then read the product. */
export function namer(s) {
  const [ox, oy, a, b] = [110, 150, 220, 84];
  zero(s.intro, 2);
  el('rect', { x: ox, y: oy, width: a, height: a, rx: 8, fill: FILL.strip });
  el('rect', { x: ox + a - b, y: oy + a - b, width: b, height: b, rx: 8, fill: 'var(--water)' });
  text(`aire du carré : ${m(s.t1)}`, ox + a / 2 - 20, oy + 70, 20).style.fill = '#fff';
  text(`aire : ${m(s.t2)}`, ox + a - b / 2, oy + a - b / 2 + 6, 16);
  const slot = (x, y, lab, accept) => {
    el('rect', {
      x: x - 60,
      y: y - 24,
      width: 120,
      height: 44,
      rx: 14,
      fill: 'none',
      stroke: 'var(--hot)',
      'stroke-width': 3,
      'stroke-dasharray': '8 6',
    });
    const t = text(`côté ${m(`${lab} = ?`)}`, x, y + 6, 20, 'soft');
    return { x, y, lab, accept, t, full: false };
  };
  const slots = [slot(ox + a / 2, oy - 34, 'a', s.A), slot(ox + a + 90, oy + a - b / 2, 'b', s.B)];
  text('Glisse le bon côté sur chaque étiquette', 740, 150, 19, 'soft');
  const fill = (t, c, v) => {
    t.full = true;
    setText(t.t, `côté ${m(`${t.lab} = ${v}`)}`);
    t.t.setAttribute('class', '');
    c.remove();
    good();
    SFX.snap();
    burst(t.x, t.y);
    const left = slots.filter((k) => !k.full).length;
    chest(left);
    if (!left) {
      line(m(`${s.expr} = ${s.result}`));
      done(`${m(`a = ${s.A}`)} et ${m(`b = ${s.B}`)} : ${m(`${s.expr} = ${s.result}`)}.`);
    }
  };
  const chips = s.chips.map((v, i) => {
    const hx = 620 + (i % 3) * 100,
      hy = 190 + Math.floor(i / 3) * 70;
    const c = piece(hx, hy, 86, 50, 'var(--panel2)');
    c.r.setAttribute('stroke', 'var(--sq)');
    c.r.setAttribute('stroke-width', 3);
    text(m(v), 43, 33, 22, '', c);
    c.v = v;
    drag(c, {
      move: (q, dx, dy) => moveTo(c, hx + dx, hy + dy),
      end: (q, moved) => {
        const t = slots.find((k) => !k.full && Math.hypot(q.x - k.x, q.y - k.y) < 80);
        if (!moved || !t) return moveTo(c, hx, hy);
        if (v !== t.accept) {
          moveTo(c, hx, hy);
          return bad(
            v === s.t2 || v === s.t1
              ? 'C’est une aire, pas un côté : quel côté, multiplié par lui-même, donne cette aire ?'
              : `${m(v)} fois ${m(v)} ne donne pas l’aire écrite.`,
          );
        }
        fill(t, c, v);
      },
    });
    return c;
  });
  setSolver(async () => {
    for (const t of slots) {
      if (t.full) continue;
      fill(
        t,
        chips.find((c) => c.v === t.accept && c.isConnected),
        t.accept,
      );
      await wait(450);
    }
  });
  hint([663, 215], [ox + a / 2, oy - 34]);
  line(both(`${s.expr} = (a + b)(a − b)`, 'a = ?', 'b = ?'));
}

/** CLICK A VALUE — unmask a false equality with one counter-example (a value that agrees proves nothing). */
export function cheater(s) {
  zero(s.intro, '?');
  text(s.who || 'Un camarade affirme :', 480, 110, 22, 'soft');
  text(m(`${s.fl} = ${s.gl}`), 480, 160, 36);
  text(`Choisis une valeur de ${m('x')}`, 480, 230, 20, 'soft');
  const out = el('g'),
    xs = s.xs || [0, 1, 2, 3, 4];
  const pick = (x) => {
    if (G.busy) return;
    const [f, h] = [s.f(x), s.g(x)];
    out.innerHTML = '';
    text(m(`${s.fl} = ${String(f).replace('-', '−')}`), 320, 420, 30, '', out);
    text(m(`${s.gl} = ${String(h).replace('-', '−')}`), 660, 420, 30, '', out).style.fill = f === h ? '' : 'var(--red)';
    text(f === h ? 'égaux pour cette valeur' : 'différents !', 480, 472, 22, 'soft', out);
    good();
    if (f === h) {
      SFX.flip();
      zero(
        `Pour ${m(`x = ${x}`)}, les deux donnent ${m(String(f))}. Une valeur qui marche ne prouve rien : cherche encore.`,
        '?',
      );
    } else {
      burst(660, 410, 'var(--red)', 16);
      done(
        `Pour ${m(`x = ${x}`)} : ${m(String(f))} d’un côté, ${m(String(h))} de l’autre. Un seul contre-exemple suffit.`,
      );
    }
  };
  xs.forEach((x, i) => {
    const g = el('g', { class: 'btn', transform: `translate(${480 - (xs.length - 1) * 45 + i * 90},280)` });
    el('circle', { r: 30, fill: 'var(--panel2)', stroke: 'var(--sq)', 'stroke-width': 3 }, g);
    text(m(String(x)), 0, 9, 26, '', g);
    g.addEventListener('click', () => pick(x));
  });
  setSolver(async () => {
    const agree = xs.find((x) => s.f(x) === s.g(x));
    if (agree !== undefined) {
      pick(agree);
      await wait(700);
    }
    pick(xs.find((x) => s.f(x) !== s.g(x)));
  });
  hint([480 - (xs.length - 1) * 45, 280]);
  line(m(`${s.fl} = ${s.gl} ?`));
}
