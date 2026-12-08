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
  sgn,
  sum,
  poly,
  side,
  clamp,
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
  $,
} from './core.js';

const KINDS = ['sq', 'strip', 'unit'];
const LET = { sq: 'x²', strip: 'x', unit: '' };
/** A slab of a list: S('strip') is + x, S('unit', true) is − 1. `many(3, 'unit')` gives three of them. */
export const S = (k, neg = false) => ({ k, neg });
export const many = (n, k, neg = false) => Array.from({ length: n }, () => S(k, neg));
/** A list of slabs written as it lies (not reduced): by kind, the slabs to lay then the slabs to remove. */
export const exprOf = (list) =>
  sum(
    KINDS.flatMap((k) =>
      [false, true].map((neg) => [(neg ? -1 : 1) * list.filter((o) => o.k === k && o.neg === neg).length, LET[k]]),
    ).filter(([c]) => c),
  );
export const reduce = (list) =>
  KINDS.map((k) => list.filter((o) => o.k === k).reduce((t, o) => t + (o.neg ? -1 : 1), 0));
const valueAt = (c, x) => c[0] * x * x + c[1] * x + c[2];
const same = (a, b) => a.every((v, i) => v === b[i]);
/** A value of x for which two different expressions do NOT give the same number (the check must show the gap). */
const witness = (c, d) => [2, 1, 3, 5, 10, 0].find((x) => valueAt(c, x) !== valueAt(d, x)) ?? 2;
const shown = (n) => String(n).replace('-', '−');

// small slabs for the table games (a strip is still x long: the same length as the side of the square)
const MINI = { sq: [104, 104], strip: [32, 104], unit: [32, 32] };
function layout(list, x0, y0, maxW = 380) {
  const out = [];
  let cx = x0,
    cy = y0,
    urow = 0;
  list.forEach((o) => {
    const [w, h] = MINI[o.k];
    if (o.k === 'unit') {
      if (urow === 3) {
        urow = 0;
        cx += w + 6;
      }
      out.push([cx, cy + urow * (h + 4), w, h]);
      urow++;
      return;
    }
    if (urow) {
      cx += MINI.unit[0] + 10;
      urow = 0;
    }
    if (cx + w > x0 + maxW) {
      cx = x0;
      cy += 116;
    }
    out.push([cx, cy, w, h]);
    cx += w + 8;
  });
  return out;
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
function legend(y = 500) {
  el('rect', { x: 60, y: y - 19, width: 26, height: 26, rx: 6, fill: FILL.strip });
  text('plein = à poser (+)', 180, y, 16, 'soft');
  el('rect', { x: 300, y: y - 19, width: 26, height: 26, rx: 6, fill: NEG });
  text('hachuré = à retirer (−)', 440, y, 16, 'soft');
  text('une dalle + et la même dalle − s’annulent', 740, y, 16, 'soft');
}
function flip(p) {
  p.neg = !p.neg;
  flipAnim(p, () => {
    p.r.setAttribute('fill', fillOf(p.k, p.neg));
    p.t.textContent = nameOf(p);
  });
  SFX.flip();
}

/**
 * Lays an order and a lot together on the table, pairs every slab with its opposite, and shows what is left.
 * Used by the rule forges: the student's rule makes the lot, the table says whether everything cancels.
 */
export function cancelTest(orderList, lotList, title) {
  document.getElementById('ctest')?.remove();
  const g = el('g', { id: 'ctest' });
  el('rect', { x: 30, y: 90, width: 480, height: 330, rx: 16, fill: 'var(--bed)' }, g);
  text(title, 270, 74, 18, 'soft', g);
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
  text(left.length ? `il reste : ${exprOf(left)}` : 'il ne reste rien', 270, 400, 20, '', g).style.fill = left.length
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
    line(`(x + ${a})(x + ${b}) = ${n.some(Boolean) ? poly(...n) : '?'}${left && n.some(Boolean) ? ' + …' : ''}`);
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
  text('le dépôt', 780, 64, 18, 'soft');
  el('rect', { x: 630, y: 76, width: 300, height: 290, rx: 14, fill: 'var(--bed)' });
  [
    ['sq', 646, 96, X, X],
    ['strip', 812, 96, U, X],
    ['unit', 868, 96, U, U],
  ].forEach(([k, x, y, w, h]) => {
    const src = piece(x, y, w, h, FILL[k]);
    text({ sq: 'x sur x', strip: 'x sur 1', unit: '1 sur 1' }[k], x + w / 2, y + h + 24, 15, 'soft');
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
  document.getElementById('ttest')?.remove();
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
        el(
          'rect',
          { class: 'cell', x: s.x + 2, y: s.y + 2, width: s.w - 4, height: s.h - 4, rx: 7, fill: FILL[k] },
          g,
        ).animate(
          [
            { opacity: 0, transform: 'translateY(-20px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          { duration: 260, delay: i++ * 40, fill: 'backwards' },
        );
      else {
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
        ).animate([{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }], { duration: 1000, iterations: Infinity });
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
  const names = ['dalles x²', 'bandes x', 'dalles 1'];
  const L =
    html(`<div class="panel right" style="width:330px;top:auto;bottom:16px"><h3>Ta commande</h3><p>Combien de dalles de chaque sorte, quelle que soit x ?</p>
    ${names.map((t, i) => `<div style="display:flex;align-items:center;gap:8px;font-weight:800"><span style="flex:1">${t}</span><button class="chip" data-m="${i}">−</button><span id="on${i}" style="min-width:2rem;text-align:center;font-size:1.25rem">${n[i]}</span><button class="chip" data-p="${i}">+</button></div>`).join('')}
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
      line(`(x + ${a})(x + ${b}) = ${poly(...r.need)}`);
      return done('Pile ce qu’il faut : ni trou, ni reste.');
    }
    line(`(x + ${a})(x + ${b}) = ?     ta commande : ${poly(...n)}`);
    bad(holesMsg(r));
    chest(r.empty + r.over);
  };
  $('olay').onclick = lay;
  setSolver(async () => {
    [1, a + b, a * b].forEach((v, i) => set(i, v));
    await wait(250);
    lay();
  });
  line(`(x + ${a})(x + ${b}) = ?`);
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
    text(`x = ${(x / U).toFixed(1).replace('.', ',')} m`, 780, 150, 30, '', g);
    text(`commande : ${poly(1, a + b, a * b)}`, 780, 200, 20, 'soft', g);
    text(
      lo > 100 ? '← tire x jusqu’à le rendre petit' : hi < 220 ? 'tire x jusqu’à le rendre grand →' : '',
      780,
      250,
      17,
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
      done('x a changé du simple au double, la commande n’a pas bougé : elle est vraie pour TOUT x.');
  };
  drag(h, { move: (q) => setX(q.x - ox), end: check });
  setSolver(async () => {
    for (const v of [120, 84, 160, 236]) {
      setX(v);
      await wait(180);
    }
    check();
  });
  line(`(x + ${a})(x + ${b}) = ${poly(1, a + b, a * b)}`);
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
  runs(cols, bx, (t, m) => text(t, ox + m, oy - 76, 22));
  runs(rows, by, (t, m) => text(t, ox - 104, oy + m + 8, 22));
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
        el(
          'rect',
          { class: 'cell', x: ox + x0 + 3, y: oy + y0 + 3, width: w - 6, height: h - 6, rx: 8, fill: `var(--${k})` },
          layer,
        ).animate([{ transform: 'scale(.92)' }, { transform: 'scale(1)' }], { duration: 180 });
        if (w > 40 && h > 26)
          text(label(A, B), ox + x0 + w / 2, oy + y0 + h / 2 + 7, w > 100 ? 20 : 15, '', layer).style.fill = '#fff';
        names.push(label(A, B));
      }
    V.forEach((i) =>
      el('line', { class: 'cutline', x1: ox + bx[i], y1: oy - 6, x2: ox + bx[i], y2: oy + D + 6 }, layer),
    );
    H.forEach((i) =>
      el('line', { class: 'cutline', x1: ox - 6, y1: oy + by[i], x2: ox + W + 6, y2: oy + by[i] }, layer),
    );
    const cuts = V.size + H.size;
    line(`${whole} = ${cuts ? names.join(' + ') : '?'}`);
    chest(cuts ? blocks : '?');
    if (!blocks && cuts) {
      const extra = Math.max(0, cuts - par);
      if (extra) penalty(extra);
      line(`${whole} = ${poly(...tot)}`);
      done(
        extra
          ? `Réussi en ${cuts} coupes ; ${par} suffisaient. Réduit : ${poly(...tot)}.`
          : `${par} coupes, pas une de plus : chaque terme multiplie chaque terme. Réduit : ${poly(...tot)}.`,
      );
    } else if (cuts === 1)
      zero(`Deux bandes : ${names.join(' et ')}. C’est la distributivité simple. Coupe encore.`, null);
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
  text(`objectif : ${par} coupes`, 780, 130, 20, 'soft');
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
export function flipper(orderList, lotNeg, intro) {
  zero(intro, orderList.length);
  el('rect', { x: 40, y: 84, width: 420, height: 300, rx: 16, fill: 'var(--bed)' });
  el('rect', { x: 500, y: 84, width: 420, height: 300, rx: 16, fill: 'var(--bed)', 'fill-opacity': 0.5 });
  const table = layout(orderList, 70, 120).map((at, i) => slab(orderList[i], at, ''));
  const lot = layout(orderList, 530, 120).map((at, i) => slab({ k: orderList[i].k, neg: lotNeg[i] }, at));
  text(`① la commande sur la table : ${exprOf(orderList)}`, 250, 68, 18, 'soft');
  text('② ton lot de retour', 710, 68, 18, 'soft');
  text('But : vider la table', 250, 362, 17, 'soft');
  text('clic = retourner la dalle · puis glisse-la sur la table', 710, 362, 16, 'soft');
  legend(440);
  let touched = false;
  const refresh = () => {
    line(`−(${exprOf(orderList)}) = ${touched ? exprOf(lot) : '?'}`);
    const left = table.filter((p) => !p.gone).length;
    chest(left);
    if (!left) done('Table vide : l’opposé d’une somme, c’est l’opposé de CHAQUE terme.');
  };
  const doFlip = (p) => {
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
      floatText(`${nameOf(twin)} et ${nameOf(p)} : 0`, 250, 340);
      popOut(twin);
      popOut(p);
      zero('Une dalle et son opposée : il ne reste rien à cet endroit.', null);
      return refresh();
    }
    // no opposite on the table: it lands on a slab of its own sign, the board shows the pair counts double, and it comes back
    const twinSame = table.find((t) => !t.gone && t.k === p.k);
    if (twinSame) {
      moveTo(p, twinSame.px + 10, twinSame.py + 10);
      floatText(`${nameOf(twinSame)} et ${nameOf(p)} : ça fait 2, pas 0`, 250, 340, 'var(--hot)');
    }
    bad(`Sur la table, aucune dalle n’est l’opposée de « ${nameOf(p)} » : retourne-la d’abord (clic).`);
    setTimeout(() => !p.used && moveTo(p, p.hx, p.hy), twinSame ? 1100 : 0);
  };
  lot.forEach((p) =>
    drag(p, {
      move: (q, dx, dy) => !p.used && moveTo(p, p.hx + dx, p.hy + dy),
      end: (q, moved) => {
        if (p.used) return;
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
  hint([lot[0].hx + 16, lot[0].hy + 40]);
  line(`−(${exprOf(orderList)}) = ?`);
}

/** FLIP then DRAG — A − (B): the slabs of B are returned; each must reach the table as its opposite. */
export function subtract(base, sub, intro) {
  zero(intro, sub.length);
  el('rect', { x: 40, y: 84, width: 460, height: 330, rx: 16, fill: 'var(--bed)' });
  el('rect', { x: 540, y: 84, width: 380, height: 330, rx: 16, fill: 'var(--bed)', 'fill-opacity': 0.5 });
  text(`① sur la table : ${exprOf(base)}`, 270, 68, 18, 'soft');
  text(`② le client rend : (${exprOf(sub)})`, 730, 68, 18, 'soft');
  text('−', 562, 200, 54);
  text('(', 596, 204, 80, 'soft');
  text(')', 900, 204, 80, 'soft');
  text('clic = retourner · puis glisse sur la table', 730, 392, 16, 'soft');
  legend(450);
  const table = layout(base, 60, 110, 420).map((at, i) => slab(base[i], at, ''));
  const lot = layout(sub, 620, 120, 260).map((at, i) => Object.assign(slab(sub[i], at), { was: sub[i].neg }));
  const joined = [];
  const want = reduce(base).map((v, i) => v - reduce(sub)[i]);
  const now = () => [...table.filter((p) => !p.gone), ...joined.filter((p) => !p.gone)];
  const refresh = () => {
    const used = lot.filter((p) => p.used);
    line(
      `${exprOf(base)} − (${exprOf(sub)}) = ${exprOf(base)}${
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
    );
    chest(lot.filter((p) => !p.used).length);
    if (lot.some((p) => !p.used)) return;
    const got = reduce(now());
    if (same(got, want)) {
      line(`${exprOf(base)} − (${exprOf(sub)}) = ${poly(...want)}`);
      return done(
        `Réduit : ${poly(...want)}. Soustraire une parenthèse, c’est ajouter l’opposé de chacun de ses termes.`,
      );
    }
    const x = witness(want, got);
    bad(
      `Contrôle avec x = ${x} : le calcul vaut ${shown(valueAt(want, x))}, ta table vaut ${shown(valueAt(got, x))}. Un terme n’a pas changé de signe : recommence la manche.`,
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
        if (!moved) return doFlip(p);
        if (q.x > 520) return moveTo(p, p.hx, p.hy);
        drop(p);
      },
    }),
  );
  setSolver(async () => {
    for (const p of lot) {
      if (p.used) continue;
      if (p.neg === p.was) {
        doFlip(p);
        await wait(380);
      }
      drop(p);
      await wait(280);
    }
  });
  hint([lot[0].hx + 16, lot[0].hy + 30]);
  line(`${exprOf(base)} − (${exprOf(sub)}) = ?`);
}

/** STAMP and FLIP — k(lot) with k negative or positive: copy the lot |k| times, then give every slab its sign. */
export function multiply(k, lot, intro) {
  zero(intro, '?');
  const kText = `${k < 0 ? '−' : ''}${Math.abs(k) === 1 ? '' : Math.abs(k)}`;
  const title = `${kText}(${exprOf(lot)})`;
  text(`le lot : (${exprOf(lot)})`, 150, 76, 18, 'soft');
  el('rect', { x: 40, y: 92, width: 220, height: 130, rx: 14, fill: 'var(--bed)', 'fill-opacity': 0.5 });
  const mini = { sq: [60, 60], strip: [104, 30], unit: [30, 30] };
  const rowAt = (r) => {
    let cx = 350;
    return lot.map((o) => {
      const [w, h] = mini[o.k];
      const at = [cx, 104 + r * 74, w, h];
      cx += w + 8;
      return at;
    });
  };
  {
    let cx = 52,
      cy = 104;
    lot.forEach((o) => {
      const [w, h] = mini[o.k];
      if (cx + w > 250) {
        cx = 52;
        cy += h + 8;
      }
      tagPiece(Object.assign(piece(cx, cy, w, h, fillOf(o.k, o.neg), ''), { k: o.k, neg: o.neg }));
      cx += w + 6;
    });
  }
  text(`la commande : ${title}`, 620, 76, 18, 'soft');
  el('rect', { x: 300, y: 92, width: 620, height: 320, rx: 14, fill: 'var(--bed)' });
  const rowsG = el('g');
  let rows = [];
  const all = () => rows.flat();
  const refresh = () => {
    line(`${title} = ${rows.length ? exprOf(all()) : '?'}`);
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
    const h = el('g', { class: 'btn', transform: `translate(${318},${119 + r * 74})` }, rowsG);
    el('circle', { r: 13, fill: 'var(--panel2)', stroke: 'var(--hot)', 'stroke-width': 3 }, h);
    text('↻', 0, 6, 16, '', h);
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
      line(`${title} = ${poly(...want)}`);
      return done(`${title} = ${poly(...want)} : le facteur multiplie CHAQUE terme, signe compris.`);
    }
    if (rows.length !== Math.abs(k))
      return bad(`Il faut ${Math.abs(k)} lot${Math.abs(k) > 1 ? 's' : ''} : compte les rangées.`);
    const x = witness(want, got);
    bad(
      `Contrôle avec x = ${x} : ${title} vaut ${shown(valueAt(want, x))}, ta commande vaut ${shown(valueAt(got, x))}. Regarde le signe de chaque dalle.`,
    );
  };
  button('+ un lot', 40, 250, 220, addRow, 'var(--unit)');
  button('− un lot', 40, 312, 220, delRow, 'var(--panel2)').querySelector('text').style.fill = 'var(--ink)';
  button('✓ Valider', 40, 392, 220, check);
  text('↻ retourne toute une rangée · clic sur une dalle : elle seule', 610, 440, 15, 'soft');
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
  text(`(${side(a)})(${side(b)})`, ox + 160, oy - 34, 22, 'soft');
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
      sum([
        [1, 'x²'],
        [live(false).length, 'x'],
        [-live(true).length, 'x'],
        [a * b, ''],
      ]),
    );
    chest(Math.min(live(false).length, live(true).length));
  };
  const cancel = (p, other) => {
    good();
    SFX.pop();
    burst(other.hx + other.pw / 2, other.hy + other.ph / 2);
    floatText('x − x = 0', other.hx + other.pw / 2, other.hy - 4);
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
          bad('Une bande x et une dalle 1 ne sont pas de la même sorte.');
      },
    });
  });
  const check = () => {
    if (live(false).length && live(true).length)
      return bad('Il reste une bande à poser et une bande à retirer : elles s’annulent.');
    good();
    line(`(${side(a)})(${side(b)}) = ${poly(1, a + b, a * b)}`);
    done(
      a < 0 && b < 0
        ? 'Rien à annuler : les bandes à retirer s’ajoutent, et moins par moins donne des dalles à poser.'
        : `Réduite : ${poly(1, a + b, a * b)}.`,
    );
  };
  button('✓ Commande réduite', 640, 400, 270, check);
  text('Glisse une bande sur une bande', 775, 140, 16, 'soft');
  text('de signe contraire.', 775, 162, 16, 'soft');
  text('Quand tout est réduit, valide.', 775, 196, 16, 'soft');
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
  text('bassin b²', ox + a - b / 2, oy + a - b / 2 + 6, 15);
  piece(ox, oy, a, a - b, FILL.strip, '');
  const part = piece(ox, oy + a - b, a - b, b, FILL.strip, '');
  const seam = el('rect', { x: ox + 3, y: oy + a - b - 4, width: a - b - 6, height: 8, fill: FILL.strip });
  const labels = el('g');
  text('a', ox + a / 2, oy - 16, 22, '', labels);
  text('a', ox - 24, oy + a / 2 + 60, 22, '', labels);
  text('b', ox + a + 18, oy + a - b / 2 + 6, 20, '', labels);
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
    line('a² − b² = a(a − b) + b(a − b)');
    zero('Deux rectangles : a sur a − b, et a − b sur b. Clique le petit pour le tourner, puis glisse-le.', 1);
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
      text('a + b', ox + (a + b) / 2, oy - 16, 22, '', labels);
      text('a − b', ox - 44, oy + (a - b) / 2 + 6, 20, '', labels);
      line('a² − b² = (a + b)(a − b)');
      return done('Un rectangle de a + b sur a − b : une différence de deux carrés est un produit.');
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
  line('a² − b² = ?');
}

/** DRAG A LABEL — name the two sides a and b of a difference of two squares, then read the product. */
export function namer(s) {
  const [ox, oy, a, b] = [110, 150, 220, 84];
  zero(s.intro, 2);
  el('rect', { x: ox, y: oy, width: a, height: a, rx: 8, fill: FILL.strip });
  el('rect', { x: ox + a - b, y: oy + a - b, width: b, height: b, rx: 8, fill: 'var(--water)' });
  text(`aire du carré : ${s.t1}`, ox + a / 2 - 20, oy + 70, 19).style.fill = '#fff';
  text(`aire : ${s.t2}`, ox + a - b / 2, oy + a - b / 2 + 6, 15);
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
    const t = text(`${lab} = ?`, x, y + 6, 19, 'soft');
    return { x, y, lab, accept, t, full: false };
  };
  const slots = [slot(ox + a / 2, oy - 34, 'côté a', s.A), slot(ox + a + 90, oy + a - b / 2, 'côté b', s.B)];
  text('Glisse le bon côté sur chaque étiquette', 740, 150, 17, 'soft');
  const fill = (t, c, v) => {
    t.full = true;
    t.t.textContent = `${t.lab} = ${v}`;
    t.t.setAttribute('class', '');
    c.remove();
    good();
    SFX.snap();
    burst(t.x, t.y);
    const left = slots.filter((k) => !k.full).length;
    chest(left);
    if (!left) {
      line(`${s.expr} = ${s.result}`);
      done(`a = ${s.A} et b = ${s.B} : ${s.expr} = ${s.result}.`);
    }
  };
  const chips = s.chips.map((v, i) => {
    const hx = 620 + (i % 3) * 100,
      hy = 190 + Math.floor(i / 3) * 70;
    const c = piece(hx, hy, 86, 50, 'var(--panel2)');
    c.r.setAttribute('stroke', 'var(--sq)');
    c.r.setAttribute('stroke-width', 3);
    text(v, 43, 33, 21, '', c);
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
              : `${v} fois ${v} ne donne pas l’aire écrite.`,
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
  line(`${s.expr} = (a + b)(a − b)     a = ?   b = ?`);
}

/** CLICK A VALUE — unmask a false equality with one counter-example (a value that agrees proves nothing). */
export function cheater(s) {
  zero(s.intro, '?');
  text(s.who || 'Un camarade affirme :', 480, 110, 20, 'soft');
  text(`${s.fl} = ${s.gl}`, 480, 160, 34);
  text('Choisis une valeur de x', 480, 230, 18, 'soft');
  const out = el('g'),
    xs = s.xs || [0, 1, 2, 3, 4];
  const pick = (x) => {
    if (G.busy) return;
    const [f, h] = [s.f(x), s.g(x)];
    out.innerHTML = '';
    text(`${s.fl} = ${String(f).replace('-', '−')}`, 320, 420, 28, '', out);
    text(`${s.gl} = ${String(h).replace('-', '−')}`, 660, 420, 28, '', out).style.fill = f === h ? '' : 'var(--red)';
    text(f === h ? 'égaux pour cette valeur' : 'différents !', 480, 470, 20, 'soft', out);
    good();
    if (f === h) {
      SFX.flip();
      zero(
        `Pour x = ${x}, les deux donnent ${String(f).replace('-', '−')}. Une valeur qui marche ne prouve rien : cherche encore.`,
        '?',
      );
    } else {
      burst(660, 410, 'var(--red)', 16);
      done(
        `Pour x = ${x} : ${String(f).replace('-', '−')} d’un côté, ${String(h).replace('-', '−')} de l’autre. Un seul contre-exemple suffit.`,
      );
    }
  };
  xs.forEach((x, i) => {
    const g = el('g', { class: 'btn', transform: `translate(${480 - (xs.length - 1) * 45 + i * 90},280)` });
    el('circle', { r: 30, fill: 'var(--panel2)', stroke: 'var(--sq)', 'stroke-width': 3 }, g);
    text(String(x).replace('-', '−'), 0, 9, 26, '', g);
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
  line(`${s.fl} = ${s.gl} ?`);
}
