/**
 * « LA CHAMBRE FORTE » — THE LOCKS: the hand rounds of unit 4 « Résoudre des équations » (GAME_WORLD.md « The vault »).
 * Same contract as the slab yard's gestures (`slabYard/engine/gestures.js`): one call draws ONE round on the board
 * (960 × 560) and ends with `done()`; each registers its solver (the « Démo » button and the walks play it through the
 * same handlers as the hand). Six instruments, each a lock of the vault:
 *   sorter    cards dragged into bins                         (which operation? how many solutions? which equation?)
 *   gauge     the gold bar cut by hand: a fraction, then a fraction OF WHAT IS LEFT
 *   priority  a calculation done one operation at a time, in the order of the priorities
 *   balance   two pans, sealed crates x and weights: the same gesture on BOTH pans or the beam tips
 *   dials     two meters, one per factor, and their product written under them: it is zero when ONE meter is at 0
 *   mirror    a key on the number line and its square: two keys for one area, one for zero, none below zero
 * Every number shown is computed from the round's arguments (`math.js`); nothing here knows a lesson.
 */
import {
  el,
  text,
  html,
  tex,
  wait,
  later,
  line,
  zero,
  burst,
  good,
  bad,
  hint,
  drag,
  button,
  done,
  setSolver,
  SFX,
  m,
} from '../slabYard';
import { F, mul, sub, valueOf, fracT, fracS, OPS, why, step, exprT, lin, zeros, squareCount, fr } from './math';

/** The vault's metals (the same in the light and the dark look: they are objects, not ink). */
export const C = {
  brass: '#c9973a',
  brassD: '#8f6a22',
  cream: '#fbf3df',
  plate: '#efe4c8',
  steel: '#3f6fc4',
  steelD: '#274b8f',
  gold: '#f2b84b',
  goldD: '#b98318',
  red: '#e0524f',
  ok: '#2fbf71',
  ink: '#2b2110',
};
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const W = (t, fill = '#fff') => ((t.style.fill = fill), t);

/** The face of a lock: a cream plate with a brass rim and four rivets. */
export function plate(x, y, w, h, parent) {
  const g = el('g', {}, parent);
  el('rect', { x, y, width: w, height: h, rx: 22, fill: C.brassD, filter: 'url(#sy-shadow)' }, g);
  el('rect', { x: x + 6, y: y + 6, width: w - 12, height: h - 12, rx: 17, fill: C.cream }, g);
  [
    [x + 20, y + 20],
    [x + w - 20, y + 20],
    [x + 20, y + h - 20],
    [x + w - 20, y + h - 20],
  ].forEach(([cx, cy]) => el('circle', { cx, cy, r: 5, fill: C.brass }, g));
  return g;
}
/** A fraction drawn on the board (SVG): numerator, bar, denominator, centred on (x, y). An integer is written alone. */
function fracSvg([n, d], x, y, size = 20, parent, fill = C.ink) {
  const g = el('g', {}, parent);
  if (d === 1) {
    W(text(String(n).replace('-', '−'), x, y + size * 0.35, size, '', g), fill);
    return g;
  }
  const w = Math.max(String(Math.abs(n)).length, String(d).length) * size * 0.62 + 6;
  const sx = n < 0 ? size * 0.45 : 0;
  if (n < 0) W(text('−', x - w / 2 - 2, y + size * 0.35, size, '', g), fill);
  W(text(String(Math.abs(n)), x + sx, y - 5, size, '', g), fill);
  el(
    'path',
    {
      d: `M${x + sx - w / 2} ${y + 1}h${w}`,
      stroke: fill,
      'stroke-width': Math.max(2, size / 9),
      'stroke-linecap': 'round',
    },
    g,
  );
  W(text(String(d), x + sx, y + size + 1, size, '', g), fill);
  return g;
}
/** A small lamp of a lock: `set('ok' | 'no' | '')`. */
function lamp(x, y, parent) {
  const g = el('g', {}, parent);
  el('circle', { cx: x, cy: y, r: 15, fill: C.brassD }, g);
  const c = el('circle', { cx: x, cy: y, r: 10, fill: '#9aa3b5' }, g);
  return { set: (s) => c.setAttribute('fill', s === 'ok' ? C.ok : s === 'no' ? C.red : '#9aa3b5') };
}
/** A sentence above the lock, typeset (fractions and all): the question of the round. */
/** The written line under the hanging sign: a formula whose fractions are set small (the sign is one line high). */
const sign = (f) => line(m(String(f).split('\\dfrac').join('\\tfrac')));
const say = (s, cls = '') => {
  const layer = html(`<div class="vl-say ${cls}">${tex(s)}</div>`);
  return layer.firstElementChild;
};

// ───────────────────────────── sorter ─────────────────────────────
/**
 * Cards dragged into bins. bins: [{ id, label }] (2 to 4); cards: [{ t, bin, why }] (`t` a sentence, « \n » for a second
 * line; `why` what Zéro says when it is dropped in a wrong bin). Done when every card lies in its bin.
 */
export function sorter({ intro, bins, cards, bravo, lineText }) {
  zero(intro, '?');
  if (lineText) line(lineText);
  const n = bins.length;
  const BW = (880 - (n - 1) * 16) / n;
  const slot = bins.map((b, i) => {
    const x = 40 + i * (BW + 16);
    plate(x, 40, BW, 200);
    text(b.label, x + BW / 2, 78, 20);
    return { ...b, x, y: 40, w: BW, h: 200, held: 0 };
  });
  const PER = Math.min(4, Math.ceil(cards.length / 2));
  const CW = (880 - (PER - 1) * 14) / PER;
  let left = cards.length;
  const nodes = cards.map((c, i) => {
    const hx = 40 + (i % PER) * (CW + 14),
      hy = 290 + Math.floor(i / PER) * 84;
    const g = el('g', { class: 'pc', transform: `translate(${hx},${hy})`, 'data-vl-card': i });
    el('rect', { width: CW, height: 70, rx: 14, fill: C.steel, filter: 'url(#sy-shadow)' }, g);
    const rows = String(c.t).split('\n');
    rows.forEach((r, k) =>
      W(text(r, CW / 2, rows.length === 1 ? 43 : 30 + k * 26, rows.length === 1 ? 20 : 17, '', g)),
    );
    Object.assign(g, { hx, hy, card: c, placed: false });
    const drop = (b) => {
      if (g.placed) return;
      if (!b) return g.setAttribute('transform', `translate(${hx},${hy})`);
      if (b.id !== c.bin) {
        g.setAttribute('transform', `translate(${hx},${hy})`);
        return bad(c.why || 'Cette carte ne va pas dans cette case : relis-la.');
      }
      g.placed = true;
      g.classList.remove('pc');
      g.style.pointerEvents = 'none';
      const k = b.held++;
      const s = Math.min(0.62, (b.w - 20) / CW);
      g.setAttribute('transform', `translate(${b.x + (b.w - CW * s) / 2},${b.y + 62 + k * 46}) scale(${s})`);
      good();
      SFX.snap();
      if (--left === 0) done(bravo || 'Chaque carte est dans sa case.');
    };
    g.drop = drop;
    drag(g, {
      move: (p) => g.setAttribute('transform', `translate(${p.x - CW / 2},${p.y - 35})`),
      end: (p) => drop(slot.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h + 30) ?? null),
    });
    return g;
  });
  setSolver(async () => {
    for (const g of nodes) {
      if (g.placed) continue;
      g.drop(slot.find((b) => b.id === g.card.bin));
      await wait(260);
    }
  });
  hint([nodes[0].hx + CW / 2, nodes[0].hy + 35], [slot[0].x + BW / 2, 150]);
}

// ───────────────────────────── gauge ─────────────────────────────
/**
 * THE GOLD BAR, cut by hand. steps: [{ frac: [n, d], of: 'whole' | 'rest', say, label }] — the first is of the whole,
 * the next ones « of what is left ». For each: he says WHAT is cut (the whole bar or what is left — choosing the whole
 * for « du reste » shows the cut running over the part that is gone), cuts it in equal parts (− / +), picks parts,
 * takes them. After a « du reste » the bar is ticked in parts of the WHOLE: the piece taken is read as a fraction of
 * the whole. `whole`: { value, unit } writes the amounts (120 € → 40 €).
 */
export function gauge({ intro, whole = {}, steps, bravo, lineText }) {
  const [BX, BW, BY, BH] = [120, 720, 240, 92];
  const TINT = ['#c7ced9', '#b9c3d1', '#aab6c6'];
  zero(intro, '?');
  if (lineText) line(lineText);
  plate(70, 150, 820, 390);
  const bar = el('g');
  const ctl = el('g');
  let k = 0,
    rest = F(1),
    phase = 'cut',
    d = 1,
    picked = new Set();
  const taken = []; // { from, part } in fractions of the whole, { label }
  const px = (f) => BX + valueOf(f) * BW;
  const amount = (f) =>
    whole.value ? `${fr(whole.value * valueOf(f))} ${whole.unit ?? ''}`.trim() : `${fracS(f)} du tout`;
  const region = () => (steps[k].of === 'rest' ? [sub(F(1), rest), F(1)] : [F(0), F(1)]);

  function drawBar(ghost = null) {
    bar.innerHTML = '';
    el('rect', { x: BX - 5, y: BY - 5, width: BW + 10, height: BH + 10, rx: 12, fill: C.brassD }, bar);
    el('rect', { x: BX, y: BY, width: BW, height: BH, rx: 8, fill: '#e9edf3' }, bar);
    taken.forEach((t, i) => {
      const x0 = px(t.from),
        w = valueOf(t.part) * BW;
      el(
        'rect',
        {
          x: x0 + 2,
          y: BY + 2,
          width: w - 4,
          height: BH - 4,
          rx: 6,
          fill: TINT[i % 3],
          'stroke-dasharray': '7 6',
          stroke: '#7b8798',
          'stroke-width': 2,
        },
        bar,
      );
      fracSvg(t.part, x0 + w / 2, BY + BH / 2 - 8, 19, bar, '#3c4657');
      W(text(t.label, x0 + w / 2, BY + BH + 30, 15, '', bar), 'var(--soft)');
      if (whole.value) W(text(amount(t.part), x0 + w / 2, BY + BH + 50, 15, '', bar), 'var(--ink)');
    });
    const r0 = px(sub(F(1), rest)),
      rw = valueOf(rest) * BW;
    if (rw > 0)
      el(
        'rect',
        {
          x: r0 + 2,
          y: BY + 2,
          width: rw - 4,
          height: BH - 4,
          rx: 6,
          fill: C.gold,
          stroke: C.goldD,
          'stroke-width': 3,
        },
        bar,
      );
    if (phase === 'cut' && d > 1) {
      const [a, b] = region();
      const x0 = px(a),
        w = (valueOf(b) - valueOf(a)) * BW;
      for (let i = 0; i < d; i++) {
        const cell = el(
          'rect',
          {
            class: 'btn',
            x: x0 + (i * w) / d + 2,
            y: BY + 2,
            width: w / d - 4,
            height: BH - 4,
            rx: 6,
            fill: picked.has(i) ? C.steel : C.gold,
            stroke: C.goldD,
            'stroke-width': 3,
            'data-vl-part': i,
          },
          bar,
        );
        cell.addEventListener('click', () => pick(i));
      }
    }
    if (ghost) {
      // the cut he asked for, drawn over the WHOLE bar: it runs over what is gone
      for (let i = 0; i < ghost.d; i++)
        el(
          'rect',
          {
            x: BX + (i * BW) / ghost.d + 2,
            y: BY - 14,
            width: BW / ghost.d - 4,
            height: BH + 28,
            rx: 6,
            fill: i < ghost.n ? C.red : 'none',
            opacity: 0.45,
            stroke: C.red,
            'stroke-width': 3,
            'stroke-dasharray': '8 6',
          },
          bar,
        );
    }
  }
  function ticksOfWhole(den) {
    for (let i = 1; i < den; i++)
      el(
        'path',
        { d: `M${BX + (i * BW) / den} ${BY - 16}v12`, stroke: C.brassD, 'stroke-width': 3, 'stroke-linecap': 'round' },
        bar,
      );
    W(text(`le lingot entier, en ${den} parts égales`, BX + BW / 2, BY - 28, 15, '', bar), 'var(--soft)');
  }
  function controls() {
    ctl.innerHTML = '';
    const s = steps[k];
    say(s.say);
    if (phase === 'region') {
      const a = button('Couper TOUT le lingot', 150, 480, 300, () => chooseRegion('whole'), C.brass);
      a.setAttribute('data-vl-region', 'whole');
      const b = button('Couper CE QUI RESTE', 510, 480, 300, () => chooseRegion('rest'), C.gold);
      b.setAttribute('data-vl-region', 'rest');
      ctl.append(a, b);
      return;
    }
    const minus = button('−', 250, 480, 60, () => setD(d - 1), C.brass);
    const plus = button('+', 560, 480, 60, () => setD(d + 1), C.brass);
    plus.setAttribute('data-vl-plus', '');
    const take = button('Prendre ▶', 660, 480, 180, validate, C.ok);
    take.setAttribute('data-vl-take', '');
    ctl.append(minus, plus, take);
    text(d === 1 ? 'coupe en parts égales' : `${d} parts égales`, 435, 513, 20, '', ctl);
  }
  function setD(v) {
    d = clamp(v, 1, 12);
    picked = new Set();
    SFX.cut();
    drawBar();
    controls();
  }
  function pick(i) {
    if (picked.has(i)) picked.delete(i);
    else picked.add(i);
    SFX.tick();
    drawBar();
  }
  function chooseRegion(which) {
    const s = steps[k];
    if (which === 'whole') {
      drawBar({ n: s.frac[0], d: s.frac[1] });
      bad('L’énoncé dit « de ce qui reste » : la part déjà prise n’est plus là. Regarde, la coupe déborde dessus.');
      return later(() => phase === 'region' && drawBar(), 1900);
    }
    phase = 'cut';
    good();
    drawBar();
    controls();
  }
  function validate() {
    const s = steps[k];
    const [sn, sd] = s.frac;
    if (d < 2) return bad('Coupe d’abord en parts égales avec le bouton +.');
    if (d % sd !== 0)
      return bad(`Avec ${d} parts, on ne peut pas prendre ${fracS(s.frac)} : coupe en ${sd} parts égales.`);
    if (picked.size * sd !== sn * d)
      return bad(
        `${fracS(s.frac)}, c’est ${(sn * d) / sd} part${(sn * d) / sd > 1 ? 's' : ''} sur ${d}. Tu en as pris ${picked.size}.`,
      );
    const base = s.of === 'rest' ? rest : F(1);
    const part = mul(F(sn, sd), base);
    const before = rest;
    taken.push({ from: sub(F(1), rest), part, label: s.label });
    rest = sub(rest, part);
    good();
    SFX.pop();
    burst(px(sub(F(1), before)) + 30, BY + 40, C.gold, 12);
    const wasRest = s.of === 'rest' && k > 0;
    k += 1;
    d = 1;
    picked = new Set();
    phase = k < steps.length && steps[k].of === 'rest' ? 'region' : 'cut';
    drawBar();
    if (wasRest) {
      ticksOfWhole(part[1]);
      sign(`${fracT(F(sn, sd))} \\times ${fracT(before)} = ${fracT(part)}`);
      zero(
        `${fracS(F(sn, sd))} de ce qui restait, c’est ${fracS(part)} du lingot entier : ${amount(part)}.`,
        fracS(part),
        'ok',
      );
    } else sign(`${fracT(part)} \\text{ du lingot} : \\text{ il reste } ${fracT(rest)}`);
    if (k === steps.length) {
      ctl.innerHTML = '';
      say(`Il reste $${fracT(rest, true)}$ du lingot${whole.value ? ` : ${amount(rest)}` : ''}.`, 'ok');
      return later(() => done(bravo || `Il reste ${fracS(rest)} du lingot.`), 1500);
    }
    later(controls, wasRest ? 1700 : 500);
  }
  phase = steps[0].of === 'rest' ? 'cut' : 'cut';
  drawBar();
  controls();
  setSolver(async () => {
    while (k < steps.length) {
      if (phase === 'region') {
        chooseRegion('rest');
        await wait(350);
      }
      const [sn, sd] = steps[k].frac;
      setD(sd);
      await wait(250);
      for (let i = 0; i < sn; i++) pick(i);
      await wait(250);
      const at = k;
      validate();
      await wait(at === 0 ? 900 : 2100);
    }
  });
  hint([590, 506]);
}

// ───────────────────────────── priority ─────────────────────────────
/**
 * A calculation done ONE OPERATION AT A TIME. `expr`: tokens (fractions [n, d], '+', '−', '×', '÷', '(', ')'). He clicks
 * the operation to do now; the lock does it exactly (the result irreducible) and writes the line. An operation that
 * must wait is refused with the reason (`math.js › why`). Done when one number is left.
 */
export function priority({ intro, expr, bravo, name = 'A' }) {
  zero(intro, '?');
  let tokens = expr;
  const lines = [`${name} = ${exprT(tokens)}`];
  const draw = () => {
    const layer = html(
      `<div class="vl-prio"><div class="vl-hist">${lines
        .slice(-4, -1)
        .map((l) => `<div>${tex(`$${l}$`)}</div>`)
        .join('')}</div><div class="vl-expr"><span>${tex(`$${name} =$`)}</span>${tokens
        .map((t, i) =>
          typeof t === 'string' && t in OPS
            ? `<button class="vl-op" data-vl-op="${i}">${tex(`$${exprT([t])}$`)}</button>`
            : `<span>${tex(`$${exprT([t])}$`)}</span>`,
        )
        .join(
          '',
        )}</div><p class="vl-note">${tokens.length > 1 ? 'Clique l’opération à faire en premier.' : ''}</p></div>`,
    );
    layer.querySelectorAll('[data-vl-op]').forEach((b) => (b.onclick = () => act(+b.dataset.vlOp)));
  };
  function act(i) {
    const no = why(tokens, i);
    if (no) return bad(no);
    const made = `${exprT(tokens.slice(i - 1, i + 2))} = ${fracT(OPS[tokens[i]](tokens[i - 1], tokens[i + 1]))}`;
    tokens = step(tokens, i);
    lines.push(`${name} = ${exprT(tokens)}`);
    good();
    SFX.snap();
    sign(made);
    draw();
    if (tokens.length === 1)
      later(() => done(bravo || `${name} = ${fracS(tokens[0])} : chaque opération à son tour.`), 700);
  }
  draw();
  sign(lines[0]);
  setSolver(async () => {
    while (tokens.length > 1) {
      act(tokens.findIndex((_, i) => why(tokens, i) === null));
      await wait(550);
    }
  });
}

// ───────────────────────────── balance ─────────────────────────────
/**
 * THE BALANCE LOCK. Each pan: { x: sealed crates, u: weights of 1, packs: [{ k, b }] } — a pack is a sealed lot
 * k(x + b) that a click opens into k crates and k × b weights. `sol` is what a crate weighs (hidden: the beam is level
 * because the two pans weigh the same). He drags a crate or a weight OFF a pan: the beam tips, and only the SAME gesture
 * on the other pan levels it. When one pan holds only crates and the other only weights, he shares both in as many
 * equal lots as there are crates: one crate against its weight. The line writes the equation after each gesture.
 */
export function balance({ intro, left, right, sol, unit = 'kg', bravo, crate = 'caisse' }) {
  zero(intro, 'x');
  const S = {
    L: { x: left.x ?? 0, u: left.u ?? 0, packs: [...(left.packs ?? [])] },
    R: { x: right.x ?? 0, u: right.u ?? 0, packs: [...(right.packs ?? [])] },
  };
  const NAME = { x: `une ${crate}`, u: `un poids de 1 ${unit}` };
  let pending = null,
    over = false,
    shared = false;
  const weigh = (p) => p.x * sol + p.u + p.packs.reduce((t, k) => t + k.k * (sol + k.b), 0);
  const sideT = (p) => {
    const parts = [...p.packs.map((k) => `${k.k}(${lin(1, k.b)})`)];
    if (p.x || p.u || !parts.length) parts.push(lin(p.x, p.u));
    return parts.join(' + ');
  };
  const equation = () =>
    m(`${sideT(S.L)} ${weigh(S.L) === weigh(S.R) ? '=' : weigh(S.L) > weigh(S.R) ? '>' : '<'} ${sideT(S.R)}`);
  plate(60, 30, 840, 500);
  // the stand
  el('path', { d: 'M480 150V470M400 470H560', stroke: C.brassD, 'stroke-width': 14, 'stroke-linecap': 'round' });
  el('circle', { cx: 480, cy: 150, r: 15, fill: C.brass });
  const light = lamp(480, 96);
  const beam = el('g', { class: 'vl-move' });
  el('path', { d: 'M210 150H750', stroke: C.brass, 'stroke-width': 12, 'stroke-linecap': 'round' }, beam);
  const pans = { L: el('g', { class: 'vl-move' }), R: el('g', { class: 'vl-move' }) };
  const off = el('g');
  const act = el('g');
  function tilt() {
    const a = clamp((weigh(S.L) - weigh(S.R)) * 2.4, -12, 12);
    beam.style.transformOrigin = '480px 150px';
    beam.style.transform = `rotate(${-a}deg)`;
    const dy = Math.sin((a * Math.PI) / 180) * 270;
    pans.L.style.transform = `translate(0px,${dy}px)`;
    pans.R.style.transform = `translate(0px,${-dy}px)`;
    light.set(a === 0 ? 'ok' : 'no');
  }
  function drawPan(side) {
    const g = pans[side],
      p = S[side],
      cx = side === 'L' ? 210 : 750;
    g.innerHTML = '';
    el('path', { d: `M${cx} 150L${cx - 110} 360M${cx} 150L${cx + 110} 360`, stroke: C.brassD, 'stroke-width': 3 }, g);
    el(
      'path',
      { d: `M${cx - 130} 360H${cx + 130}l-18 22H${cx - 112}z`, fill: C.brass, stroke: C.brassD, 'stroke-width': 3 },
      g,
    );
    const item = (kind, node) => {
      node.setAttribute('data-vl-item', `${side}:${kind}`);
      let x0 = 0,
        y0 = 0;
      drag(node, {
        start: () => {
          const t = /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(node.getAttribute('transform'));
          x0 = +t[1];
          y0 = +t[2];
        },
        move: (_, dx, dy) => node.setAttribute('transform', `translate(${x0 + dx},${y0 + dy})`),
        end: (_, moved) => {
          node.setAttribute('transform', `translate(${x0},${y0})`);
          remove(side, kind, moved);
        },
      });
    };
    // packs, then crates, on the pan; the weights above
    let col = 0;
    p.packs.forEach((k, i) => {
      const b = el(
        'g',
        { class: 'btn', transform: `translate(${cx - 120 + col * 62},${298})`, 'data-vl-pack': `${side}:${i}` },
        g,
      );
      el(
        'rect',
        {
          width: 116,
          height: 60,
          rx: 10,
          fill: C.brassD,
          stroke: C.gold,
          'stroke-width': 3,
          'stroke-dasharray': '6 5',
        },
        b,
      );
      W(text(m(`${k.k}(${lin(1, k.b)})`), 58, 38, 19, '', b));
      b.addEventListener('click', () => openPack(side, i));
      col += 2;
    });
    for (let i = 0; i < p.x; i++) {
      const c = el(
        'g',
        { class: 'pc', transform: `translate(${cx - 120 + (col % 4) * 62},${298 - Math.floor(col / 4) * 62})` },
        g,
      );
      el('rect', { width: 56, height: 56, rx: 9, fill: C.steel, stroke: C.steelD, 'stroke-width': 3 }, c);
      W(text(shared ? String(sol) : m('x'), 28, 37, 24, '', c));
      item('x', c);
      col++;
    }
    const rows = Math.ceil(col / 4);
    for (let i = 0; i < p.u; i++) {
      const w = el(
        'g',
        {
          class: 'pc',
          transform: `translate(${cx - 112 + (i % 7) * 34},${284 - rows * 62 + 62 - 36 - Math.floor(i / 7) * 34})`,
        },
        g,
      );
      el('circle', { cx: 15, cy: 15, r: 15, fill: C.gold, stroke: C.goldD, 'stroke-width': 3 }, w);
      W(text('1', 15, 21, 15, '', w), C.ink);
      item('u', w);
    }
    text(m(sideT(p)), cx, 420, 24, '', g);
  }
  function draw() {
    drawPan('L');
    drawPan('R');
    tilt();
    line(equation());
    off.innerHTML = '';
    if (pending)
      text(
        `retiré : ${NAME[pending.kind]} du plateau de ${pending.side === 'L' ? 'gauche' : 'droite'}`,
        480,
        510,
        17,
        'soft',
        off,
      );
    act.innerHTML = '';
    const only = (p, kind) => !p.packs.length && (kind === 'x' ? p.u === 0 && p.x > 0 : p.x === 0);
    const crates = only(S.L, 'x') && only(S.R, 'u') ? S.L : only(S.R, 'x') && only(S.L, 'u') ? S.R : null;
    if (!pending && crates && !over) {
      if (crates.x === 1) return finish();
      const b = button(`Partager en ${crates.x} lots égaux`, 330, 448, 300, share, C.ok);
      b.setAttribute('data-vl-share', '');
      act.append(b);
    }
  }
  function finish() {
    over = true;
    shared = true;
    drawPan('L');
    drawPan('R');
    sign(`x = ${sol}`);
    burst(480, 150, C.gold, 18);
    later(
      () => done(bravo || `Une ${crate} pèse ${sol} ${unit} : les deux plateaux sont restés égaux à chaque geste.`),
      900,
    );
  }
  function share() {
    const cr = S.L.x ? S.L : S.R,
      we = S.L.x ? S.R : S.L;
    if (we.u % cr.x !== 0) return bad('Ces poids ne se partagent pas en lots entiers.');
    sign(`${lin(cr.x, 0)} = ${we.u} \\quad \\div ${cr.x}`);
    we.u /= cr.x;
    cr.x = 1;
    good();
    SFX.cut();
    draw();
  }
  function openPack(side, i) {
    if (pending || over) return;
    const [k] = S[side].packs.splice(i, 1);
    S[side].x += k.k;
    S[side].u += k.k * k.b;
    good();
    SFX.pop();
    zero(
      `Le lot s’ouvre : ${k.k} caisses et ${k.k} fois ${k.b} poids. La balance ne bouge pas : on a seulement développé.`,
      'x',
      'ok',
    );
    draw();
  }
  function remove(side, kind) {
    if (over || S[side][kind] === 0) return;
    const other = side === 'L' ? 'R' : 'L';
    if (!pending) {
      if (S[side].packs.length || S[other].packs.length) return bad('Ouvre d’abord le lot scellé : clique dessus.');
      S[side][kind] -= 1;
      pending = { side, kind };
      SFX.tick();
      draw();
      if (S[other][kind] === 0) {
        const mine = pending;
        zero(`La balance penche, et l’autre plateau n’a pas ${NAME[kind]} à retirer : je remets en place.`, 'x', 'sad');
        return later(() => {
          if (pending !== mine) return;
          S[side][kind] += 1;
          pending = null;
          bad('Ce geste ne peut pas être fait des deux côtés : choisis-en un autre.', true);
          draw();
        }, 1400);
      }
      return zero(`La balance penche ! Fais le même geste de l’autre côté : retire ${NAME[kind]}.`, 'x', 'sad');
    }
    if (side === pending.side || kind !== pending.kind)
      return bad(
        `Pas le même geste : retire ${NAME[pending.kind]} du plateau de ${pending.side === 'L' ? 'droite' : 'gauche'}.`,
      );
    S[side][kind] -= 1;
    pending = null;
    good();
    SFX.snap();
    zero(
      `Même geste des deux côtés : la balance reste droite. ${kind === 'x' ? 'Une caisse de moins de chaque côté.' : 'Un poids de moins de chaque côté.'}`,
      'x',
      'ok',
    );
    draw();
  }
  draw();
  setSolver(async () => {
    for (const side of ['L', 'R']) while (S[side].packs.length) openPack(side, 0), await wait(500);
    for (const kind of ['x', 'u'])
      while (Math.min(S.L[kind], S.R[kind]) > 0) {
        remove('L', kind);
        await wait(220);
        remove('R', kind);
        await wait(280);
      }
    await wait(300);
    if (!over) share();
    await wait(300);
  });
  hint([210, 320], [210, 220]);
}

// ───────────────────────────── dials ─────────────────────────────
/**
 * THE TWO-FACTOR LOCK. f1 = [a, b], f2 = [c, d]: each factor ax + b and cx + d has its METER — a bar to the right of 0
 * when it is positive, to the left when it is negative, nothing at 0 — and under them the product is written as a
 * multiplication of the two values. He slides x on the line: the product is zero exactly when one meter is at 0. One
 * bolt per zero of the product inside `range`; done when every bolt has slid. (Until 2026-12-02 the plate was a
 * rectangle with signed sides that went flat: the owner found it unclear.)
 */
export function dials({ intro, f1, f2, range = [-6, 6], snap = 1, bravo, start = null }) {
  zero(intro, '?');
  const [lo, hi] = range;
  const need = zeros(f1, f2).filter((z) => valueOf(z) >= lo && valueOf(z) <= hi);
  const found = [];
  const A = (x) => f1[0] * x + f1[1],
    B = (x) => f2[0] * x + f2[1];
  const maxA = Math.max(Math.abs(A(lo)), Math.abs(A(hi)), 1),
    maxB = Math.max(Math.abs(B(lo)), Math.abs(B(hi)), 1);
  const LX = (x) => 140 + ((x - lo) / (hi - lo)) * 560;
  plate(60, 30, 840, 500);
  const g = el('g');
  const light = lamp(820, 80);
  const bolts = need.map((_, i) => {
    const b = el('g', { transform: `translate(790,${150 + i * 80})` });
    el('rect', { width: 84, height: 54, rx: 10, fill: C.brassD }, b);
    b.bar = el('rect', { x: -34, y: 15, width: 60, height: 24, rx: 6, fill: C.brass }, b);
    b.t = W(text('?', 42, 35, 20, '', b));
    return b;
  });
  let x = start ?? (need.some((z) => valueOf(z) === lo) ? hi : lo);
  // the line of x
  el('path', { d: `M${LX(lo)} 470H${LX(hi)}`, stroke: C.brassD, 'stroke-width': 6, 'stroke-linecap': 'round' });
  for (let v = Math.ceil(lo); v <= hi; v++) {
    el('path', { d: `M${LX(v)} 462v16`, stroke: C.brassD, 'stroke-width': 3 });
    W(text(String(v).replace('-', '−'), LX(v), 502, 15), 'var(--soft)');
  }
  const knob = el('g', { class: 'pc', 'data-vl-knob': '' });
  el('circle', { r: 20, fill: C.steel, stroke: C.steelD, 'stroke-width': 4 }, knob);
  W(text(m('x'), 0, 7, 20, '', knob));
  // TWO METERS AND ONE MULTIPLICATION (owner, 2026-12-02: the rectangle with signed sides « is not clear, the student
  // could not understand »). Each factor has its own meter: a bar that grows to the right of 0 when the factor is
  // positive, to the left when it is negative, and vanishes at 0. Under them the product is WRITTEN as what it is:
  // [factor] × [factor] = [product]. A product box turns green as soon as ONE meter is at 0.
  const ZX = 480; // the zero of both meters
  const show = (n) => String(n).replace('-', '−').replace('.', ',');
  const meter = (y, f, v, max) => {
    const col = v === 0 ? C.ok : v > 0 ? C.steel : C.red;
    // the factor and its value are read together, left of the meter — never on the bar
    W(text(m(`${lin(f[0], f[1])} = ${show(v)}`), 190, y + 8, 23, '', g), col === C.steel ? C.ink : col);
    el('path', { d: `M300 ${y}H670`, stroke: '#d9cba6', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
    const w = (v / max) * 180;
    if (v !== 0)
      el(
        'rect',
        { x: Math.min(ZX, ZX + w), y: y - 14, width: Math.abs(w), height: 28, rx: 6, fill: col, opacity: 0.9 },
        g,
      );
    el('path', { d: `M${ZX} ${y - 24}v48`, stroke: C.brassD, 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
    if (v === 0) el('circle', { cx: ZX, cy: y, r: 13, fill: C.ok, stroke: '#13824a', 'stroke-width': 3 }, g);
  };
  const box = (x, w, label, col, fill = '#fff') => {
    el('rect', { x, y: 318, width: w, height: 60, rx: 12, fill, stroke: col, 'stroke-width': 4 }, g);
    W(text(m(label), x + w / 2, 358, 28, '', g), fill === '#fff' ? C.ink : '#fff');
  };
  function draw() {
    g.innerHTML = '';
    const a = A(x),
      b = B(x),
      p = a * b;
    const tint = (v) => (v === 0 ? C.ok : v > 0 ? C.steel : C.red);
    W(text(m(`x = ${show(x)}`), 180, 84, 28, '', g), C.steelD);
    W(text('0', ZX, 122, 18, '', g), 'var(--soft)');
    meter(160, f1, a, maxA);
    meter(240, f2, b, maxB);
    box(300, 110, show(a), tint(a));
    W(text('×', 432, 358, 28, '', g), C.ink);
    box(454, 110, show(b), tint(b));
    W(text('=', 586, 358, 28, '', g), C.ink);
    box(608, 110, show(p), p === 0 ? C.ok : C.brassD, p === 0 ? C.ok : '#fff');
    W(
      text(
        p === 0 ? 'un facteur vaut 0 : le produit vaut 0' : 'aucun facteur ne vaut 0 : le produit ne vaut pas 0',
        ZX + 34,
        412,
        17,
        '',
        g,
      ),
      p === 0 ? C.ok : 'var(--soft)',
    );
    knob.setAttribute('transform', `translate(${LX(x)},470)`);
    light.set(p === 0 ? 'ok' : '');
    line(
      m(
        `(${lin(f1[0], f1[1])})(${lin(f2[0], f2[1])}) = ${a < 0 ? `(${show(a)})` : show(a)} \\times ${b < 0 ? `(${show(b)})` : show(b)} = ${show(p)}`,
      ),
    );
  }
  function setX(v, settle = false) {
    x = clamp(Math.round(v / snap) * snap, lo, hi);
    draw();
    if (!settle) return;
    const z = need.findIndex((f) => valueOf(f) === x);
    if (z < 0 || found.includes(z)) return;
    found.push(z);
    const b = bolts[z];
    b.bar.setAttribute('x', 12);
    b.bar.setAttribute('fill', C.ok);
    b.t.textContent = '';
    W(text(m(`x = ${String(x).replace('-', '−').replace('.', ',')}`), 42, 76, 16, '', b), C.ink);
    good();
    SFX.pop();
    burst(832, 177 + z * 80, C.gold, 12);
    const flat = A(x) === 0 ? lin(f1[0], f1[1]) : lin(f2[0], f2[1]);
    if (found.length === need.length)
      return later(
        () => done(bravo || 'Tous les verrous ont glissé : le produit est nul chaque fois qu’UN facteur vaut 0.'),
        900,
      );
    zero(
      `Le facteur ${m(flat)} vaut 0, donc le produit vaut 0. Mais il reste ${need.length - found.length} verrou : cherche une autre valeur de ${m('x')}, celle qui annule l’autre facteur.`,
      '0',
      'ok',
    );
  }
  drag(knob, {
    move: (p) => setX(lo + ((p.x - 140) / 560) * (hi - lo)),
    end: (p) => setX(lo + ((p.x - 140) / 560) * (hi - lo), true),
  });
  draw();
  setSolver(async () => {
    for (const z of need) {
      const t = valueOf(z);
      for (let i = 1; i <= 4; i++) {
        setX(x + ((t - x) * i) / 4);
        await wait(110);
      }
      setX(t, true);
      await wait(700);
    }
  });
  hint([LX(x), 470], [LX((lo + hi) / 2), 470]);
}

// ───────────────────────────── mirror ─────────────────────────────
/**
 * THE MIRROR LOCK of x² = a. A key slides on the number line; its square is drawn on it (to the right for a positive
 * key, to the left for a negative one) with its area x². The lock asks for the area `a`: one bolt per solution (two when
 * a > 0, one when a = 0). When a < 0 no key fits: he must have tried a positive AND a negative key, then say so
 * (« Aucune clé »). A key within reach of ±√a snaps on it (√7 is not on a graduation).
 */
export function mirror({ intro, a, reach = 6, bravo }) {
  zero(intro, '?');
  const count = squareCount(a);
  const root = a >= 0 ? Math.sqrt(a) : null;
  const sols = count === 2 ? [root, -root] : count === 1 ? [0] : [];
  const found = new Set();
  const tried = { pos: false, neg: false };
  const S = 276 / reach;
  const LX = (v) => 480 + v * S;
  const BASE = 440;
  plate(40, 20, 880, 520);
  const g = el('g');
  const light = lamp(860, 66);
  W(text(`aire demandée : ${m(`x^2 = ${String(a).replace('-', '−')}`)}`, 230, 70, 22), C.ink);
  el('path', {
    d: `M${LX(-reach)} ${BASE}H${LX(reach)}`,
    stroke: C.brassD,
    'stroke-width': 6,
    'stroke-linecap': 'round',
  });
  for (let v = -reach; v <= reach; v++) {
    el('path', { d: `M${LX(v)} ${BASE - 8}v16`, stroke: C.brassD, 'stroke-width': 3 });
    W(text(String(v).replace('-', '−'), LX(v), BASE + 34, 15), 'var(--soft)');
  }
  const bolts = sols.map((_, i) => {
    const b = el('g', { transform: `translate(${i === 0 ? 800 : 76},${BASE + 44})` });
    el('rect', { width: 84, height: 44, rx: 10, fill: C.brassD }, b);
    b.bar = el('rect', { x: 12, y: 10, width: 60, height: 24, rx: 6, fill: C.brass }, b);
    return b;
  });
  const knob = el('g', { class: 'pc', 'data-vl-knob': '' });
  el('path', { d: 'M0 -22l16 22-16 22-16-22z', fill: C.steel, stroke: C.steelD, 'stroke-width': 4 }, knob);
  let x = count === 2 ? Math.min(1, root / 2) : 1;
  const sq = (v) => String(Math.round(v * v * 100) / 100).replace('.', ',');
  function draw() {
    g.innerHTML = '';
    const side = Math.abs(x) * S;
    const twin = found.size > 0 && count === 2 && sols.some((s, i) => !found.has(i));
    if (twin) {
      // the ghost key: the same square on the other side of zero
      el(
        'rect',
        {
          x: x >= 0 ? LX(0) - side : LX(0),
          y: BASE - side,
          width: side,
          height: side,
          rx: 4,
          fill: 'none',
          stroke: C.steel,
          'stroke-width': 3,
          'stroke-dasharray': '8 7',
          opacity: 0.7,
        },
        g,
      );
      el(
        'path',
        {
          d: `M${LX(-x)} ${BASE - 16}l10 16-10 16-10-16z`,
          fill: 'none',
          stroke: C.steel,
          'stroke-width': 3,
          'stroke-dasharray': '4 4',
        },
        g,
      );
    }
    el(
      'rect',
      {
        x: x >= 0 ? LX(0) : LX(0) - side,
        y: BASE - side,
        width: side,
        height: side,
        rx: 4,
        fill: C.gold,
        opacity: 0.85,
        stroke: C.goldD,
        'stroke-width': 3,
      },
      g,
    );
    const snapRoot = root !== null && Math.abs(Math.abs(x) - root) < 1e-9 && !Number.isInteger(root);
    const xs = snapRoot ? `${x < 0 ? '-' : ''}\\sqrt{${a}}` : fr(x).replace('−', '-');
    W(text(m(`x = ${xs}`), 600, 70, 24, '', g), C.steelD);
    W(text(m(`x^2 = ${snapRoot ? a : sq(x)}`), 760, 70, 24, '', g), x * x === a || snapRoot ? C.ok : C.ink);
    knob.setAttribute('transform', `translate(${LX(x)},${BASE})`);
    light.set(Math.abs(x * x - a) < 1e-9 ? 'ok' : a < 0 ? 'no' : '');
    sign(`${x < 0 ? `(${xs})` : xs}^2 = ${snapRoot ? a : sq(x)}`);
  }
  function setX(v, settle = false) {
    let nx = clamp(Math.round(v * 2) / 2, -reach, reach);
    if (root !== null && Math.abs(Math.abs(v) - root) < 0.2 && Math.abs(v) > 0.05) nx = Math.sign(v) * root;
    if (root === 0 && Math.abs(v) < 0.2) nx = 0;
    x = nx;
    if (x > 0) tried.pos = true;
    if (x < 0) tried.neg = true;
    draw();
    if (!settle) return;
    const i = sols.findIndex((s) => Math.abs(s - x) < 1e-9);
    if (i < 0 || found.has(i)) return;
    found.add(i);
    bolts[i].bar.setAttribute('fill', C.ok);
    bolts[i].bar.setAttribute('x', i === 0 ? 40 : -16);
    good();
    SFX.pop();
    burst(LX(x), BASE - 30, C.gold, 12);
    if (found.size === sols.length)
      return later(
        () =>
          done(
            bravo ||
              (count === 2
                ? `Deux clés pour une seule aire : ${m(`x = ${fr(root, 2)}`)} et ${m(`x = −${fr(root, 2)}`)}.`
                : 'Une seule clé : le seul nombre dont le carré vaut 0 est 0.'),
          ),
        900,
      );
    draw();
    zero(
      'Un verrou a glissé… mais rien ne s’ouvre encore : il y a un second verrou. Quel autre nombre a le même carré ?',
      '?',
      'ok',
    );
  }
  drag(knob, {
    move: (p) => setX((p.x - 480) / S),
    end: (p) => setX((p.x - 480) / S, true),
  });
  if (count === 0) {
    const none = button(
      'Aucune clé ne convient',
      340,
      480,
      280,
      () => {
        if (!tried.pos || !tried.neg)
          return bad('Essaie d’abord une clé positive ET une clé négative : regarde le signe de leur carré.');
        good();
        done(bravo || `Un carré n’est jamais négatif : aucun nombre n’a pour carré ${String(a).replace('-', '−')}.`);
      },
      C.brass,
    );
    none.setAttribute('data-vl-none', '');
  }
  draw();
  setSolver(async () => {
    if (count === 0) {
      for (const v of [2, 3, -2, -3]) {
        setX(v, true);
        await wait(260);
      }
      document.querySelector('[data-vl-none]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      return;
    }
    for (const s of sols) {
      setX(s === 0 ? 0 : s * 0.5);
      await wait(200);
      setX(s, true);
      await wait(800);
    }
  });
  hint([LX(x), BASE], [LX(x + 2), BASE]);
}
