/**
 * « La course d'orientation » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): a crossing of the park, moved by hand. The window's `lab` carries its kind and its
 * opening state (the story's):
 *   'calque' — the kiosk: the balise E dragged along its alley (F follows, [EF] stays parallel), the tracing paper
 *              turned about its pin: the paper covers the same part of OE, OF and EF;
 *   'ruban'  — the oak: the start tape slid through the oak, from beyond it to the road's side: the same three ratios,
 *              nothing at the oak itself;
 *   'roue'   — the well: OA and OE typed or E dragged, EF computed from the vertex (the trap: AE in the ratio).
 * A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { BLUE, INK, add, crossing, dirOf, fracTex, mid, texN, txtN } from './field';

const NB = ' ';
const VIEW = [720, 370];
const P = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
const g = (a, b) => (b ? g(b, a % b) : a);
/** A ratio as KaTeX: a decimal when it ends within three digits, else the fraction in lowest terms (PURE). */
const ratioTex = (a, b) => {
  const v = a / b;
  const r = Math.round(v * 1000) / 1000;
  if (Math.abs(r - v) < 1e-9) return texN(r);
  const k = g(Math.round(a * 10), Math.round(b * 10)) || 1;
  return fracTex(Math.round(a * 10) / k, Math.round(b * 10) / k);
};
/** A length as text: exact within two decimals, else « ≈ » and one decimal (PURE). */
const lenText = (x) => {
  const r = Math.round(x * 100) / 100;
  return Math.abs(r - x) < 1e-9 ? txtN(r) : `≈${NB}${txtN(Math.round(x * 10) / 10)}`;
};

const alley = (p, q) =>
  `<path d="M${P(p)}L${P(q)}" stroke="#e8dfc9" stroke-width="18" stroke-linecap="round"/><path d="M${P(p)}L${P(q)}" stroke="#f6f0e2" stroke-width="11" stroke-linecap="round"/>`;
const seg = (p, q, color = BLUE, w = 4) =>
  `<path d="M${P(p)}L${P(q)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
const letter = (p, n, dx = 10, dy = -8) => textSvg(p[0] + dx, p[1] + dy, n, { size: 18, weight: 900 });
const dot = (p) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5" fill="${INK}"/>`;
/** How far along the direction d from O a point lies (in px). */
const along = (O, d, [x, y]) => (x - O[0]) * d[0] + (y - O[1]) * d[1];

// ───────────────────────── 'calque': the tracing paper at the kiosk ─────────────────────────

const KI = { OA: 36, OB: 48, AB: 30, px: 2.2, O: [250, 190], rayA: 200, turn: -1 };
function calqueBench(first) {
  const base = crossing({ ...KI, OE: 1, OF: 1 });
  const k = KI.OB / KI.OA;
  const mapAt = (oe) => crossing({ ...KI, OE: oe, OF: oe * k });
  return {
    tag: 'Déplace la balise E, tourne le calque',
    first: { oe: first.oe ?? 90, turned: false },
    vars: [{ id: 'oe', before: '$OE =$', after: 'm', min: 12, max: 120, size: 3, hook: 'data-co-lab-x' }],
    cases: [
      { label: 'le kiosque', set: { oe: 90, turned: false } },
      { label: 'deux triangles égaux', set: { oe: 36, turned: false } },
      { label: 'un grand triangle à l’ouest', set: { oe: 18, turned: false } },
    ],
    quests: [
      {
        ask: 'Tourne le calque, puis place E pour qu’il couvre la moitié de $OE$.',
        ok: (v) => v.turned && v.oe === 72,
      },
      { ask: 'Place E pour que le chemin $[EF]$ mesure 50 m.', ok: (v) => v.oe === 60 },
    ],
    view: VIEW,
    drag: {
      E: ([x, y]) => ({ oe: clamp(Math.round(-along(KI.O, base.dA, [x, y]) / KI.px / 2) * 2, 12, 120) }),
    },
    press: { turn: (v) => ({ turned: !v.turned }) },
    draw: (v) => {
      const m = mapAt(v.oe);
      const EF = (v.oe * KI.AB) / KI.OA;
      const ext = (p, q) => add(q, [q[0] - p[0], q[1] - p[1]], 0.12);
      const A2 = v.turned ? add(m.O, m.dA, -KI.OA * KI.px) : m.A;
      const B2 = v.turned ? add(m.O, m.dB, -KI.OB * KI.px) : m.B;
      const paper = `<polygon points="${[m.O, A2, B2].map((p) => p.map((c) => c.toFixed(1)).join(',')).join(' ')}" fill="rgba(226,236,255,0.6)" stroke="${BLUE}" stroke-width="2.5" stroke-dasharray="${v.turned ? 'none' : '7 5'}"/>`;
      const btn = `<g data-press="turn" class="kb-btn"><rect x="560" y="300" width="148" height="44" rx="12" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>${textSvg(634, 328, v.turned ? '↺ Défaire' : '↻ Demi-tour', { size: 17 })}</g>`;
      const svg = `<rect width="720" height="370" fill="#f1f6ea"/>${alley(ext(m.E, m.A), ext(m.A, m.E))}${alley(ext(m.F, m.B), ext(m.B, m.F))}
        ${seg(m.A, m.B)}${seg(m.E, m.F)}${paper}${dot(m.O)}${letter(m.O, 'O', 10, 24)}
        ${letter(m.A, 'A', -24, 0)}${letter(m.B, 'B', -24, 8)}${letter(m.F, 'F', 10, -4)}
        ${v.turned ? `${letter(A2, 'A′', -6, 26)}${letter(B2, 'B′', 4, -12)}` : ''}
        ${textSvg(mid(m.E, m.F)[0] + 34, mid(m.E, m.F)[1] + 6, `${lenText(EF)} m`, { size: 16, anchor: 'start' })}
        ${gripSvg('E', m.E[0], m.E[1], 'xy')}${letter(m.E, 'E', 18, 28)}${btn}`;
      const r = ratioTex(KI.OA, v.oe);
      return {
        formula: `$${fracTex('OA', 'OE')} = ${fracTex(KI.OA, v.oe)} = ${r}$`,
        svg,
        tone: v.turned ? 'ok' : '',
        lines: v.turned
          ? [
              `Le calque tourné pose $A'$ sur l’allée de $E$ et $B'$ sur celle de $F$.`,
              `$${fracTex('OB', 'OF')} = ${fracTex(KI.OB, txtN(v.oe * k).replace(',', '{,}'))} = ${r}$${NB}: la même part.`,
            ]
          : [
              `$OE = ${v.oe}$ m, donc $OF = ${texN(Math.round(v.oe * k * 100) / 100)}$ m et $EF = ${lenText(EF).replace(NB, ' ')}$ m.`,
              'Tourne le calque autour du kiosque.',
            ],
      };
    },
  };
}

// ───────────────────────── 'ruban': the start tape through the oak ─────────────────────────

const OAKB = { OA: 48, OB: 78, AB: 51, OE: 80, OF: 130, EF: 85 };
function rubanBench(first) {
  const O = [330, 150];
  const px = 1.5; // OF 130 m stays inside the 370-high view
  const dA = dirOf(110); // toward the road's side (south): the alley of E
  const angle = 39.4; // the oak's angle at O (OA 48, OB 78, AB 51: law of cosines)
  const dB = dirOf(110 - angle);
  const k = OAKB.OF / OAKB.OE;
  const j = OAKB.EF / OAKB.OE;
  const at = (d, m) => add(O, d, m * px);
  const sides = (v) => ({ n: v.n || v.s === -40, f: v.f || v.s === 40 });
  return {
    tag: 'Fais glisser le ruban à travers le chêne',
    first: { s: first.s ?? 40, n: false, f: false },
    vars: [{ id: 's', before: 'ruban à', after: 'm du chêne', min: -60, max: 76, size: 3, hook: 'data-co-lab-x' }],
    cases: [
      { label: 'le départ des 4e', set: { s: 40 } },
      { label: 'le départ des 6e', set: { s: -48 } },
      { label: 'au chêne', set: { s: 0 } },
    ],
    quests: [
      { ask: 'Pose le ruban à 20 m au-delà du chêne : que vaut le rapport ?', ok: (v) => v.s === -20 },
      { ask: 'Pose-le à 40 m d’un côté, puis à 40 m de l’autre.', ok: (v) => v.n && v.f },
    ],
    settle: (v) => sides(v),
    view: VIEW,
    drag: { tape: ([x, y]) => ({ s: clamp(Math.round(along(O, dA, [x, y]) / px / 4) * 4, -60, 76) }) },
    draw: (v) => {
      const E = at(dA, OAKB.OE);
      const F = at(dB, OAKB.OF);
      const M = at(dA, v.s);
      const N = at(dB, v.s * k);
      const s = Math.abs(v.s);
      const svg = `<rect width="720" height="370" fill="#f1f6ea"/>${alley(at(dA, -70), at(dA, 90))}${alley(at(dB, -70 * k), at(dB, 90 * k))}
        <path d="M${P(add(E, [E[0] - F[0], E[1] - F[1]], 0.2))}L${P(add(F, [F[0] - E[0], F[1] - E[1]], 0.2))}" stroke="#d9dde6" stroke-width="22" stroke-linecap="round"/>
        ${seg(E, F)}<circle cx="${O[0]}" cy="${O[1]}" r="20" fill="#cfe4c0"/>${dot(O)}${letter(O, 'O', 14, 6)}${letter(E, 'E', -26, 8)}${letter(F, 'F', 10, 8)}
        ${s ? `${seg(M, N, '#e0405e', 7)}${letter(M, 'M', -28, 6)}${letter(N, 'N', 10, 6)}` : ''}
        ${gripSvg('tape', mid(M, N)[0], mid(M, N)[1], 'xy')}`;
      if (!s)
        return {
          formula: `$${fracTex('OM', 'OE')} = ${fracTex('ON', 'OF')} = ${fracTex('MN', 'EF')}$`,
          svg,
          lines: ['Au chêne, le triangle n’est plus qu’un point : pas de rapport.'],
        };
      const r = ratioTex(s, OAKB.OE);
      return {
        formula: `$${fracTex('OM', 'OE')} = ${fracTex('ON', 'OF')} = ${fracTex('MN', 'EF')} = ${r}$`,
        svg,
        tone: '',
        lines: [
          v.s > 0
            ? 'Le ruban est du côté de la route : triangles emboîtés.'
            : 'Le ruban est au-delà du chêne : un papillon.',
          `$OM = ${s}$, $ON = ${texN(s * k)}$, $MN = ${texN(Math.round(s * j * 1000) / 1000)}$`,
          'Chaque longueur part du chêne, sur sa propre allée.',
        ],
      };
    },
  };
}

// ───────────────────────── 'roue': the length no one can walk ─────────────────────────

const AB = 40;
function roueBench(first) {
  const O = [300, 150];
  const px = 1.15;
  const dA = dirOf(80);
  const dB = dirOf(80 + 35.1);
  return {
    tag: 'Déplace la balise E',
    first: { oa: first.oa ?? 68, oe: first.oe ?? 85 },
    vars: [
      { id: 'oa', before: '$OA =$', after: 'm', min: 20, max: 80, digits: 1, size: 4, hook: 'data-co-lab-x' },
      { id: 'oe', before: '$OE =$', after: 'm', min: 20, max: 160, digits: 1, size: 5, hook: 'data-co-lab-y' },
    ],
    cases: [
      { label: 'la prairie', set: { oa: 68, oe: 85 } },
      { label: 'le grand côté au nord', set: { oa: 68, oe: 51 } },
      { label: 'le piège : $AE$ au lieu de $OE$', set: { oa: 68, oe: 153 } },
    ],
    quests: [
      { ask: 'Trouve $OE$ pour un chemin $[EF]$ de 70 m.', ok: (v) => Math.abs((AB * v.oe) / v.oa - 70) < 1e-9 },
      { ask: 'Rends les deux triangles de la même taille.', ok: (v) => v.oa === v.oe && v.oa !== 68 },
    ],
    view: VIEW,
    drag: { E: ([x, y]) => ({ oe: clamp(Math.round(along(O, dA, [x, y]) / px), 20, 160) }) },
    draw: (v) => {
      const k = v.oe / v.oa;
      const A = add(O, dA, -v.oa * px);
      const B = add(O, dB, -v.oa * (64 / 68) * px);
      const E = add(O, dA, v.oe * px);
      const F = add(O, dB, v.oe * (64 / 68) * px);
      const EF = AB * k;
      const svg = `<rect width="720" height="370" fill="#f1f6ea"/>${alley(add(O, dA, -95 * px), add(O, dA, 175 * px))}${alley(add(O, dB, -95 * px), add(O, dB, 175 * px))}
        ${seg(A, B)}${seg(E, F)}<circle cx="${O[0]}" cy="${O[1]}" r="14" fill="#e8e4dc" stroke="#b9b1a1" stroke-width="3"/>${dot(O)}${letter(O, 'O', 14, 4)}
        ${letter(A, 'A', 10, 4)}${letter(B, 'B', -24, 4)}${letter(F, 'F', -26, 8)}
        ${textSvg(mid(A, B)[0], mid(A, B)[1] - 10, `${AB} m`, { size: 15 })}${textSvg(mid(E, F)[0], mid(E, F)[1] + 26, `${lenText(EF)} m`, { size: 16 })}
        ${gripSvg('E', E[0], E[1], 'xy')}${letter(E, 'E', 18, 26)}`;
      const trap = v.oe === v.oa + 85 && v.oa === 68;
      return {
        formula: `$EF = ${fracTex(`${AB} \\times ${texN(v.oe)}`, texN(v.oa))} = ${lenText(EF).replace(NB, ' ').replace('≈', '\\approx')}$`,
        svg,
        tone: trap ? 'no' : '',
        lines: trap
          ? [
              '153 est $AE$ : elle traverse le puits.',
              'Le chemin passerait la haie : on coupe d’abord $OE = 153 - 68 = 85$.',
            ]
          : [
              `$${fracTex('OA', 'OE')} = ${fracTex('AB', 'EF')}$, chaque longueur depuis le puits.`,
              k > 1
                ? 'Le grand triangle est au sud : $[EF]$ est plus long que $[AB]$.'
                : k < 1
                  ? 'Le grand triangle est au nord : $[EF]$ est plus court.'
                  : 'Même taille : $EF = AB$.',
            ],
      };
    },
  };
}

const BENCHES = { calque: calqueBench, ruban: rubanBench, roue: roueBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'calque', first = {} } = {}) => ({
  prefix: 'co',
  kind,
  ...BENCHES[kind](first),
});
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
