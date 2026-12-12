/**
 * « Le club d'agility » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the story's own things moved by hand. The window's `lab` carries its kind (`{ kind,
 * first }`, the story's): 'cotes' — the wedge whose angle's arc goes from A to C (or that is laid on its long side: the
 * table), its sides renamed live; 'rapports' — the palissade's board raised by its top, a prop slid along the ground,
 * the three quotients of the small triangle and of the whole board written side by side; 'choisir' — the chalet's
 * stairs, a side tapped « connu » or « cherché », the angle's arc at the foot or at the top, the quotient that holds
 * both lit; 'longueur' — a ramp of the passerelle, its angle and its known length typed, the calculation written as the
 * phone does it and the piece drawn at its length (the other operation can be forced). A bench only shows: it never
 * marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { FN, QUOT, deg, phoneValue, quotientOf, round, solveLength, tenth, texN, txt } from './field';

const VIEW = [720, 400];
const BLUE = '#3b6cf6';
const GREEN = '#1f9e63';
const ORANGE = '#ee8320';
const INK = '#16203d';
const ROLE = { hyp: ['hypoténuse', BLUE], adj: ['adjacent', GREEN], opp: ['opposé', ORANGE] };
const f1 = (x) => Math.round(x * 10) / 10;
const seg = (P, Q, colour, w = 7, extra = '') =>
  `<line x1="${f1(P[0])}" y1="${f1(P[1])}" x2="${f1(Q[0])}" y2="${f1(Q[1])}" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const hit = (P, Q, press) =>
  `<line data-press="${press}" x1="${f1(P[0])}" y1="${f1(P[1])}" x2="${f1(Q[0])}" y2="${f1(Q[1])}" stroke="transparent" stroke-width="34" style="cursor:pointer"/>`;
const unitV = (v) => {
  const n = Math.hypot(v[0], v[1]);
  return [v[0] / n, v[1] / n];
};
/** The arc of the angle at V between P and Q. */
const arc = (V, P, Q, r, colour = INK) => {
  const a = unitV([P[0] - V[0], P[1] - V[1]]);
  const b = unitV([Q[0] - V[0], Q[1] - V[1]]);
  const cross = a[0] * b[1] - a[1] * b[0];
  return `<path d="M${f1(V[0] + a[0] * r)} ${f1(V[1] + a[1] * r)} A${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${f1(V[0] + b[0] * r)} ${f1(V[1] + b[1] * r)}" fill="none" stroke="${colour}" stroke-width="3"/>`;
};
const square = (R, P, Q, s = 16) => {
  const u = unitV([P[0] - R[0], P[1] - R[1]]);
  const v = unitV([Q[0] - R[0], Q[1] - R[1]]);
  return `<path d="M${f1(R[0] + u[0] * s)} ${f1(R[1] + u[1] * s)} l${f1(v[0] * s)} ${f1(v[1] * s)} l${f1(-u[0] * s)} ${f1(-u[1] * s)}" fill="none" stroke="${INK}" stroke-width="2"/>`;
};
/** A point `d` px from the middle of [P, Q], away from G. */
const beside = (P, Q, G, d) => {
  const M = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
  const n = unitV([-(Q[1] - P[1]), Q[0] - P[0]]);
  const s = (G[0] - M[0]) * n[0] + (G[1] - M[1]) * n[1] > 0 ? -1 : 1;
  return [M[0] + n[0] * s * d, M[1] + n[1] * s * d];
};
const mid3 = (A, B, C) => [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
const letter = (V, G, name) => {
  const u = unitV([V[0] - G[0], V[1] - G[1]]);
  return textSvg(f1(V[0] + u[0] * 24), f1(V[1] + u[1] * 24 + 7), name, { size: 20 });
};
const ANGLE = { A: '\\widehat{BAC}', C: '\\widehat{BCA}' };

/** The roles of AB, BC, AC in the triangle ABC right-angled at B, for the angle at `at` (PURE). */
export function rolesAt(at) {
  return at === 'A' ? { AC: 'hyp', AB: 'adj', BC: 'opp' } : { AC: 'hyp', BC: 'adj', AB: 'opp' };
}

// ───────────────────────── 'cotes': the wedge, its angle at A or at C ─────────────────────────

/** The wedge's corners (PURE): on its right angle (B on the ground, C above), or laid on its long side (`table`). */
export function wedgeOf({ AB, BC, table }) {
  const AC = Math.hypot(AB, BC);
  if (!table) {
    const k = Math.min(3, 560 / AB, 300 / BC);
    const x0 = 360 - (AB * k) / 2;
    const y0 = 360;
    return { k, A: [x0, y0], B: [x0 + AB * k, y0], C: [x0 + AB * k, y0 - BC * k] };
  }
  const k = Math.min(3, 600 / AC, 300 / ((AB * BC) / AC));
  const x0 = 360 - (AC * k) / 2;
  const y0 = 360;
  const foot = (AB * AB) / AC;
  return { k, A: [x0, y0], C: [x0 + AC * k, y0], B: [x0 + foot * k, y0 - ((AB * BC) / AC) * k] };
}

function cotesBench([AB0, BC0] = [80, 60]) {
  return {
    tag: 'Déplace l’arc de l’angle, change la cale',
    first: { AB: AB0, BC: BC0, at: 'A', table: false },
    vars: [
      { id: 'AB', before: '$AB$', after: 'cm', min: 20, max: 150, size: 3, hook: 'data-ag-lab-ab' },
      { id: 'BC', before: '$BC$', after: 'cm', min: 20, max: 150, size: 3, hook: 'data-ag-lab-bc' },
    ],
    cases: [
      { label: 'angle en $A$', set: { at: 'A', table: false } },
      { label: 'angle en $C$', set: { at: 'C', table: false } },
      { label: 'le piège : l’hypoténuse au sol', set: { table: true } },
    ],
    quests: [
      { ask: 'Fais que $[AB]$ soit le côté opposé.', ok: (v) => v.at === 'C' },
      { ask: 'Fais que le côté adjacent mesure 50 cm.', ok: (v) => (v.at === 'A' ? v.AB : v.BC) === 50 },
    ],
    view: VIEW,
    press: { at: (v, a) => ({ at: a }), flip: (v) => ({ table: !v.table }) },
    drag: {
      arc: ([x, y], v) => {
        const g = wedgeOf(v);
        return { at: Math.hypot(x - g.A[0], y - g.A[1]) <= Math.hypot(x - g.C[0], y - g.C[1]) ? 'A' : 'C' };
      },
    },
    draw: (v) => {
      const g = wedgeOf(v);
      const { A, B, C } = g;
      const G = mid3(A, B, C);
      const R = rolesAt(v.at);
      const AC = Math.hypot(v.AB, v.BC);
      const P = { AB: [A, B], BC: [B, C], AC: [A, C] };
      const len = { AB: v.AB, BC: v.BC, AC };
      let svg = `<line x1="20" y1="361" x2="700" y2="361" stroke="#cfd8c4" stroke-width="3"/>`;
      svg += `<polygon points="${A.join(',')} ${B.join(',')} ${C.join(',')}" fill="#f3e2c4"/>`;
      for (const s of ['AB', 'BC', 'AC']) {
        const [name, colour] = ROLE[R[s]];
        svg += seg(P[s][0], P[s][1], colour);
        const t = beside(P[s][0], P[s][1], G, s === 'AC' && v.table ? 26 : 30);
        svg += textSvg(f1(t[0]), f1(t[1] + 6), `${name} · ${txt(round(len[s], 1), 1)} cm`, { size: 17 });
      }
      svg += square(B, A, C);
      const V = v.at === 'A' ? A : C;
      const O = v.at === 'A' ? C : A;
      svg += arc(V, B, O, 46, INK);
      const u = unitV([G[0] - V[0], G[1] - V[1]]);
      svg += gripSvg('arc', f1(V[0] + u[0] * 70), f1(V[1] + u[1] * 70), 'xy');
      svg += `<circle data-press="at:A" cx="${f1(A[0])}" cy="${f1(A[1])}" r="18" fill="transparent" style="cursor:pointer"/>`;
      svg += `<circle data-press="at:C" cx="${f1(C[0])}" cy="${f1(C[1])}" r="18" fill="transparent" style="cursor:pointer"/>`;
      svg += letter(A, G, 'A') + letter(B, G, 'B') + letter(C, G, 'C');
      svg += `<g data-press="flip" transform="translate(560 20)" style="cursor:pointer"><rect width="150" height="40" rx="12" fill="${BLUE}"/>${textSvg(75, 26, v.table ? 'Remettre debout' : 'Coucher la cale', { size: 17, cls: 'is-white' })}</g>`;
      const a = ANGLE[v.at];
      const name = (r) => Object.keys(R).find((s) => R[s] === r);
      return {
        formula: `$${a}$ : $[${name('adj')}]$ adjacent, $[${name('opp')}]$ opposé, $[AC]$ hypoténuse`,
        tone: 'ok',
        svg,
        lines: [
          `$[AC]$ est en face de l’angle droit : l’hypoténuse${v.table ? ', même posée au sol' : ''}.`,
          `$[${name('adj')}]$ touche l’angle $${a}$ : le côté adjacent.`,
          `$[${name('opp')}]$ est en face de $${a}$ : le côté opposé.`,
          `$AC = \\sqrt{AB^2 + BC^2} \\approx ${texN(round(AC, 1), 1)}$ cm`,
        ],
      };
    },
  };
}

// ───────────────────────── 'rapports': the palissade, a prop under its board ─────────────────────────

/** The palissade at 0,95 px a cm: its foot A at (60, 370), the ground 200 cm. */
const PL = { k: 0.95, A: [60, 370], ground: 200 };
/** The board's height for a whole number of degrees (PURE). */
export const heightAt = (d) => round(PL.ground * FN.tan(d), 1);
/** The three quotients of a triangle of ground g and height h (PURE). */
export function quotientsOf(g, h) {
  const b = Math.hypot(g, h);
  return { b, cos: g / b, sin: h / b, tan: h / g };
}

function rapportsBench([h0, g0] = [150, 120]) {
  return {
    tag: 'Lève la planche par le haut, glisse l’étai',
    first: { h: h0, g: g0 },
    vars: [
      { id: 'h', before: 'hauteur', after: 'cm', min: 20, max: 346, digits: 1, size: 5, hook: 'data-ag-lab-h' },
      { id: 'g', before: 'étai à', after: 'cm', min: 10, max: 190, size: 3, hook: 'data-ag-lab-g' },
    ],
    cases: [
      { label: '3, 4, 5', set: { h: 150, g: 120 } },
      { label: '45°', set: { h: 200 } },
      { label: 'le piège : doubler la hauteur', set: (v) => ({ h: clamp(round(v.h * 2, 1), 20, 346) }) },
    ],
    quests: [
      {
        ask: 'Règle la palissade pour que $\\sin = 0{,}5$.',
        ok: (v) => Math.abs(quotientsOf(200, v.h).sin - 0.5) < 5e-4,
      },
      { ask: 'Règle la palissade pour que $\\tan = 1$.', ok: (v) => Math.abs(v.h - 200) < 0.05 },
    ],
    view: VIEW,
    drag: {
      top: ([, y]) => {
        const d = clamp(Math.round(deg(Math.atan((PL.A[1] - y) / PL.k / PL.ground))), 10, 60);
        return { h: heightAt(d) };
      },
      prop: ([x]) => ({ g: clamp(Math.round((x - PL.A[0]) / PL.k / 10) * 10, 10, 190) }),
    },
    draw: (v) => {
      const { k, A } = PL;
      const big = quotientsOf(PL.ground, v.h);
      const ph = (v.g * v.h) / PL.ground;
      const small = quotientsOf(v.g, ph);
      const T = [A[0] + PL.ground * k, A[1] - v.h * k];
      const F = [A[0] + PL.ground * k, A[1]];
      const pf = [A[0] + v.g * k, A[1]];
      const pt = [pf[0], A[1] - ph * k];
      let svg = `<line x1="20" y1="${A[1] + 1}" x2="330" y2="${A[1] + 1}" stroke="#cfd8c4" stroke-width="3"/>`;
      svg += `<polygon points="${A.join(',')} ${F.join(',')} ${T.join(',')}" fill="#f3e2c4"/>`;
      svg += seg(A, F, GREEN, 5) + seg(F, T, ORANGE, 5) + seg(A, T, BLUE, 7);
      svg += square(F, A, T, 12) + square(pf, A, pt, 10);
      svg += `<g data-drag="prop" style="cursor:ew-resize">${seg(pf, pt, '#8a5f2b', 6)}<line x1="${f1(pf[0])}" y1="${f1(pf[1])}" x2="${f1(pt[0])}" y2="${f1(pt[1])}" stroke="transparent" stroke-width="40"/></g>`;
      svg += gripSvg('prop', f1(pf[0]), A[1] + 14, 'x');
      svg += gripSvg('top', f1(T[0]), f1(T[1]), 'y');
      svg += arc(A, F, T, 40);
      svg += textSvg(f1(A[0] + (PL.ground * k) / 2), A[1] + 22, '200 cm', { size: 17 });
      svg += textSvg(f1(T[0] + 40), f1((T[1] + A[1]) / 2), `${txt(v.h, 1)} cm`, { size: 17, anchor: 'start' });
      svg += textSvg(f1(pf[0] - 6), f1(pt[1] - 12), `${txt(round(ph, 1), 1)} cm`, { size: 17, anchor: 'end' });
      // the notebook: the small triangle and the whole board, side by side
      const col = (x, title, q, g, h) => {
        let out = textSvg(x, 46, title, { size: 17 });
        const rows = [
          ['cos', `${txt(round(g, 1), 1)} / ${txt(round(q.b, 1), 1)}`, q.cos],
          ['sin', `${txt(round(h, 1), 1)} / ${txt(round(q.b, 1), 1)}`, q.sin],
          ['tan', `${txt(round(h, 1), 1)} / ${txt(round(g, 1), 1)}`, q.tan],
        ];
        rows.forEach(([n, fr, val], i) => {
          out += textSvg(x, 100 + i * 92, `${n} = ${fr}`, { size: 17, weight: 700 });
          out += textSvg(x, 128 + i * 92, `≈ ${txt(round(val, 3), 3)}`, { size: 19 });
        });
        return out;
      };
      svg += `<rect x="390" y="20" width="320" height="300" rx="14" fill="#fbfcff" stroke="#dbe2f0" stroke-width="2"/>`;
      svg += col(470, 'sous l’étai', small, v.g, ph) + col(630, 'la palissade', big, PL.ground, v.h);
      const angle = deg(Math.atan(v.h / PL.ground));
      return {
        formula: `$\\cos = \\dfrac{\\text{adj.}}{\\text{hyp.}} \\approx ${texN(round(big.cos, 3), 3)} \\quad \\sin = \\dfrac{\\text{opp.}}{\\text{hyp.}} \\approx ${texN(round(big.sin, 3), 3)} \\quad \\tan = \\dfrac{\\text{opp.}}{\\text{adj.}} \\approx ${texN(round(big.tan, 3), 3)}$`,
        tone: 'ok',
        svg,
        lines: [
          `L’angle au sol mesure environ ${txt(Math.round(angle), 0)}°.`,
          'Sous l’étai ou sur toute la palissade : les mêmes quotients.',
          'Un autre angle (la planche levée) : d’autres quotients.',
          'Le cosinus et le sinus restent plus petits que 1.',
        ],
      };
    },
  };
}

// ───────────────────────── 'choisir': the stairs, a side known, a side wanted ─────────────────────────

/** The stairs at 1,4 px a cm: 300 cm of handrail at 30°. A the foot, B under the top, C the top. */
const ST = (() => {
  const k = 1.4;
  const A = [120, 320];
  const run = 300 * FN.cos(30);
  const B = [A[0] + run * k, A[1]];
  return { A, B, C: [B[0], A[1] - 150 * k] };
})();
/** Tapping a side (PURE): the third side becomes « cherché »; the wanted or known side swaps the two. */
export const tapSide = (v, s) =>
  s === v.wanted || s === v.known ? { known: v.wanted, wanted: v.known } : { wanted: s };

function choisirBench() {
  return {
    tag: 'Touche un côté, change d’angle',
    first: { at: 'A', known: 'AC', wanted: 'BC' },
    cases: [
      { label: 'main courante connue, hauteur cherchée', set: { at: 'A', known: 'AC', wanted: 'BC' } },
      { label: 'course connue, hauteur cherchée', set: { at: 'A', known: 'AB', wanted: 'BC' } },
      { label: 'le piège : l’angle d’en haut', set: { at: 'C', known: 'AB', wanted: 'BC' } },
    ],
    quests: [
      {
        ask: 'Trouve une situation où la tangente sert, avec l’angle d’en haut.',
        ok: (v) => v.at === 'C' && quotientOf(rolesAt('C')[v.known], rolesAt('C')[v.wanted]) === 'tan',
      },
      {
        ask: 'Fais servir le cosinus avec l’angle du bas.',
        ok: (v) => v.at === 'A' && quotientOf(rolesAt('A')[v.known], rolesAt('A')[v.wanted]) === 'cos',
      },
    ],
    view: VIEW,
    press: { side: (v, s) => tapSide(v, s), at: (v, a) => ({ at: a }) },
    draw: (v) => {
      const { A, B, C } = ST;
      const G = mid3(A, B, C);
      const R = rolesAt(v.at);
      const P = { AB: [A, B], BC: [B, C], AC: [A, C] };
      const NAME = { AB: 'la course', BC: 'la hauteur', AC: 'la main courante' };
      let svg = `<polygon points="${A.join(',')} ${B.join(',')} ${C.join(',')}" fill="#efe3cc"/>`;
      // the steps
      for (let i = 1; i < 6; i += 1) {
        const x = A[0] + ((B[0] - A[0]) * i) / 6;
        const y = A[1] - ((A[1] - C[1]) * i) / 6;
        svg += `<path d="M${f1(x)} ${f1(y)}V${f1(y + (A[1] - C[1]) / 6)}" stroke="#d8c6a4" stroke-width="2"/>`;
      }
      for (const s of ['AB', 'BC', 'AC']) {
        const mark = s === v.known ? 'connu' : s === v.wanted ? 'cherché' : '';
        const colour = mark ? ROLE[R[s]][1] : '#b9c1d3';
        svg += seg(P[s][0], P[s][1], colour, mark ? 8 : 5, mark ? '' : 'stroke-dasharray="10 8"');
        svg += hit(P[s][0], P[s][1], `side:${s}`);
        const t = beside(P[s][0], P[s][1], G, s === 'AB' ? 30 : 44);
        svg += textSvg(f1(t[0]), f1(t[1]), `${NAME[s]} · ${ROLE[R[s]][0]}`, { size: 17 });
        if (mark)
          svg += textSvg(f1(t[0]), f1(t[1] + 20), mark === 'connu' ? '📏 connu' : '? cherché', {
            size: 17,
            cls: mark === 'connu' ? 'is-ok' : '',
          });
      }
      svg += square(B, A, C, 14);
      const V = v.at === 'A' ? A : C;
      svg += arc(V, B, v.at === 'A' ? C : A, 44);
      svg += `<circle data-press="at:A" cx="${A[0]}" cy="${A[1]}" r="26" fill="${v.at === 'A' ? '#fff3c4' : 'transparent'}" stroke="${v.at === 'A' ? ORANGE : 'none'}" stroke-width="2" style="cursor:pointer"/>`;
      svg += `<circle data-press="at:C" cx="${f1(C[0])}" cy="${f1(C[1])}" r="26" fill="${v.at === 'C' ? '#fff3c4' : 'transparent'}" stroke="${v.at === 'C' ? ORANGE : 'none'}" stroke-width="2" style="cursor:pointer"/>`;
      svg += letter(A, G, 'A') + letter(B, G, 'B') + letter(C, G, 'C');
      const q = quotientOf(R[v.known], R[v.wanted]);
      const sideOf = (role) => Object.keys(R).find((s) => R[s] === role);
      ['cos', 'sin', 'tan'].forEach((n, i) => {
        const lit = n === q;
        svg += `<g transform="translate(${510 + i * 66} 336)"><rect width="60" height="44" rx="10" fill="${lit ? '#fff3c4' : '#f4f6fc'}" stroke="${lit ? ORANGE : '#cfd6e6'}" stroke-width="${lit ? 3 : 1.5}"/>${textSvg(30, 29, n, { size: 18, cls: lit ? '' : 'is-soft' })}</g>`;
      });
      const third = sideOf(['hyp', 'adj', 'opp'].find((r) => r !== R[v.known] && r !== R[v.wanted]));
      const a = ANGLE[v.at];
      return {
        formula: `$\\${q} ${a} = \\dfrac{${sideOf(QUOT[q][0])}}{${sideOf(QUOT[q][1])}}$`,
        tone: 'ok',
        svg,
        lines: [
          `Pour $${a}$ : $[${v.known}]$ connu est ${ROLE[R[v.known]][0] === 'hypoténuse' ? 'l’hypoténuse' : `le côté ${ROLE[R[v.known]][0]}`}, $[${v.wanted}]$ cherché est ${ROLE[R[v.wanted]][0] === 'hypoténuse' ? 'l’hypoténuse' : `le côté ${ROLE[R[v.wanted]][0]}`}.`,
          `Le quotient qui contient les deux : ${{ cos: 'le cosinus', sin: 'le sinus', tan: 'la tangente' }[q]}.`,
          `$[${third}]$, ni connu ni cherché, reste de côté.`,
        ],
      };
    },
  };
}

// ───────────────────────── 'longueur': the saw, a piece to cut ─────────────────────────

/** The ramp's triangle drawn inside 640 × 300 (PURE): A the foot (the angle), B the right angle, C the top. */
export function rampOf({ angle, len, known }) {
  const s = {
    hyp: known === 'hyp' ? len : known === 'opp' ? len / FN.sin(angle) : len / FN.cos(angle),
  };
  s.adj = s.hyp * FN.cos(angle);
  s.opp = s.hyp * FN.sin(angle);
  const k = Math.min(3, 600 / s.adj, 250 / s.opp);
  const A = [60, 300];
  const B = [A[0] + s.adj * k, A[1]];
  return { k, s, A, B, C: [B[0], A[1] - s.opp * k] };
}
const SIDE = { adj: 'AB', opp: 'BC', hyp: 'AC' };
/** What the bench calculates (PURE): the rule's operation, or the other one when forced. */
export function cutOf({ angle, len, known, wanted, force }) {
  const r = solveLength(angle, known, len, wanted);
  const op = force ? (r.op === '×' ? '÷' : '×') : r.op;
  return { fn: r.fn, op, value: phoneValue(len, op, r.fn, angle), right: r.op };
}
const tapRole = (v, r) => (r === v.wanted || r === v.known ? { known: v.wanted, wanted: v.known } : { wanted: r });

function longueurBench([angle0, len0] = [20, 160]) {
  return {
    tag: 'Règle la rampe, touche les côtés',
    first: { angle: angle0, len: len0, known: 'hyp', wanted: 'opp', force: false },
    vars: [
      { id: 'angle', before: 'angle', after: '°', min: 5, max: 60, size: 2, hook: 'data-ag-lab-angle' },
      { id: 'len', before: 'connu', after: 'cm', min: 10, max: 250, size: 3, hook: 'data-ag-lab-len' },
    ],
    cases: [
      { label: '× sinus', set: { angle: 20, len: 160, known: 'hyp', wanted: 'opp', force: false } },
      { label: '÷ sinus', set: { angle: 19, len: 60, known: 'opp', wanted: 'hyp', force: false } },
      { label: '÷ cosinus', set: { angle: 22, len: 120, known: 'adj', wanted: 'hyp', force: false } },
      {
        label: 'le piège : multiplier au lieu de diviser',
        set: { angle: 19, len: 60, known: 'opp', wanted: 'hyp', force: true },
      },
    ],
    quests: [
      {
        ask: 'Trouve l’angle pour lequel la planche mesure deux fois la hauteur.',
        ok: (v) => v.known === 'opp' && v.wanted === 'hyp' && !v.force && Math.abs(cutOf(v).value - 2 * v.len) < 0.05,
      },
    ],
    view: VIEW,
    press: { side: (v, r) => tapRole(v, r), force: (v) => ({ force: !v.force }) },
    draw: (v) => {
      const g = rampOf(v);
      const { A, B, C } = g;
      const G = mid3(A, B, C);
      const c = cutOf(v);
      const P = { adj: [A, B], opp: [B, C], hyp: [A, C] };
      let svg = `<line x1="20" y1="301" x2="700" y2="301" stroke="#cfd8c4" stroke-width="3"/>`;
      svg += `<polygon points="${A.join(',')} ${B.join(',')} ${C.join(',')}" fill="#f3e2c4"/>`;
      for (const r of ['adj', 'opp', 'hyp']) {
        const mark = r === v.known ? 'known' : r === v.wanted ? 'wanted' : '';
        svg += seg(
          P[r][0],
          P[r][1],
          mark ? ROLE[r][1] : '#b9c1d3',
          mark ? 8 : 4,
          mark === 'wanted' ? 'stroke-dasharray="12 8"' : '',
        );
        svg += hit(P[r][0], P[r][1], `side:${r}`);
        const t = beside(P[r][0], P[r][1], G, r === 'adj' ? 26 : 34);
        const say =
          mark === 'known' ? `${SIDE[r]} = ${txt(v.len, 1)} cm` : mark === 'wanted' ? `${SIDE[r]} = ?` : SIDE[r];
        svg += textSvg(f1(t[0]), f1(t[1] + 6), say, { size: 17, anchor: r === 'opp' ? 'start' : 'middle' });
      }
      svg += square(B, A, C, 14) + arc(A, B, C, 50);
      svg += textSvg(A[0] + 58, A[1] - 10, `${v.angle}°`, { size: 17, anchor: 'start' });
      svg += letter(A, G, 'A') + letter(B, G, 'B') + letter(C, G, 'C');
      // the piece cut at HIS length, on the same scale, under the ramp
      const value = tenth(c.value);
      const w = Math.min(640, value * g.k);
      const short = v.wanted === 'hyp' && value <= v.len;
      svg += `<rect x="60" y="352" width="${f1(w)}" height="16" rx="4" fill="${short ? '#f6c5cf' : '#e9c98f'}" stroke="#8a5f2b" stroke-width="1.5"/>`;
      svg += textSvg(60, 392, `la pièce : ${txt(value, 1)} cm`, {
        size: 17,
        anchor: 'start',
      });
      svg += `<g data-press="force" transform="translate(540 20)" style="cursor:pointer"><rect width="170" height="40" rx="12" fill="${v.force ? ORANGE : BLUE}"/>${textSvg(85, 26, v.force ? `forcer : ${c.op}` : `échanger × / ÷`, { size: 17, cls: 'is-white' })}</g>`;
      const name = SIDE[v.wanted];
      const lines = [
        c.right === '×'
          ? `$${name}$ est en haut du quotient : on multiplie.`
          : `$${name}$ est en bas du quotient : on divise.`,
        `$\\${c.fn} ${v.angle}^\\circ = \\dfrac{${SIDE[QUOT[c.fn][0]]}}{${SIDE[QUOT[c.fn][1]]}}$`,
      ];
      if (v.force) lines.push('Opération forcée : la pièce ne ferme pas la rampe.');
      if (short) lines.push('Plus court que le côté de l’angle droit : impossible pour une hypoténuse.');
      return {
        formula: `$${name} = ${texN(v.len, 1)} ${c.op === '×' ? '\\times' : '\\div'} \\${c.fn} ${v.angle}^\\circ \\approx ${texN(value, 1)}$`,
        tone: v.force ? 'no' : 'ok',
        svg,
        lines,
      };
    },
  };
}

const BENCHES = { cotes: cotesBench, rapports: rapportsBench, choisir: choisirBench, longueur: longueurBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'cotes', first } = {}) => ({
  prefix: 'ag',
  kind,
  ...BENCHES[kind](first),
});
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
