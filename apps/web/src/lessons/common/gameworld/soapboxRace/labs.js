/**
 * « La course de caisses à savon » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the story's own carts moved by hand. The window's `lab` carries its kind:
 *   'chassis' « Le châssis »        an X chassis at 2,4 px/cm: its four wheels slid along their planks through O (a
 *                                    wheel passes the bolt: the order changes), the scissors opened or closed (the
 *                                    shape changes, never whether the axles are parallel), the patte toggled;
 *   'piste'   « La piste d'essai »  a cart's two front wheels slid or typed, the chalk gauge's n on the red plank, the
 *                                    path on a 24 m ramp drawn at 25 px a metre;
 *   'fiche'   « La fiche vivante »  a cart whose front wheels move freely: the proof writes itself from the figure —
 *                                    the converse, the contraposée (hors programme), or why neither applies.
 * A bench only shows: it never marks him, and it is never on the resume tape.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { cartFrom, cartSvg, driftAt, gaugeAt, meetOf, round, texN } from './field';

const BLUE = '#3b6cf6';
const INK = '#16203d';
/** A number as the page writes it: a comma, thousands apart (a narrow no-break space). */
const fr = (v, d = 4) => {
  const [i, f] = String(round(v, d)).split('.');
  return `${i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}${f ? `,${f}` : ''}`;
};
/** Two ratios exactly equal (lengths to the hundredth): a·d = b·c on integers. PURE. */
export const equalRatios = (a, b, c, d) =>
  Math.round(a * 100) * Math.round(d * 100) === Math.round(b * 100) * Math.round(c * 100);

/** An X chassis whose planks open by `open` degrees, its four wheels at signed places (t < 0: the front half). PURE. */
export function chassisOf({ open, tM, tB, tN, tC, off = 0 }) {
  const h = ((open / 2) * Math.PI) / 180;
  const uR = [Math.sin(h), Math.cos(h)];
  const uB = [-Math.sin(h), Math.cos(h)];
  const at = (u, t) => [u[0] * t, u[1] * t];
  const M0 = at(uR, tM);
  return {
    uR,
    uB,
    tM,
    tN,
    OB: tB,
    OC: tC,
    off,
    M: [M0[0] - off * uR[1], M0[1] + off * uR[0]],
    B: at(uR, tB),
    N: at(uB, tN),
    C: at(uB, tC),
  };
}
const orderText = (t, end, [f, b]) => (t < 0 ? `${f}, O, ${b}` : t < end ? `O, ${f}, ${b}` : `O, ${b}, ${f}`);

/** Where a point of the view falls on a plank (signed cm, snapped). */
const onPlank = ([x, y], V, u, step) => Math.round(((x - V.ox) * u[0] + (y - V.oy) * u[1]) / V.k / step) * step;

// ───────────────────────── 'chassis': the order ─────────────────────────

const VIEW = [720, 370];
const CV = { ox: 300, oy: 185, k: 1.5 };
function chassisBench() {
  const team = { tM: -55, tB: 88, tN: -60, tC: 96 };
  return {
    tag: 'Glisse les roues, ouvre les ciseaux',
    first: { ...team, tN: 60, open: 70, off: 0 },
    vars: [
      { id: 'tM', before: 'roue M', after: 'cm', min: -100, max: 100, digits: 1, size: 5, hook: 'data-ks-lab-m' },
      { id: 'tN', before: 'roue N', after: 'cm', min: -100, max: 100, digits: 1, size: 5, hook: 'data-ks-lab-n' },
    ],
    cases: [
      { label: 'La Boulonnée', set: { ...team, open: 70, off: 0 } },
      { label: 'La roue d’Ilan', set: { ...team, tN: 60, open: 70, off: 0 } },
      { label: 'Les deux roues avant à l’arrière', set: { ...team, tM: 55, tN: 60, open: 70, off: 0 } },
      { label: 'piège : la patte décalée', set: { ...team, open: 70, off: 8 } },
    ],
    quests: [
      {
        ask: 'Serre la roue bleue avant pour que les essieux soient parallèles.',
        ok: (v) => v.tM === -55 && v.tB === 88 && v.tC === 96 && v.tN === -60 && !v.off,
      },
      {
        ask: 'Ouvre les ciseaux à plus de 120° : la caisse reste-t-elle bien réglée ?',
        ok: (v) => v.open > 120 && !v.off && !meetOf(chassisOf(v)),
      },
    ],
    settle: (v) => ({
      tM: clamp(round(v.tM, 1), -100, 100) || -1,
      tN: clamp(round(v.tN, 1), -100, 100) || -1,
      tB: clamp(round(v.tB, 1), 5, 100),
      tC: clamp(round(v.tC, 1), 5, 100),
      open: clamp(Math.round(v.open), 25, 155),
    }),
    view: VIEW,
    drag: {
      M: (p, v) => ({ tM: clamp(onPlank(p, CV, chassisOf(v).uR, 0.5), -100, 100) || -0.5 }),
      B: (p, v) => ({ tB: clamp(onPlank(p, CV, chassisOf(v).uR, 0.5), 5, 100) }),
      N: (p, v) => ({ tN: clamp(onPlank(p, CV, chassisOf(v).uB, 0.5), -100, 100) || -0.5 }),
      C: (p, v) => ({ tC: clamp(onPlank(p, CV, chassisOf(v).uB, 0.5), 5, 100) }),
      open: ([x], v, v0) => ({ open: clamp(Math.round(v0.open + (x - 600) / 2), 25, 155) }),
    },
    press: { patte: (v) => ({ off: v.off ? 0 : 8 }) },
    draw: (v) => {
      const c = chassisOf(v);
      const P = meetOf(c);
      const same = c.tM < 0 === c.tN < 0;
      const eq = equalRatios(Math.abs(v.tM), v.tB, Math.abs(v.tN), v.tC);
      let svg = cartSvg(c, CV, { front: 100, axles: true, letters: ['M', 'B', 'N', 'C'] });
      const px = (p) => [round(CV.ox + CV.k * p[0]), round(CV.oy + CV.k * p[1])];
      for (const id of ['M', 'B', 'N', 'C']) {
        const [x, y] = px(c[id]);
        svg += gripSvg(id, x, y, 'both');
      }
      svg += `<g transform="translate(600 250)">${gripSvg('open', 0, 0, 'x')}</g>${textSvg(600, 206, `ciseaux : ${v.open}°`, { size: 17 })}`;
      svg += `<g data-press="patte" transform="translate(490 306)"><rect width="190" height="46" rx="12" fill="${BLUE}"/>${textSvg(95, 30, v.off ? 'Remettre la roue' : 'Patte décalée', { size: 17, cls: 'is-white' })}</g>`;
      svg += `<g transform="translate(30 345)"><line x1="0" y1="0" x2="${50 * CV.k}" y2="0" stroke="${INK}" stroke-width="3"/>${textSvg(25 * CV.k, -8, '50 cm', { size: 17 })}</g>`;
      const oR = orderText(c.tM, c.OB, ['M', 'B']);
      const oB = orderText(c.tN, c.OC, ['N', 'C']);
      const lines = v.off
        ? [
            '$M$ n’est pas sur la planche : $M$, $O$, $B$ ne sont pas alignés.',
            'Les rapports ne disent plus rien : les essieux se coupent.',
          ]
        : [
            `Planche rouge : ${oR} ; planche bleue : ${oB}.`,
            same
              ? 'Le même ordre sur les deux planches.'
              : 'Pas le même ordre : le boulon n’est entre les roues que d’un côté.',
            P
              ? 'Les essieux prolongés se coupent : la caisse tourne.'
              : 'Les essieux ne se coupent jamais : la caisse roule droit.',
          ];
      return {
        formula: `$${oR.replace(/, /g, ',\\,')}$ et $${oB.replace(/, /g, ',\\,')}$ $\\dfrac{OM}{OB} ${eq ? '=' : '\\neq'} \\dfrac{ON}{OC}$`,
        tone: P ? 'no' : 'ok',
        svg,
        lines,
      };
    },
  };
}

// ───────────────────────── 'piste': the two ratios on the test ramp ─────────────────────────

const PV = { ox: 150, oy: 140, k: 1.9 };
const RAMPV = { x0: 40, y: 312, k: 26 };
const PISTE = {
  banane: { OM: 42, OB: 66, ON: 49, OC: 77 },
  requin: { OM: 35, OB: 60, ON: 46, OC: 81 },
  tortue: { OM: 47.6, OB: 70, ON: 54.1, OC: 79 },
  fusee: { OM: 53.3, OB: 65, ON: 69.7, OC: 85 },
};
function pisteBench() {
  return {
    tag: 'Règle les roues avant, lis la piste',
    first: { ...PISTE.requin, n: 12 },
    vars: [
      { id: 'OM', before: 'OM', after: 'cm', min: 1, max: (v) => v.OB, digits: 2, size: 5, hook: 'data-ks-lab-om' },
      { id: 'ON', before: 'ON', after: 'cm', min: 1, max: (v) => v.OC, digits: 2, size: 5, hook: 'data-ks-lab-on' },
    ],
    cases: [
      { label: 'La Banane', set: { ...PISTE.banane, n: 11 } },
      { label: 'Le Requin', set: { ...PISTE.requin, n: 12 } },
      { label: 'piège : la Tortue', set: { ...PISTE.tortue, n: 10 } },
      { label: 'La Fusée', set: { ...PISTE.fusee, n: 10 } },
    ],
    quests: [
      {
        ask: 'Règle le Requin pour qu’il roule droit : déplace sa roue bleue avant.',
        ok: (v) => v.OM === 35 && v.OB === 60 && v.OC === 81 && Math.abs(v.ON - 47.25) < 1e-9,
      },
    ],
    settle: (v) => ({
      OM: clamp(round(v.OM, 2), 1, v.OB),
      ON: clamp(round(v.ON, 2), 1, v.OC),
      n: clamp(Math.round(v.n), 2, 12),
    }),
    view: VIEW,
    drag: {
      M: (p, v) => ({ OM: clamp(-onPlank(p, PV, cartFrom({ ...v, r: 48 }).uR, 0.05), 1, v.OB) }),
      N: (p, v) => ({ ON: clamp(-onPlank(p, PV, cartFrom({ ...v, r: 48 }).uB, 0.05), 1, v.OC) }),
    },
    press: { n: (v, arg) => ({ n: clamp(v.n + Number(arg), 2, 12) }) },
    draw: (v) => {
      const c = cartFrom({ ...v, r: 48 });
      let svg = cartSvg(c, PV, { front: Math.max(v.OM, v.ON) + 8, axles: true });
      const px = (p) => [round(PV.ox + PV.k * p[0]), round(PV.oy + PV.k * p[1])];
      svg += gripSvg('M', ...px(c.M), 'both') + gripSvg('N', ...px(c.N), 'both');
      // the chalk gauge on the red plank: its n parts, and where the front wheel falls
      const g = gaugeAt(v.OM, v.OB, v.n);
      for (let i = -v.n; i <= v.n; i += 1) {
        const t = (v.OB * i) / v.n;
        if (t < -v.OM - v.OB / v.n) continue;
        const [x, y] = px([c.uR[0] * t, c.uR[1] * t]);
        svg += `<circle cx="${x}" cy="${y}" r="3.5" fill="${i === -g.mark && g.on ? '#2f9e5b' : '#9aa6c3'}"/>`;
      }
      svg += `<g data-press="n:-1" transform="translate(350 30)"><rect width="44" height="44" rx="10" fill="${BLUE}"/>${textSvg(22, 30, '−', { size: 24, cls: 'is-white' })}</g>`;
      svg += `<g data-press="n:1" transform="translate(600 30)"><rect width="44" height="44" rx="10" fill="${BLUE}"/>${textSvg(22, 30, '+', { size: 24, cls: 'is-white' })}</g>`;
      svg += textSvg(497, 58, `jauge : ${v.n} parts`, { size: 17 });
      svg += textSvg(497, 110, g.on ? `M sur le trait ${g.mark}` : `M entre deux traits`, { size: 17 });
      // the ramp: 24 m at 25 px a metre, the bales at 1,5 m
      const { x0, y, k } = RAMPV;
      svg += `<rect x="${x0 - 20}" y="${y - 54}" width="${24 * k + 40}" height="108" rx="10" fill="#efeee8"/><line x1="${x0}" y1="${y}" x2="${x0 + 24 * k}" y2="${y}" stroke="#fff" stroke-width="4" stroke-dasharray="14 10"/>`;
      for (const s of [-1, 1])
        svg += `<line x1="${x0}" y1="${y + s * 1.5 * k}" x2="${x0 + 24 * k}" y2="${y + s * 1.5 * k}" stroke="#d9b65a" stroke-width="8"/>`;
      const P = meetOf(c);
      const side = P && P[0] > 0 ? 1 : -1;
      let d = '';
      for (let i = 0; i <= 40; i += 1) {
        const s = (24 * i) / 40;
        d += `${i ? 'L' : 'M'}${round(x0 + s * k, 1)} ${round(y + side * Math.min(driftAt(c, s), 2) * k, 1)}`;
      }
      svg += `<path d="${d}" fill="none" stroke="${BLUE}" stroke-width="4"/>`;
      svg += textSvg(497, 200, '24 m · la paille à 1,5 m de la craie', { size: 17 });
      const q1 = v.OM / v.OB;
      const q2 = v.ON / v.OC;
      const eq = equalRatios(v.OM, v.OB, v.ON, v.OC);
      const off = driftAt(c, 24);
      return {
        formula: `$\\dfrac{OM}{OB} \\approx ${texN(q1, 4)} \\quad \\dfrac{ON}{OC} \\approx ${texN(q2, 4)} \\quad ${texN(v.OM * v.OC, 2)} ${eq ? '=' : '\\neq'} ${texN(v.OB * v.ON, 2)}$`,
        tone: eq ? 'ok' : 'no',
        svg,
        lines: eq
          ? [
              'Les deux rapports sont égaux : les produits en croix aussi.',
              'La caisse roule droit le long de la craie.',
            ]
          : [
              `Les produits en croix diffèrent : ${fr(v.OM * v.OC, 2)} et ${fr(v.OB * v.ON, 2)}.`,
              `Au bout des 24 m, la caisse est à ${fr(off, 2)} m de la craie${off > 1.5 ? ' : dans la paille' : ''}.`,
            ],
      };
    },
  };
}

// ───────────────────────── 'fiche': the proof writes itself ─────────────────────────

const FV = { ox: 260, oy: 185, k: 2.2 };
const FICHE = {
  boulonnee: { OM: 55, OB: 88, ON: 60, OC: 96, r: 70, sideM: 1, off: 0 },
  herisson: { OM: 37.7, OB: 65, ON: 43.3, OC: 76, r: 52, sideM: 1, off: 0 },
  mini: { OM: 39.6, OB: 48, ON: 36.3, OC: 44, r: 36, sideM: -1, off: 0 },
  patte: { OM: 41, OB: 50, ON: 61.5, OC: 75, r: 40, sideM: 1, off: 8 },
};
/** The proof the figure allows (PURE): its kind and its four lines at most. */
export function proofOf(v) {
  if (v.off)
    return {
      kind: 'aligne',
      lines: ['$M$, $O$, $B$ ne sont pas alignés :', 'aucune des deux propriétés ne s’applique.'],
    };
  if (v.sideM !== 1)
    return {
      kind: 'ordre',
      lines: [
        'Les points ne sont pas dans le même ordre :',
        'la réciproque ne s’applique pas.',
        'Les essieux prolongés se coupent.',
      ],
    };
  const eq = equalRatios(v.OM, v.OB, v.ON, v.OC);
  const r1 = `\\dfrac{OM}{OB} = \\dfrac{${texN(v.OM)}}{${texN(v.OB)}}`;
  const r2 = `\\dfrac{ON}{OC} = \\dfrac{${texN(v.ON)}}{${texN(v.OC)}}`;
  return eq
    ? {
        kind: 'reciproque',
        lines: [
          'On sait que $M, O, B$ et $N, O, C$ sont dans le même ordre,',
          `et que $${r1}$ $= ${r2}$.`,
          'Or, d’après la réciproque du théorème de Thalès,',
          '$(MN) \\parallel (BC)$.',
        ],
      }
    : {
        kind: 'contraposee',
        lines: [
          'Hors programme en 2020 · au programme en 2028.',
          `Même ordre, et $${r1}$ $\\neq ${r2}$.`,
          'D’après la contraposée du théorème de Thalès,',
          '$(MN)$ et $(BC)$ ne sont pas parallèles.',
        ],
      };
}
function ficheBench() {
  return {
    tag: 'Déplace les roues avant : la preuve s’écrit',
    first: { ...FICHE.mini },
    vars: [
      { id: 'OM', before: 'OM', after: 'cm', min: 1, max: (v) => v.OB, digits: 1, size: 4, hook: 'data-ks-lab-fom' },
      { id: 'ON', before: 'ON', after: 'cm', min: 1, max: (v) => v.OC, digits: 1, size: 4, hook: 'data-ks-lab-fon' },
    ],
    cases: [
      { label: 'La Boulonnée', set: { ...FICHE.boulonnee } },
      { label: 'Le Hérisson', set: { ...FICHE.herisson } },
      { label: 'piège : la Mini de Tiago', set: { ...FICHE.mini } },
      { label: 'La patte décalée', set: { ...FICHE.patte } },
    ],
    quests: [
      {
        ask: 'Règle la Mini de Tiago pour que sa fiche se signe.',
        ok: (v) => v.OB === 48 && v.OC === 44 && v.sideM === 1 && !v.off && proofOf(v).kind === 'reciproque',
      },
    ],
    settle: (v) => ({ OM: clamp(round(v.OM, 1), 1, v.OB), ON: clamp(round(v.ON, 1), 1, v.OC) }),
    view: VIEW,
    drag: {
      M: (p, v) => {
        const t = onPlank(p, FV, cartFrom({ ...v, sideM: 1 }).uR, 0.1);
        return { OM: clamp(Math.abs(t), 1, v.OB), sideM: t < 0 ? 1 : -1 };
      },
      N: (p, v) => ({ ON: clamp(-onPlank(p, FV, cartFrom({ ...v, sideM: 1 }).uB, 0.1), 1, v.OC) }),
    },
    press: { patte: (v) => ({ off: v.off ? 0 : 8 }) },
    draw: (v) => {
      const c = cartFrom(v);
      let svg = cartSvg(c, FV, { front: Math.max(v.OM, v.ON) + 8, axles: true });
      const px = (p) => [round(FV.ox + FV.k * p[0]), round(FV.oy + FV.k * p[1])];
      svg += gripSvg('M', ...px(c.M), 'both') + gripSvg('N', ...px(c.N), 'both');
      svg += `<g data-press="patte" transform="translate(490 306)"><rect width="190" height="46" rx="12" fill="${BLUE}"/>${textSvg(95, 30, v.off ? 'Remettre la roue' : 'Patte décalée', { size: 17, cls: 'is-white' })}</g>`;
      const proof = proofOf(v);
      return {
        formula:
          proof.kind === 'reciproque'
            ? '$\\text{réciproque} : (MN) \\parallel (BC)$'
            : proof.kind === 'contraposee'
              ? '$\\text{contraposée} : (MN) \\nparallel (BC)$'
              : '$\\text{pas de conclusion}$',
        tone: proof.kind === 'reciproque' ? 'ok' : 'no',
        svg,
        lines: proof.lines,
      };
    },
  };
}

const BENCHES = { chassis: chassisBench, piste: pisteBench, fiche: ficheBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'chassis' } = {}) => ({ prefix: 'ks', kind, ...BENCHES[kind]() });
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
