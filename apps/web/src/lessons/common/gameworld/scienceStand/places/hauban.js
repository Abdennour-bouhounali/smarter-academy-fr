/**
 * PLACE B — « LE HAUBAN » (docs/reports/PILOT_2D_RACINE_DESIGN.md). The unknown: a LENGTH by Pythagoras. The objects:
 * the weather station's mast, its anchor in the courtyard, the cable — and the club's square floor MATS. The gestures
 * (owner, 2026-12-08: « after making the 2 squares 9 and 36, the student brings the square 45 and turns it so it is
 * well placed … the student builds the square 45 using them »): he unrolls a mat out of each side of the right angle
 * (3 × 3 = 9, 6 × 6 = 36); the empty square of the cable lies on [SA] from the start (owner, 2026-12-08: « the green
 * box must remain in its position »), guide lines dividing it — a centre square of 3 and four right triangles of legs 3
 * and 6 (45 unit squares cannot
 * tile a square of side √45; this dissection is exact); the 36 mat cracks into those four triangles (two 3 × 6
 * rectangles, each halved on its diagonal), the 9 mat is the centre; he drags each piece into its slot — 36 + 9 = 45.
 * Beside it (A9): everything on the courtyard's grid of 1 m, the three squares on one scale.
 * Five beats: vivre (the station: build √45), dire (what the cable's square holds; then « Pythagore »), prévoir (6 and
 * 4: an estimate, SA² typed, SA to the tenth — a cable of HIS length unrolled from the top), varier (a cable of 10 m on
 * a mast of 8 m: he takes the mast's 64 tiles OUT; a leaning pole: the mats do not fill; Léo's copy), écrire.
 */
import { fr } from '../../kit2d/num';
import { dropSnap } from '../../kit2d/snap';
import { AMBER, BLUE, H, INK, RED, W, askChoice, askNumber, beats, question, rootSvg, typeset } from './common';
import { inesSvg, zeroSvg } from './people';

// ───────────────────────── the geometry, in metres (PURE) ─────────────────────────
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
const mul = (p, k) => [p[0] * k, p[1] * k];
const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
const len = (p) => Math.hypot(p[0], p[1]);

/** The square built OUTWARD on the side U→V of a triangle whose third vertex is `away`: [U, V, V + n, U + n]. PURE. */
export function squareOn(U, V, away) {
  const d = sub(V, U);
  let n = [-d[1], d[0]];
  const m = mul(add(U, V), 0.5);
  if (dot(n, sub(away, m)) > 0) n = mul(n, -1);
  return [U, V, add(V, n), add(U, n)];
}
/** A set-up: the mast's foot P, its top S, the anchor A (metres) → the three squares and what each one holds. PURE. */
export function setupOf({ P = [0, 0], S, A }) {
  const sqA = squareOn(P, A, S);
  const sqS = squareOn(P, S, A);
  const sqC = squareOn(S, A, P);
  const area = (q) => Math.round(dot(sub(q[1], q[0]), sub(q[1], q[0])) * 100) / 100;
  return { P, S, A, sqA, sqS, sqC, areaA: area(sqA), areaS: area(sqS), areaC: area(sqC) };
}
const cross = (p, q) => p[0] * q[1] - p[1] * q[0];
const centroid = (q) =>
  mul(
    q.reduce((t, p) => add(t, p), [0, 0]),
    1 / q.length,
  );
/** A polygon's corners in turning order around its centre, starting from the lowest angle (two translated copies of
 * one shape come out in the same order). PURE. */
const ordered = (q) => {
  const c = centroid(q);
  return [...q].sort((a, b) => Math.atan2(a[1] - c[1], a[0] - c[0]) - Math.atan2(b[1] - c[1], b[0] - c[0]));
};

/**
 * THE CABLE'S SQUARE, DIVIDED (a right triangle with its legs on the axes): on each side of the square on [SA], a right
 * triangle whose legs are parallel to the mast and the ground, its right angle R inside; the four R make the centre
 * square of side |b − a|. Each triangle is [R, the short leg's end, the long leg's end]. PURE.
 */
export function slotsOf(su) {
  const q = su.sqC;
  const c = centroid(q);
  const tris = q.map((U, i) => {
    const V = q[(i + 1) % 4];
    const cands = [
      [U[0], V[1]],
      [V[0], U[1]],
    ];
    const R = cands.sort((m, n) => len(sub(m, c)) - len(sub(n, c)))[0];
    const [sh, lo] = len(sub(U, R)) < len(sub(V, R)) ? [U, V] : [V, U];
    return { kind: 'tri', pts: [R, sh, lo] };
  });
  return [...tris, { kind: 'sq', pts: ordered(tris.map((t) => t.pts[0])) }];
}
/**
 * THE MATS, CUT: the mat on the mast (b × b, here 6 × 6) into two a × b rectangles, each halved on the diagonal whose
 * triangles turn like the slots' (a rotation, never a flip); the mat on the ground (a × a) is the centre. Exact only
 * when b = 2a (the station: 3 and 6 — the four triangles weigh 2ab = b², the centre (b − a)² = a²). PURE.
 */
export function piecesOf(su) {
  const sign = Math.sign(cross(...(([R, a, b]) => [sub(a, R), sub(b, R)])(slotsOf(su)[0].pts)));
  const [P0, S0, S1, P1] = su.sqS;
  const h = mul(sub(P1, P0), 0.5);
  const rects = [
    [P0, S0, add(S0, h), add(P0, h)],
    [add(P0, h), add(S0, h), S1, P1],
  ];
  const tris = [];
  for (const r of rects) {
    const at = (k) => {
      const R = r[k];
      const n1 = r[(k + 1) % 4];
      const n2 = r[(k + 3) % 4];
      const [sh, lo] = len(sub(n1, R)) < len(sub(n2, R)) ? [n1, n2] : [n2, n1];
      return [R, sh, lo];
    };
    const turn = (t) => Math.sign(cross(sub(t[1], t[0]), sub(t[2], t[0])));
    const pair = turn(at(0)) === sign ? [at(0), at(2)] : [at(1), at(3)];
    tris.push(...pair);
  }
  return [
    ...tris.map((pts, i) => ({ id: `t${i + 1}`, kind: 'tri', pts })),
    { id: 'c', kind: 'sq', pts: ordered(su.sqA) },
  ];
}
/** A convex polygon cut by the half-plane (p − c)·n ≥ 0 (Sutherland–Hodgman, one edge). PURE. */
const clipBy = (q, c, n) => {
  const out = [];
  const f = (p) => dot(sub(p, c), n);
  q.forEach((a, i) => {
    const b = q[(i + 1) % q.length];
    const fa = f(a);
    const fb = f(b);
    if (fa >= -1e-9) out.push(a);
    if ((fa > 1e-9 && fb < -1e-9) || (fa < -1e-9 && fb > 1e-9)) out.push(add(a, mul(sub(b, a), fa / (fa - fb))));
  });
  return out;
};
/**
 * PERIGAL'S DISSECTION (owner, 2026-12-08, of the reverse: « use the same technique of dividing the square to build the
 * small one »): the LARGER leg's square cut by two perpendicular lines through its centre, one parallel to the
 * hypotenuse; its four pieces, TRANSLATED only (no turn), fill the four corners of the hypotenuse's square, leaving at
 * its centre a hole that is the smaller leg's square, in the legs' orientation. Each piece's corner at the cut's centre
 * goes to the corner of the hypotenuse's square whose sides run along the piece's two cuts.
 * → { pieces: [{ id, kind: 'quad', pts }], slots: [{ id, kind: 'quad', pts }], hole: pts, t: [[dx, dy] × 4] }. PURE.
 */
export function perigalOf(su) {
  const big = len(sub(su.S, su.P)) >= len(sub(su.A, su.P)) ? su.sqS : su.sqA;
  const small = big === su.sqS ? su.sqA : su.sqS;
  const c = centroid(big);
  const h = sub(su.A, su.S);
  const uu = mul(h, 1 / len(h));
  const vv = [-uu[1], uu[0]];
  const pieces = [];
  const slots = [];
  const t = [];
  [
    [1, 1],
    [1, -1],
    [-1, -1],
    [-1, 1],
  ].forEach(([a, b], i) => {
    const pts = clipBy(clipBy(big, c, mul(uu, a)), c, mul(vv, b));
    const away = add(mul(uu, -a), mul(vv, -b));
    const K = [...su.sqC].sort((m, n) => dot(n, away) - dot(m, away))[0];
    const d = sub(K, c);
    pieces.push({ id: `p${i + 1}`, kind: 'quad', pts });
    slots.push({ id: `p${i + 1}`, kind: 'quad', pts: pts.map((p) => add(p, d)) });
    t.push(d);
  });
  const hole = small.map((p) => add(p, sub(centroid(su.sqC), centroid(small))));
  return { pieces, slots, hole, t };
}
/** A polygon's area. PURE. */
export const areaOf = (q) => Math.abs(q.reduce((t, p, i) => t + cross(p, q[(i + 1) % q.length]), 0)) / 2;

export const inside = (q, p) => {
  // a convex polygon — a quadrilateral or a triangle (a piece of the cracked mat) —, either winding
  let sign = 0;
  for (let k = 0; k < q.length; k += 1) {
    const a = q[k];
    const b = q[(k + 1) % q.length];
    const c = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    if (c !== 0) {
      if (sign && Math.sign(c) !== sign) return false;
      sign = Math.sign(c);
    }
  }
  return true;
};

export default {
  enter(ctx) {
    const T = ctx.story.talk.hauban;
    const SET = ctx.place.set;
    const sh = ctx.shell({
      id: ctx.place.id,
      ground: '#eef4ea',
      w: W,
      h: H,
      art: `<rect width="${W}" height="${H}" fill="#f1f6ee"/><g data-ss-grid></g><g data-ss-geo></g><g data-ss-dyn></g><g data-ss-note></g>`,
    });
    ctx.stage.appendChild(sh.view);
    const $ = (s) => sh.svg.querySelector(s);
    let su = null; // the set-up in play
    let u = 50;
    let O = [0, 0];
    const st = {
      unroll: { A: 0, S: 0 }, // 0 … 1: how far each mat is unrolled
      poured: 0, // the tiles in the cable's square
      done: { A: false, S: false }, // poured already
      mode: 'idle', // 'unroll' | 'build' | 'hole' | 'idle'
      drag: null,
      cable: null, // a cable of HIS length: { L }
      labels: { A: '', S: '', C: '?' },
      show: { A: true, S: true },
      hint: true,
      frame: null, // the cable's square, laid on [SA] from the start: { placed }
      pieces: null, // the cut mats: [{ id, kind, pts, slot, at }]
      slots: null,
      flash: null, // a slot outlined red a moment (a piece that does not fit)
      crack: 0,
      pg: null, // the reverse: Perigal's dissection of the 64 mat (`perigalOf`)
      hole: null, // the reverse: the square left at the centre, he drags onto [PA] — { d, placed, anim }
      ask: true, // the empty cable's square asks « ? m² »
    };
    const X = (p) => [O[0] + p[0] * u, O[1] - p[1] * u];
    const back = (x, y) => [(x - O[0]) / u, (O[1] - y) / u];
    const pts = (q) =>
      q
        .map((p) =>
          X(p)
            .map((v) => v.toFixed(1))
            .join(','),
        )
        .join(' ');

    /** Lay a set-up on the courtyard: the scale fits the three squares (a new scale fades in). */
    const lay = (cfg) => {
      su = setupOf(cfg);
      // `room`: the ground right of A, where the empty frame stands upright, hinged at A
      const all = [su.sqA, su.sqS, su.sqC, cfg.room ? [[su.A[0] + len(sub(su.A, su.S)) + 0.3, 0]] : []].flat();
      const xs = all.map((p) => p[0]);
      const ys = all.map((p) => p[1]);
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      u = Math.min(56, Math.floor(Math.min(700 / (x1 - x0), 600 / (y1 - y0))));
      O = [40 + (700 - (x1 - x0) * u) / 2 - x0 * u, 60 + (600 - (y1 - y0) * u) / 2 + y1 * u];
      st.unroll = { A: 0, S: 0 };
      st.poured = 0;
      st.done = { A: false, S: false };
      st.cable = null;
      st.labels = {
        A: cfg.la ?? `${fr(len(sub(su.A, su.P)))} m`,
        S: cfg.ls ?? `${fr(len(sub(su.S, su.P)))} m`,
        C: '?',
      };
      st.show = { A: true, S: true };
      st.frame = null;
      st.pieces = null;
      st.slots = null;
      st.flash = null;
      st.crack = 0;
      st.lines = 0;
      st.pg = null;
      st.hole = null;
      st.ask = true;
      st.bare = Boolean(cfg.room); // the station: the cable's square is the frame he builds in, its slots drawn
      // (owner, 2026-12-08: « the green box must remain in its position, no need for the horizontal positioning »)
      if (st.bare) {
        st.frame = { placed: true };
        st.slots = slotsOf(su);
      }
      const grid = [];
      for (let gx = Math.floor(x0) - 1; gx <= Math.ceil(x1) + 1; gx += 1)
        grid.push(`<path d="M${X([gx, y0 - 1])[0]} 0V${H}" stroke="#dbe7d6" stroke-width="1"/>`);
      for (let gy = Math.floor(y0) - 1; gy <= Math.ceil(y1) + 1; gy += 1)
        grid.push(`<path d="M0 ${X([0, gy])[1]}H${W}" stroke="#dbe7d6" stroke-width="1"/>`);
      const g = $('[data-ss-grid]');
      g.innerHTML = `${grid.join('')}<rect x="0" y="${X([0, 0])[1]}" width="${W}" height="${H - X([0, 0])[1]}" fill="#e6efdf" opacity=".55"/>
        <text x="${W - 14}" y="${H - 14}" text-anchor="end" class="ss-small">un carreau = 1 m²</text>`;
      g.classList.remove('is-in');
      void g.getBoundingClientRect();
      g.classList.add('is-in');
      paint();
    };

    const tiles = (q, frac, cls) => {
      // the part of the square unrolled from its side: rows of 1 m tiles
      const [U, V, , Un] = q;
      const n = sub(Un, U);
      const side = len(sub(V, U));
      const k = frac;
      const poly = [U, V, add(V, mul(n, k)), add(U, mul(n, k))];
      const lines = [];
      for (let r = 1; r < side * k - 1e-9; r += 1) {
        const a = add(U, mul(n, r / side));
        const b = add(V, mul(n, r / side));
        lines.push(`<path d="M${X(a).join(' ')}L${X(b).join(' ')}"/>`);
      }
      const d = sub(V, U);
      for (let c = 1; c < side - 1e-9; c += 1) {
        const a = add(U, mul(d, c / side));
        lines.push(`<path d="M${X(a).join(' ')}L${X(add(a, mul(n, k))).join(' ')}"/>`);
      }
      return `<g class="ss-mat ${cls}"><polygon points="${pts(poly)}"/><g class="ss-mat__lines">${lines.join('')}</g></g>`;
    };
    /** The cable's square, filled by the tiles poured into it: a square of THAT area, from its centre. */
    const fillOf = (q, area) => {
      if (area <= 0) return '';
      const c = mul(
        q.reduce((s, p) => add(s, p), [0, 0]),
        0.25,
      );
      const side = len(sub(q[1], q[0]));
      const k = Math.min(1.6, Math.sqrt(area) / side);
      const f = q.map((p) => add(c, mul(sub(p, c), k)));
      return `<polygon points="${pts(f)}" class="ss-fill" data-ss-fill="${area}"/>`;
    };
    const handleOf = (q, frac) => {
      const [U, V, , Un] = q;
      const n = sub(Un, U);
      return X(add(mul(add(U, V), 0.5), mul(n, Math.max(frac, 0.12))));
    };

    const paint = () => {
      if (!su) return;
      const { P, S, A } = su;
      const [px, py] = X(P);
      const [sx, sy] = X(S);
      const [ax, ay] = X(A);
      const geo = [];
      // the three squares' outlines (the cable's one is the empty frame he fills)
      if (!st.bare) {
        geo.push(`<polygon points="${pts(su.sqC)}" class="ss-sq ss-sq--cable" data-ss-sq="C"/>`);
        geo.push(fillOf(su.sqC, st.poured));
      }
      for (const k of ['A', 'S']) {
        if (!st.show[k]) continue;
        const q = k === 'A' ? su.sqA : su.sqS;
        geo.push(`<polygon points="${pts(q)}" class="ss-sq" data-ss-sq="${k}"/>`);
        if (!st.done[k] && st.unroll[k] > 0) geo.push(tiles(q, st.unroll[k], st.unroll[k] >= 1 ? 'is-full' : ''));
      }
      // the cable's frame and the pieces lie UNDER the mast and its names
      if (st.bare) geo.push(buildSvg());
      // the mast, its station, the anchor, the cable
      geo.push(
        `<path d="M${px} ${py}L${sx} ${sy}" class="ss-mast"/><g transform="translate(${sx} ${sy})"><path d="M0 0v-18M-16 -18h32" stroke="${INK}" stroke-width="3"/><circle cx="-16" cy="-22" r="6" fill="${AMBER}" stroke="${INK}" stroke-width="2"/><circle cx="16" cy="-22" r="6" fill="${AMBER}" stroke="${INK}" stroke-width="2"/></g>`,
      );
      geo.push(`<path d="M${ax - 10} ${ay}l10 -14l10 14z" fill="${INK}"/>`);
      if (!st.cable) geo.push(`<path d="M${sx} ${sy}L${ax} ${ay}" class="ss-cable"/>`);
      else geo.push(cableOf(st.cable.L));
      // the right angle, the points' names, the sides' lengths
      if (su.right !== false) {
        const e1 = sub(X(add(P, mul(sub(A, P), 0.4 / len(sub(A, P))))), X(P));
        const e2 = sub(X(add(P, mul(sub(S, P), 0.4 / len(sub(S, P))))), X(P));
        geo.push(
          `<path d="M${px + e1[0]} ${py + e1[1]}l${e2[0]} ${e2[1]}l${-e1[0]} ${-e1[1]}" fill="none" stroke="${INK}" stroke-width="2"/>`,
        );
      }
      const mid = (p, q) => X(mul(add(p, q), 0.5));
      const [lax, lay2] = mid(P, A);
      const [lsx, lsy] = mid(P, S);
      const [lcx, lcy] = mid(S, A);
      geo.push(
        `<text x="${px - 14}" y="${py + 24}" class="ss-pt" data-tex="$P$"></text><text x="${sx - 26}" y="${sy - 8}" class="ss-pt" data-tex="$S$"></text><text x="${ax + 10}" y="${ay + 24}" class="ss-pt" data-tex="$A$"></text>`,
      );
      geo.push(`<text x="${lax}" y="${lay2 - 10}" text-anchor="middle" class="ss-tag">${st.labels.A}</text>`);
      geo.push(`<text x="${lsx + 12}" y="${lsy}" class="ss-tag">${st.labels.S}</text>`);
      // the cable's name: beside its middle — in the reverse, inside the triangle (its square's lines fill the other side)
      const [ltx, lty] = st.pg ? X(add(S, mul(sub(A, S), 0.7))) : [lcx + 14, lcy - 8];
      geo.push(
        `<text x="${st.pg ? ltx - 12 : ltx}" y="${lty}"${st.pg ? ' text-anchor="end"' : ''} class="ss-tag ss-tag--cable" data-ss-cable-tag>${st.labels.C}</text>`,
      );
      // what each square holds
      for (const k of ['A', 'S']) {
        if (!st.show[k] || st.unroll[k] < 1 || st.done[k]) continue;
        const q = k === 'A' ? su.sqA : su.sqS;
        const [cx, cy] = X(
          mul(
            q.reduce((s, p) => add(s, p), [0, 0]),
            0.25,
          ),
        );
        geo.push(
          `<text x="${cx}" y="${cy + 6}" text-anchor="middle" class="ss-count">${fr(k === 'A' ? su.areaA : su.areaS)}</text>`,
        );
      }
      const [ccx, ccy] = X(
        mul(
          su.sqC.reduce((s, p) => add(s, p), [0, 0]),
          0.25,
        ),
      );
      if (st.bare) {
        /* the cable's frame, its slots, the pieces: painted below */
      } else if (st.poured > 0)
        geo.push(
          `<text x="${ccx}" y="${ccy + 6}" text-anchor="middle" class="ss-count ss-count--cable" data-ss-poured="${st.poured}">${fr(st.poured)}</text>`,
        );
      // before the pour, the empty square asks its area (a metre grid would let him count it: not drawn)
      else
        geo.push(
          `<text x="${ccx}" y="${ccy + 8}" text-anchor="middle" class="ss-count ss-count--ask" data-ss-ask>? m²</text>`,
        );
      $('[data-ss-geo]').innerHTML = geo.join('');
      // the handles: a rolled mat on each side of the right angle, then each full mat
      const dyn = [];
      if (st.mode === 'unroll')
        for (const k of ['A', 'S']) {
          if (st.unroll[k] >= 1 || !st.show[k]) continue;
          const q = k === 'A' ? su.sqA : su.sqS;
          const [hx, hy] = handleOf(q, st.unroll[k]);
          dyn.push(
            `<g class="ss-roll" data-ss-roll="${k}"><rect x="${hx - 22}" y="${hy - 22}" width="44" height="44" rx="22"/><path d="M${hx - 8} ${hy}h16M${hx} ${hy - 8}v16" stroke="#fff" stroke-width="3"/></g>`,
          );
          if (st.hint && k === 'A') {
            const n = sub(q[3], q[0]);
            const [tx, ty] = X(add(mul(add(q[0], q[1]), 0.5), mul(n, 0.75)));
            dyn.push(
              `<path d="M${hx} ${hy}L${tx} ${ty}" stroke="${BLUE}" stroke-width="3" stroke-dasharray="6 6" class="ss-hintline"/><text x="${tx + 12}" y="${ty + 6}" class="ss-tag">déroule</text>`,
            );
          }
        }
      $('[data-ss-dyn]').innerHTML = dyn.join('');
      typeset(sh.svg);
    };

    // ───────────────────────── the cable's square, the pieces he lays ─────────────────────────
    const SIDE = () => len(sub(su.A, su.S));
    const TARGET = () => centroid(su.sqC);
    const pieceNow = (pc) => {
      if (pc.anim) return pc.anim.now;
      if (pc.slot !== null) return st.slots[pc.slot].pts;
      const d = st.drag?.kind === 'piece' && st.drag.pc === pc ? st.drag.d : [0, 0];
      return pc.pts.map((p) => add(p, d));
    };
    const buildSvg = () => {
      const out = [];
      const full = Boolean(st.pieces?.length) && st.pieces.every((pc) => pc.slot !== null);
      if (st.frame) {
        out.push(`<polygon points="${pts(su.sqC)}" class="ss-sq ss-sq--cable is-placed" data-ss-frame="placed"/>`);
        // its dividing lines only once both mats are built and cracked (owner, 2026-12-08: « do not divide until
        // building the 2 squares »): they draw in, `st.lines` from 0 to 1 (a dash along each outline)
        if (st.lines > 0)
          st.slots.forEach((sl, i) =>
            out.push(
              `<polygon points="${pts(sl.pts)}"${st.lines < 1 ? ` pathLength="1" style="stroke-dasharray: ${st.lines} 1"` : ''} class="ss-slot${st.flash === i ? ' is-no' : ''}" data-ss-slot="${i}"/>`,
            ),
          );
        // the empty square asks its area until the pieces fill it (they are laid over this label); no running total
        if (st.pg) {
          // the reverse: the cable's square is known, 10 × 10
          const top = su.sqC.reduce((m, p) => (p[1] > m[1] ? p : m));
          const [ax0, ay0] = X(add(top, [0, 0.6]));
          out.push(
            `<text x="${ax0}" y="${ay0}" text-anchor="middle" class="ss-count ss-count--cable" data-ss-area100>${fr(su.areaC)} m²</text>`,
          );
        }
        if (!full && st.ask) {
          const [cx, cy] = X(TARGET());
          out.push(
            `<text x="${cx}" y="${cy + 8}" text-anchor="middle" class="ss-count ss-count--ask" data-ss-ask>? m²</text>`,
          );
        }
      }
      if (st.pieces) {
        const placed = st.pieces.filter((pc) => pc.slot !== null);
        // the ORIGINALS stay on the legs (owner, 2026-12-08: « just a copy of them, so the student sees both of them at
        // the same time »): their cut lines draw in (`st.crack`); a piece whose copy is taken turns lighter, its
        // outline kept, so the source stays readable
        const moving = (pc) => Boolean(pc.anim) || (st.drag?.kind === 'piece' && st.drag.pc === pc);
        for (const pc of st.pieces) {
          const taken = pc.slot !== null || moving(pc);
          out.push(
            `<polygon points="${pts(pc.pts)}"${st.crack < 1 ? ` pathLength="1" style="stroke-dasharray: ${st.crack} 1"` : ''} class="ss-src${taken ? ' is-taken' : ''}" data-ss-src="${pc.id}"${taken ? ' data-ss-taken' : ''}/>`,
          );
        }
        // the COPIES he lifts off them: at rest an invisible handle over the original, under his hand, laid
        for (const pc of st.pieces)
          out.push(
            `<polygon points="${pts(pieceNow(pc))}" class="ss-piece${pc.slot !== null ? ' is-in' : moving(pc) ? ' is-drag' : ' is-rest'}" data-ss-piece="${pc.id}"/>`,
          );
        const sum = placed.reduce((t, pc) => t + areaOf(pc.pts), 0);
        const [tx, ty] = X(add(TARGET(), [0, SIDE() / 2 + 1.4]));
        if (st.pg) {
          // the reverse: once the cable's square's corners are filled, the hole remains
          if (full && st.hole) {
            const q = holeNow();
            const [hx, hy] = X(centroid(q));
            out.push(
              `<polygon points="${pts(q)}" class="ss-hole${st.hole.placed ? ' is-in' : ''}${st.drag?.kind === 'hole' ? ' is-drag' : ''}" data-ss-hole${st.hole.placed ? '="placed"' : ''}/>`,
            );
            if (!st.hole.placed && !st.hole.anim)
              out.push(
                `<text x="${hx}" y="${hy + 7}" text-anchor="middle" class="ss-tag ss-tag--cable" data-ss-hole-ask>${fr(su.areaC)} − ${fr(su.areaS)} = ?</text>`,
              );
          }
        } else if (full)
          out.push(
            `<text x="${tx}" y="${ty}" text-anchor="middle" class="ss-count ss-count--cable" data-ss-built="${sum}">${fr(su.areaS)} + ${fr(su.areaA)} = ${fr(sum)} m²</text>`,
          );
      }
      return out.join('');
    };
    /** A piece dropped: on the nearest slot that fits and is free it turns into place; else it springs back. */
    // a slot fits a piece of its shape; a slot of Perigal's dissection (its own `id`) only ITS piece: no turn
    const fitsKind = (pc, sl) => (sl.id ? sl.id === pc.id : sl.kind === pc.kind);
    /** The reverse's hole: where it is now (flying, under his hand, laid on [PA], or at the centre). */
    const holeNow = () => {
      const H0 = st.pg.hole;
      if (st.hole.anim) return st.hole.anim.now;
      if (st.hole.placed) return H0.map((p) => add(p, sub(centroid(su.sqA), centroid(H0))));
      const d = st.drag?.kind === 'hole' ? st.drag.d : [0, 0];
      return H0.map((p) => add(p, d));
    };
    /** The hole dropped: on [PA]'s dashed square it glides in and its 6 × 6 grid draws in; elsewhere it springs back. */
    const dropHole = (at) => {
      const from = holeNow();
      const onA = len(sub(at, centroid(su.sqA))) < 2.4;
      const to = onA ? st.pg.hole.map((p) => add(p, sub(centroid(su.sqA), centroid(st.pg.hole)))) : st.pg.hole;
      st.hole.anim = { now: from };
      let k = 0;
      const step = () => {
        k += 1;
        const t = Math.min(1, k / 8);
        st.hole.anim.now = from.map((p, j) => add(mul(p, 1 - t), mul(to[j], t)));
        paint();
        if (t < 1) ctx.later(step, 28);
        else {
          st.hole.anim = null;
          if (!onA) {
            ctx.sfx.bad();
            ctx.say(T.holeMiss);
            paint();
            return;
          }
          st.hole.placed = true;
          ctx.sfx.good();
          // the grid of its 36 carreaux draws in, row by row
          let r = 0;
          const rows = () => {
            r += 1;
            st.unroll.A = Math.min(1, r / 6);
            paint();
            if (r < 6) ctx.later(rows, 90);
            else onHole();
          };
          rows();
        }
      };
      step();
      return onA;
    };
    const dropPiece = (pc, at) => {
      // the magnet (kit2d `dropSnap`): a large catch, the nearest slot; another shape or a taken slot springs back
      const r = dropSnap(
        at,
        st.slots.map((sl) => ({ ...sl, c: centroid(sl.pts) })),
        { radius: 2.6, fits: (sl, i) => fitsKind(pc, sl) && !st.pieces.some((o) => o.slot === i) },
      );
      const near = r.slot === null ? null : { i: r.slot, sl: st.slots[r.slot] };
      if (!near) {
        ctx.say(T.pieceMiss);
        paint();
        return 'miss';
      }
      const taken = st.pieces.some((o) => o.slot === near.i);
      if (!fitsKind(pc, near.sl) || taken) {
        ctx.sfx.bad();
        st.flash = near.i;
        ctx.say(taken ? T.slotTaken : T.noFit);
        paint();
        ctx.later(() => {
          st.flash = null;
          paint();
        }, 650);
        return 'no';
      }
      const from = pieceNow(pc);
      const to = pc.kind === 'sq' ? ordered(near.sl.pts) : near.sl.pts;
      pc.slot = near.i;
      pc.anim = { now: from };
      let k = 0;
      const step = () => {
        k += 1;
        const t = Math.min(1, k / 7);
        pc.anim.now = from.map((p, j) => add(mul(p, 1 - t), mul(to[j], t)));
        paint();
        if (t < 1) ctx.later(step, 28);
        else {
          pc.anim = null;
          ctx.sfx.tap();
          paint();
          onLaid(pc);
        }
      };
      step();
      return 'ok';
    };

    /** A cable of HIS length `L`, unrolled from the top toward the anchor: too short (its end in the air), or longer
     * (the rest lies in a loop on the ground). */
    const cableOf = (L) => {
      const { S, A } = su;
      const real = len(sub(A, S));
      const [sx, sy] = X(S);
      const [ax, ay] = X(A);
      if (L < real - 0.05) {
        const e = X(add(S, mul(sub(A, S), L / real)));
        return `<path d="M${sx} ${sy}L${e[0]} ${e[1] + 6}" class="ss-cable ss-cable--his"/><circle cx="${e[0]}" cy="${e[1] + 6}" r="5" fill="${RED}"/><path d="M${e[0]} ${e[1] + 6}L${ax} ${ay}" class="ss-gap"/>`;
      }
      if (L > real + 0.05) {
        const extra = Math.min(2.2, L - real) * u;
        return `<path d="M${sx} ${sy}L${ax} ${ay}" class="ss-cable ss-cable--his"/><path d="M${ax} ${ay}c${extra * 0.6} -${extra * 0.5} ${extra} ${extra * 0.1} ${extra * 0.4} 8" class="ss-cable ss-cable--his ss-cable--loop"/>`;
      }
      return `<path d="M${sx} ${sy}L${ax} ${ay}" class="ss-cable ss-cable--ok"/>`;
    };

    // ───────────────────────── the gestures ─────────────────────────
    let onFull = () => {};
    let onHole = () => {};
    let onLaid = () => {};
    ctx.on(sh.svg, 'pointerdown', (e) => {
      if (!su) return;
      const [x, y] = sh.toSvg(e);
      const m = back(x, y);
      if (st.mode === 'unroll') {
        for (const k of ['A', 'S']) {
          if (st.unroll[k] >= 1 || !st.show[k]) continue;
          const q = k === 'A' ? su.sqA : su.sqS;
          const [hx, hy] = handleOf(q, st.unroll[k]);
          if (Math.hypot(x - hx, y - hy) < 34) {
            st.drag = { kind: 'unroll', k, q };
            st.hint = false;
          }
        }
      } else if (st.mode === 'build') {
        const pc = st.pieces.find((o) => o.slot === null && !o.anim && inside(pieceNow(o), m));
        if (pc) st.drag = { kind: 'piece', pc, from: m, d: [0, 0] };
      } else if (st.mode === 'hole' && st.hole && !st.hole.placed && !st.hole.anim) {
        if (inside(holeNow(), m)) st.drag = { kind: 'hole', from: m, d: [0, 0] };
      }
      if (st.drag) {
        sh.svg.setPointerCapture?.(e.pointerId);
        e.preventDefault();
        paint();
      }
    });
    ctx.on(sh.svg, 'pointermove', (e) => {
      const D = st.drag;
      if (!D) return;
      const [x, y] = sh.toSvg(e);
      const m = back(x, y);
      if (D.kind === 'unroll') {
        const [U, V, , Un] = D.q;
        const n = sub(Un, U);
        const side = len(n);
        const f = Math.max(0, Math.min(1, dot(sub(m, mul(add(U, V), 0.5)), n) / (side * side)));
        const rows = Math.floor(f * side + 0.15) / side;
        if (rows > st.unroll[D.k]) {
          st.unroll[D.k] = Math.min(1, rows);
          ctx.sfx.tap();
          paint();
        }
      } else {
        D.d = sub(m, D.from);
        paint();
      }
    });
    const up = () => {
      const D = st.drag;
      if (!D) return;
      st.drag = null;
      if (D.kind === 'unroll') {
        paint();
        if (st.unroll[D.k] >= 1) {
          ctx.sfx.good();
          onFull(D.k);
        }
        return;
      }
      if (D.kind === 'piece') {
        dropPiece(D.pc, centroid(D.pc.pts.map((p) => add(p, D.d))));
        return;
      }
      if (D.kind === 'hole') dropHole(centroid(st.pg.hole.map((p) => add(p, D.d))));
    };
    ctx.on(sh.svg, 'pointerup', up);
    ctx.on(sh.svg, 'pointercancel', up);
    // a test's handle (`e2e/science-stand.mjs`): a mat unrolled whole
    sh.view.ssUnroll = (k) => {
      if (st.mode !== 'unroll' || !st.show[k] || st.unroll[k] >= 1) return;
      ctx.touch?.(); // the walk's hand: his gesture
      st.unroll[k] = 1;
      paint();
      onFull(k);
    };
    // where a mat's roll must be pulled to, on the SCREEN: the walk drags it there with the real mouse
    sh.view.ssRollEnd = (k) => {
      const q = k === 'A' ? su.sqA : su.sqS;
      const [x, y] = X(add(mul(add(q[0], q[1]), 0.5), mul(sub(q[3], q[0]), 1.02)));
      const pt = sh.svg.createSVGPoint();
      pt.x = x;
      pt.y = y;
      const r = pt.matrixTransform(sh.svg.getScreenCTM());
      return [r.x, r.y];
    };
    // the cable's frame (laid from the start); a piece dropped on a slot
    sh.view.ssFrame = () => (st.frame ? { placed: st.frame.placed } : null);
    sh.view.ssPieces = () => (st.pieces ?? []).map((o) => ({ id: o.id, kind: o.kind, slot: o.slot }));
    sh.view.ssSlots = () => (st.slots ?? []).map((o) => o.kind);
    sh.view.ssMode = () => st.mode;
    const goals = (list) => sh.goals(list, 'Les haubans du club');

    /** Unroll both mats: `then()` when both are out. */
    const unrollBoth = (then) => {
      st.mode = 'unroll';
      paint();
      sh.setDock(question(ctx, T.unrollQ, T.unrollHow));
      onFull = () => {
        if (st.unroll.A >= 1 && st.unroll.S >= 1) {
          st.mode = 'idle';
          paint();
          then();
        } else ctx.say(T.oneMore);
      };
    };

    // ── VIVRE: the station — two mats, the cable's square on [SA] from the start, the mats cut, the square built ──
    const vivre = (next) => {
      const G1 = [
        { text: T.goalMats, done: false },
        { text: T.goalBuild, done: false },
      ];
      goals(G1);
      lay({ ...SET.station, room: true });
      ctx.say(T.hello);
      unrollBoth(() => {
        G1[0].done = true;
        goals(G1);
        ctx.sfx.good();
        st.mode = 'idle';
        sh.setDock();
        paint();
        // the cable's square lies on [SA] from the start, undivided: the mats crack first, then its lines draw in
        {
          ctx.afterVoice(() => {
            // the cut lines draw in ON the mats, which stay: the 36 in four triangles, the 9 whole
            st.pieces = piecesOf(su).map((o) => ({ ...o, slot: null, anim: null }));
            ctx.sfx.tap();
            let k = 0;
            const crack = () => {
              k += 1;
              st.crack = Math.min(1, k / 6);
              paint();
              if (k < 6) ctx.later(crack, 40);
            };
            crack();
            ctx.say(T.cut);
            ctx.afterVoice(() => {
              // only now the cable's square is divided: a centre square and four triangles, drawn in
              ctx.say(T.placed);
              let t = 0;
              const draw = () => {
                t += 1;
                st.lines = Math.min(1, t / 14);
                paint();
                if (t < 14) ctx.later(draw, 40);
                else {
                  st.mode = 'build';
                  sh.setDock(question(ctx, T.buildQ, T.buildHow));
                }
              };
              draw();
            });
            onLaid = () => {
              if (st.pieces.some((o) => o.slot === null)) return;
              st.mode = 'idle';
              G1[1].done = true;
              goals(G1);
              ctx.sfx.great();
              ctx.say(T.full, 'good');
              ctx.afterVoice(() => {
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.c2Q,
                    label: '$SA^2 =$',
                    unit: '',
                    id: 'ha-c2',
                    right: (v) => v === 45,
                    wrong: (v) =>
                      v === 9
                        ? { say: T.add9, family: 'add', nums: { a: 3, b: 6 } }
                        : v === 81
                          ? { say: T.leo81, family: 'sumsq', nums: { a: 3, b: 6 } }
                          : { say: T.c2Other(fr(v)) },
                  },
                  () => {
                    st.labels.C = 'SA² = 45';
                    paint();
                    askNumber(
                      ctx,
                      sh,
                      {
                        q: T.rootQ,
                        label: 'Écris la valeur exacte avec le symbole $\\sqrt{\\phantom{0}}$',
                        before: '$SA =$',
                        root: true,
                        unit: 'm',
                        id: 'ha-root',
                        right: (v) => v === 45,
                        wrong: (v) =>
                          v === 9 ? { say: T.leo9, family: 'add', nums: { a: 3, b: 6 } } : { say: T.rootOther(fr(v)) },
                      },
                      () => {
                        st.labels.C = `SA = ${rootSvg(45)} m`;
                        paint();
                        ctx.sfx.great();
                        ctx.say(T.thanks2, 'good');
                        ctx.afterVoice(next, 500);
                      },
                    );
                  },
                );
              }, 400);
            };
          }, 300);
        }
      });
    };
    // ── DIRE ──
    const dire = (next) => {
      ctx.say(T.dire);
      askChoice(
        ctx,
        sh,
        { q: T.direQ, id: 'ha-dire', list: SET.dire, key: 'pythagore', form: 'explain', nums: () => ({ a: 3, b: 6 }) },
        () => {
          ctx.say(T.named, 'good');
          ctx.afterVoice(next, 600);
        },
      );
    };
    // ── PRÉVOIR: 6 and 4 ──
    const prevoir = (next) => {
      goals(null);
      lay(SET.predict);
      st.show = { A: true, S: true };
      ctx.say(T.predict);
      sh.setDock(
        question(ctx, T.predictQ),
        sh.estimate(T.estimate, T.estimateChoices, 'ha-est', () => {
          ctx.say(T.estimated);
          askNumber(
            ctx,
            sh,
            {
              q: T.sqQ,
              label: '$SA^2 =$',
              unit: '',
              id: 'ha-sq',
              right: (v) => v === su.areaC,
              wrong: (v) =>
                v === 10
                  ? { say: T.add10, family: 'add', nums: { a: 6, b: 4 } }
                  : v === 100
                    ? { say: T.sumsq100, family: 'sumsq', nums: { a: 6, b: 4 } }
                    : { say: T.sqOther(fr(v)) },
              key: 'pythagore',
              form: 'predict',
              ev: ['pythagore', su.areaC],
            },
            () => {
              st.labels.C = `SA² = ${fr(su.areaC)}`;
              paint();
              ctx.say(T.sqOk, 'good');
              askNumber(
                ctx,
                sh,
                {
                  q: T.lenQ,
                  small: T.lenSmall,
                  label: '$SA \\approx$',
                  unit: 'm',
                  id: 'ha-len',
                  right: (v) => Math.round(v * 100) === SET.predict.tenth * 10,
                  wrong: (v) => {
                    st.cable = { L: v };
                    paint();
                    return Math.round(v * 100) % 10 !== 0 && Math.round(v * 10) === SET.predict.tenth
                      ? { say: T.lenHundredth(fr(v)) }
                      : { say: v < Math.sqrt(su.areaC) ? T.lenShort(fr(v)) : T.lenLong(fr(v)) };
                  },
                  ev: ['pythagore', SET.predict.tenth, 10],
                },
                (v) => {
                  st.cable = { L: v };
                  st.labels.C = `SA ≈ ${fr(v)} m`;
                  paint();
                  ctx.say(T.lenOk, 'good');
                  ctx.afterVoice(() => {
                    ctx.say(T.why);
                    askChoice(
                      ctx,
                      sh,
                      { q: T.whyQ, id: 'ha-why', list: SET.why, key: 'pythagore', form: 'explain' },
                      () => {
                        ctx.say(T.whyOk, 'good');
                        ctx.afterVoice(next, 500);
                      },
                    );
                  }, 400);
                },
              );
            },
          );
        }),
      );
    };
    /** A line set drawing in: `st[key]` from 0 to 1 in `n` frames, then `then()`. */
    const drawIn = (key, n, then) => {
      let t = 0;
      const step = () => {
        t += 1;
        st[key] = Math.min(1, t / n);
        paint();
        if (t < n) ctx.later(step, 40);
        else then();
      };
      step();
    };
    // ── VARIER 1: the reverse — the same dissection the other way (owner, 2026-12-08: « use the same technique of
    // dividing the square to build the small one »): Perigal's cut of the 64 mat, its four pieces TRANSLATED into the
    // corners of the cable's 100, the hole left at the centre dragged onto [PA] — a square of 36 ──
    const reverse = (next) => {
      lay(SET.reverse);
      st.bare = true;
      st.frame = { placed: true };
      st.ask = false;
      st.pg = perigalOf(su);
      st.slots = st.pg.slots;
      st.unroll.S = 1;
      st.labels.C = 'SA = 10 m';
      st.labels.A = 'PA = ?';
      st.mode = 'idle';
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(() => {
        // the cut lines draw ON the 64 mat, which stays
        st.pieces = st.pg.pieces.map((o) => ({ ...o, slot: null, anim: null }));
        ctx.sfx.tap();
        ctx.say(T.revCut);
        drawIn('crack', 6, () =>
          ctx.afterVoice(() => {
            ctx.say(T.revSlots);
            drawIn('lines', 14, () => {
              st.mode = 'build';
              sh.setDock(question(ctx, T.revBuildQ, T.revBuildHow));
            });
          }),
        );
      }, 300);
      onLaid = () => {
        if (st.pieces.some((o) => o.slot === null)) return;
        st.mode = 'hole';
        st.hole = { placed: false, anim: null };
        ctx.sfx.good();
        paint();
        ctx.say(T.holeSay, 'good');
        sh.setDock(question(ctx, T.holeQ, T.holeHow));
      };
      onHole = () => {
        st.mode = 'idle';
        sh.setDock();
        paint();
        ctx.say(T.holeDone, 'good');
        askNumber(
          ctx,
          sh,
          {
            q: T.revQ,
            label: '$PA =$',
            unit: 'm',
            id: 'ha-rev',
            right: (v) => v === 6,
            wrong: (v) =>
              v === 2
                ? { say: T.rev2, family: 'add', nums: { a: 8, c: 10 } }
                : v === 36
                  ? { say: T.rev36 }
                  : Math.abs(v - Math.sqrt(164)) < 0.2
                    ? { say: T.rev164(fr(v)), family: 'sub', nums: { a: 8, b: 10 } }
                    : { say: T.revOther(fr(v)) },
            key: 'pythagore',
            form: 'reverse',
            ev: ['pythagore', 6],
          },
          () => {
            st.labels.A = 'PA = 6 m';
            paint();
            ctx.say(T.revOk, 'good');
            ctx.afterVoice(next, 500);
          },
        );
      };
    };
    // ── VARIER 2: the trap — a leaning pole ──
    const trap = (next) => {
      lay({ ...SET.lean, right: false });
      su.right = false;
      st.unroll = { A: 1, S: 1 };
      st.done = { A: true, S: true };
      st.poured = su.areaA + su.areaS;
      st.labels.C = '?';
      paint();
      ctx.say(T.trap);
      askChoice(ctx, sh, { q: T.trapQ, id: 'ha-trap', list: SET.trap, key: 'pythagore', form: 'decide' }, () => {
        ctx.say(T.trapOk, 'good');
        ctx.afterVoice(next, 500);
      });
    };
    // ── VARIER 3: Léo's copy ──
    const leo = (next) => {
      lay(SET.station);
      st.unroll = { A: 1, S: 1 };
      st.done = { A: true, S: true };
      st.poured = su.areaC;
      st.labels.C = '?';
      paint();
      $('[data-ss-note]').innerHTML =
        `<g transform="translate(560 40) rotate(2)" data-ss-leo><rect width="360" height="110" rx="6" fill="#fffbe6" stroke="#e5d58c" stroke-width="2"/>
        <text x="16" y="28" class="ss-note-h">La copie de Léo</text><text x="16" y="74" class="ss-note" data-tex="$SA = \\sqrt{3^2 + 6^2} = 3 + 6 = 9$ m"></text></g>`;
      typeset(sh.svg);
      ctx.say(T.leo);
      askChoice(ctx, sh, { q: T.leoQ, id: 'ha-leo', list: SET.leo, key: 'pythagore', form: 'read' }, () => {
        ctx.say(T.leoFix);
        askNumber(
          ctx,
          sh,
          {
            q: T.leoFixQ,
            label: 'Écris la valeur exacte avec le symbole $\\sqrt{\\phantom{0}}$',
            before: '$SA =$',
            root: true,
            unit: 'm',
            id: 'ha-leo-fix',
            right: (v) => v === 45,
            wrong: (v) =>
              v === 9
                ? { say: T.leo9, family: 'add', nums: { a: 3, b: 6 } }
                : v === 81
                  ? { say: T.leo81, family: 'sumsq', nums: { a: 3, b: 6 } }
                  : { say: T.leoOther(fr(v)) },
          },
          () => {
            $('[data-ss-note]').innerHTML = '';
            st.labels.C = `SA = ${rootSvg(45)} m`;
            paint();
            ctx.say(T.leoOk, 'good');
            ctx.afterVoice(next, 500);
          },
        );
      });
    };
    // ── ARRONDIR: a short beat, not a place (owner, 2026-12-08: rounding does not « need a full stage »). The
    // calculator shows the start of √45; he writes it to the tenth, then to the hundredth, where cutting the digits
    // goes wrong. ──
    const R = SET.round;
    const arrondir = (next) => {
      $('[data-ss-note]').innerHTML =
        `<g transform="translate(600 40)" data-ss-calc><rect width="300" height="96" rx="16" fill="#eef2fb" stroke="${BLUE}" stroke-width="2.5"/><rect x="14" y="14" width="272" height="52" rx="8" fill="#cfe8d8"/>
        <text x="272" y="50" text-anchor="end" class="ss-lcd">√45 = ${R.calc}</text><text x="150" y="86" text-anchor="middle" class="ss-small">la calculatrice</text></g>`;
      typeset(sh.svg);
      ctx.say(T.round);
      const step = (o, form, then) =>
        askNumber(
          ctx,
          sh,
          {
            q: o.q,
            label: o.label,
            before: '$SA \\approx$',
            unit: 'm',
            id: o.id,
            right: (v) => Math.round(v * 100) === o.right,
            wrong: (v) => {
              const c = Math.round(v * 100);
              if (c === o.cut) return { say: T.roundCut(fr(v)), family: 'cut' };
              if (o.digits === 1 && c % 10 !== 0) return { say: T.roundDigits1(fr(v)) };
              if (o.digits === 2 && c % 10 === 0) return { say: T.roundDigits2(fr(v)) };
              return { say: T.roundFar(fr(v)) };
            },
            key: 'precision',
            form,
            ev: ['precision', o.right / 100, 100],
          },
          then,
        );
      step(R.tenth, 'choose', () => {
        ctx.say(T.roundTenthOk, 'good');
        ctx.afterVoice(
          () =>
            step(R.hundredth, 'decide', () => {
              ctx.say(T.roundOk, 'good');
              ctx.afterVoice(() => {
                $('[data-ss-note]').innerHTML = '';
                next();
              }, 500);
            }),
          300,
        );
      });
    };
    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, SET.copy, (first) => {
        if (first) {
          ctx.learn.ok('pythagore', 'write');
          ctx.learn.ok('precision', 'write'); // its last line: « au dixième près »
        }
        ctx.windowOf('pythagore', () => ctx.windowOf('precision', () => ctx.finish()));
      });
    };

    // Zéro and Inès stand in the courtyard's free corner (left of the mast, under the ground line)
    const people = sh.view.querySelector('[data-k2-scene-box]');
    people.insertAdjacentHTML(
      'beforeend',
      `<svg class="ss-people" viewBox="0 0 ${W} ${H}" aria-hidden="true">${zeroSvg(70, 690, 0.9)}${inesSvg(150, 690, 'Inès')}</svg>`,
    );
    beats([vivre, dire, prevoir, reverse, trap, leo, arrondir, ecrire]).start();
  },
};
