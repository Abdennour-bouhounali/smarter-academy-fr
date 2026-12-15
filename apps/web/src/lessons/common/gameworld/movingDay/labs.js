/**
 * « Le jour du déménagement » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the story's own things moved by hand. The window's `lab` carries its kind (`{ kind,
 * first }`, the story's): 'etabli' — « L'établi des propriétés »: a figure whose marks he taps on or off (two right
 * angles, a parallel, aligned points, a centre, an angle, a ratio, a length); each card lights when ALL its sockets are
 * among his marks and draws its conclusion; 'rampe' — the ramp: the van's floor, the foot and the block dragged, the
 * fiche written live with his numbers; 'toit' — the roof's cut: the back wall, the floor, the hinge and the hatch
 * dragged, a broken-roof switch that greys Thalès. A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { blockOf, brokenAt, knockOf, round, slopeAt, texN, txtN } from './field';

const VIEW = [720, 380];
const BLUE = '#3b6cf6';
const ORANGE = '#f08a24';
const INK = '#16203d';
const GREY = '#b8c0d4';

// ───────────────────────── 'etabli': marks on a figure, the cards that light ─────────────────────────

/** The marks of the workbench's figure, and the sockets they fill. */
const MARKS = [
  ['d1', 'droit', '⊾ en B'],
  ['d2', 'droit', '⊾ en D'],
  ['par', 'paralleles', '∥'],
  ['al', 'alignes', 'alignés'],
  ['c', 'centre', 'centre O'],
  ['a', 'angle', '↻ 50°'],
  ['k', 'rapport', 'k = 2'],
  ['l', 'longueur', 'OA = 3'],
];
const BENCH_CARDS = [
  ['perp', 'Perpendiculaires', ['droit', 'droit'], '(AB) ∥ (CD)'],
  ['rot', 'Rotation', ['centre', 'angle', 'longueur'], "OA' = 3 cm"],
  ['homo', 'Homothétie', ['centre', 'rapport', 'longueur'], "OA' = 6 cm"],
  ['thales', 'Thalès', ['paralleles', 'alignes'], 'quotients égaux'],
];
/** Which cards light on these marks (PURE). */
export const litCards = (v) =>
  BENCH_CARDS.filter(([, , needs]) => {
    const have = {};
    for (const [id, kind] of MARKS) if (v[id]) have[kind] = (have[kind] ?? 0) + 1;
    const want = {};
    for (const k of needs) want[k] = (want[k] ?? 0) + 1;
    return Object.entries(want).every(([k, n]) => (have[k] ?? 0) >= n);
  }).map(([id]) => id);
const marksOn = (v) => MARKS.filter(([id]) => v[id]).length;
const NONE = Object.fromEntries(MARKS.map(([id]) => [id, 0]));

function workbench() {
  return {
    tag: 'Allume les marques de la figure : les cartes s’allument',
    first: { ...NONE },
    cases: [
      { label: 'Deux angles droits', set: { ...NONE, d1: 1, d2: 1 } },
      { label: 'Un centre et un angle', set: { ...NONE, c: 1, a: 1, l: 1 } },
      { label: 'Un centre et un rapport', set: { ...NONE, c: 1, k: 1, l: 1 } },
      { label: 'Le parallèle supposé', set: { ...NONE, par: 1, al: 1 } },
    ],
    quests: [
      {
        ask: 'Allume le moins de marques possible pour que la carte rotation marche.',
        ok: (v) => litCards(v).includes('rot') && marksOn(v) === 3,
      },
      { ask: 'Fais marcher deux cartes à la fois.', ok: (v) => litCards(v).length >= 2 },
    ],
    view: VIEW,
    press: { m: (v, id) => ({ [id]: v[id] ? 0 : 1 }) },
    draw: (v) => {
      const lit = litCards(v);
      let svg = `<rect width="${VIEW[0]}" height="${VIEW[1]}" fill="#f7f2ea"/>`;
      // the figure: a rail (BD) and two tablets (AB), (CD); a point O and a segment [OA]
      svg += `<path d="M60 40V300" stroke="${INK}" stroke-width="4"/><path d="M60 80H300M60 260H300" stroke="${BLUE}" stroke-width="5"/>`;
      svg += `<circle cx="380" cy="300" r="6" fill="${INK}"/><path d="M380 300L470 300" stroke="${BLUE}" stroke-width="5"/>`;
      if (lit.includes('rot'))
        svg += `<path d="M380 300L${round(380 + 90 * Math.cos((-50 * Math.PI) / 180), 2)} ${round(300 + 90 * Math.sin((-50 * Math.PI) / 180), 2)}" stroke="${ORANGE}" stroke-width="5"/>`;
      if (lit.includes('homo'))
        svg += `<path d="M380 300L560 300" stroke="${ORANGE}" stroke-width="3" stroke-dasharray="8 5"/>`;
      if (lit.includes('perp') || lit.includes('thales'))
        svg += `<path d="M170 72l10 8l-10 8M170 252l10 8l-10 8" fill="none" stroke="${ORANGE}" stroke-width="4"/>`;
      if (v.d1) svg += `<path d="M76 80V96H60" fill="none" stroke="${ORANGE}" stroke-width="3"/>`;
      if (v.d2) svg += `<path d="M76 260V276H60" fill="none" stroke="${ORANGE}" stroke-width="3"/>`;
      // the marks he taps
      MARKS.forEach(([id, , word], i) => {
        const x = 330 + (i % 4) * 96;
        const y = i < 4 ? 30 : 84;
        svg += `<g data-press="m:${id}"><rect x="${x}" y="${y}" width="90" height="44" rx="10" fill="${v[id] ? BLUE : '#fff'}" stroke="${BLUE}" stroke-width="2"/>${textSvg(x + 45, y + 29, word, { size: 18, cls: v[id] ? 'mv-lab-white' : '' })}</g>`;
      });
      // the cards: lit when every socket is among his marks
      BENCH_CARDS.forEach(([id, name, , out], i) => {
        const y = 150 + i * 52;
        const on = lit.includes(id);
        svg += `<rect x="520" y="${y}" width="190" height="44" rx="10" fill="${on ? '#e8f7ea' : '#fff'}" stroke="${on ? '#2e9e57' : GREY}" stroke-width="2"/>${textSvg(615, y + 19, name, { size: 18 })}${textSvg(615, y + 39, on ? out : '…', { size: 18 })}`;
      });
      const warn = v.par ? ' — le parallèle est-il une donnée ?' : '';
      return {
        formula: '$\\text{données} \\longrightarrow \\text{propriété} \\longrightarrow \\text{conclusion}$',
        tone: lit.length ? 'ok' : 'no',
        svg,
        lines: [
          lit.length
            ? `Cartes qui marchent : ${lit.map((id) => BENCH_CARDS.find((c) => c[0] === id)[1]).join(', ')}${warn}.`
            : 'Aucune carte n’a toutes ses cases.',
          `${marksOn(v)} marque${marksOn(v) > 1 ? 's' : ''} allumée${marksOn(v) > 1 ? 's' : ''}.`,
        ],
      };
    },
  };
}

// ───────────────────────── 'rampe': the van, the foot, the block ─────────────────────────

function rampBench(rd0 = 135) {
  const S = 1.5; // px a cm on the bench
  const R0 = 40;
  const FLOOR = 340;
  return {
    tag: 'Tire le plancher, le pied de la rampe ou la cale',
    first: { TF: 74, RF: 185, RD: rd0 },
    vars: [
      { id: 'TF', before: '$TF$', min: 50, max: 90, size: 2, hook: 'data-mv-lab-tf' },
      { id: 'RF', before: '$RF$', min: 150, max: 240, size: 3, hook: 'data-mv-lab-rf' },
      { id: 'RD', before: '$RD$', min: 0, max: (v) => v.RF, size: 3, hook: 'data-mv-lab-rd' },
    ],
    cases: [
      { label: 'La cale du matin', set: { TF: 74, RF: 185, RD: 135 } },
      { label: 'Le camion bas', set: { TF: 55, RF: 200, RD: 150 } },
      { label: 'La cale au pied', set: (v) => ({ RD: 0, RF: v.RF }) },
      { label: 'Sous le plancher', set: (v) => ({ RD: v.RF }) },
    ],
    quests: [
      {
        ask: 'Trouve où poser une cale de $40$ cm sous la rampe du matin.',
        ok: (v) => v.TF === 74 && v.RF === 185 && Math.abs(blockOf(v.TF, v.RF, v.RD) - 40) < 1e-9,
      },
    ],
    settle: (v) => ({ RD: clamp(Math.round(v.RD), 0, v.RF) }),
    view: VIEW,
    drag: {
      floor: ([, y]) => ({ TF: clamp(Math.round((FLOOR - y) / S), 50, 90) }),
      foot: ([x], v) => ({ RF: clamp(Math.round((R0 + 240 * S + 20 - x) / S), 150, 240), RD: Math.min(v.RD, 240) }),
      block: ([x], v) => ({ RD: clamp(Math.round((x - (R0 + 240 * S + 20 - v.RF * S)) / S), 0, v.RF) }),
    },
    draw: (v) => {
      const F = R0 + 240 * S + 20;
      const R = F - v.RF * S;
      const T = FLOOR - v.TF * S;
      const D = R + v.RD * S;
      const cd = blockOf(v.TF, v.RF, v.RD);
      let svg = `<rect width="${VIEW[0]}" height="${VIEW[1]}" fill="#eaf2fb"/><path d="M0 ${FLOOR}H${VIEW[0]}" stroke="#bdb5a6" stroke-width="4"/>`;
      svg += `<rect x="${F}" y="${T}" width="${VIEW[0] - F}" height="${FLOOR - T}" fill="#fff" stroke="${INK}" stroke-width="3"/>`;
      svg += `<path d="M${round(R, 2)} ${FLOOR}L${F} ${round(T, 2)}" stroke="${BLUE}" stroke-width="7" stroke-linecap="round"/>`;
      svg += `<rect x="${round(D - 8, 2)}" y="${round(FLOOR - cd * S, 2)}" width="16" height="${round(cd * S, 2)}" fill="#e9d3b0" stroke="${ORANGE}" stroke-width="3"/>`;
      svg +=
        gripSvg('floor', F + 40, T, 'y') +
        gripSvg('foot', R, FLOOR + 14, 'x') +
        gripSvg('block', D, FLOOR - Math.max(cd * S, 20) / 2, 'x');
      svg +=
        textSvg(R, FLOOR + 34, 'R', { size: 19 }) +
        textSvg(D, FLOOR + 34, 'D', { size: 19 }) +
        textSvg(F, FLOOR + 34, 'F', { size: 19 });
      const lines =
        v.RD === 0
          ? ['Une cale de $0$ cm : $C = R$, la cale est au pied de la rampe.']
          : [
              'On sait que $(CD) \\perp (RF)$ et $(TF) \\perp (RF)$ ; or deux perpendiculaires à une même droite sont parallèles ; donc $(CD) \\parallel (TF)$.',
              `D’après Thalès, $\\dfrac{${v.RD}}{${v.RF}} = \\dfrac{CD}{${v.TF}}$.`,
              `Donc $CD = ${v.TF} \\times ${v.RD} \\div ${v.RF} = ${texN(round(cd, 2), 2)}$ cm${Number.isInteger(round(cd, 6)) ? '' : ' environ'}.`,
            ];
      return {
        formula: `$\\dfrac{RD}{RF} = \\dfrac{CD}{TF}$ : $\\dfrac{${v.RD}}{${v.RF}} = \\dfrac{CD}{${v.TF}}$`,
        tone: 'ok',
        svg,
        lines,
      };
    },
  };
}

// ───────────────────────── 'toit': the roof's cut, the hinge, the hatch ─────────────────────────

function roofBench(ah0 = 95) {
  const S = 1.1;
  const A = [40, 350];
  return {
    tag: 'Tire le mur du fond, la charnière ou le bout de la trappe',
    first: { ME: 220, AM: 275, AH: ah0, len: 77, broken: 0 },
    vars: [
      { id: 'AH', before: '$AH$', min: 0, max: (v) => v.AM - 1, digits: 1, size: 4, hook: 'data-mv-lab-ah' },
      { id: 'len', before: 'trappe', min: 40, max: 120, size: 3, hook: 'data-mv-lab-len' },
    ],
    cases: [
      { label: 'La trappe de Margaux', set: { ME: 220, AM: 275, AH: 95, len: 77, broken: 0 } },
      { label: 'Le muret et le bureau', set: { ME: 220, AM: 275, AH: 155, len: 47, broken: 0 } },
      { label: 'Le toit de Nils', set: { ME: 220, AM: 275, AH: 95, len: 77, broken: 1 } },
    ],
    quests: [
      {
        ask: 'Place la charnière pour qu’une trappe de $90$ cm frôle la pente.',
        ok: (v) => !v.broken && v.len === 90 && Math.abs(slopeAt(v.AH, v.ME, v.AM) - 90) < 1e-9,
      },
    ],
    settle: (v) => ({ AH: clamp(round(v.AH, 1), 0, v.AM - 1) }),
    view: VIEW,
    drag: {
      wall: ([x], v) => ({ AM: clamp(Math.round((x - A[0]) / S), 200, 320), AH: Math.min(v.AH, v.AM - 1) }),
      top: ([, y]) => ({ ME: clamp(Math.round((A[1] - y) / S), 150, 260) }),
      hinge: ([x], v) => ({ AH: clamp(round((x - A[0]) / S, 0), 0, v.AM - 1) }),
      tip: ([, y]) => ({ len: clamp(Math.round((A[1] - y) / S), 40, 120) }),
    },
    press: { broken: (v) => ({ broken: v.broken ? 0 : 1 }) },
    draw: (v) => {
      const B = [round(v.AM * (145 / 275), 3), round(v.ME * (130.5 / 220), 3)];
      const h = v.broken ? brokenAt(v.AH, v.ME, v.AM, B) : slopeAt(v.AH, v.ME, v.AM);
      const shape = (x) => (x >= v.AM ? v.ME : v.broken ? brokenAt(x, v.ME, v.AM, B) : slopeAt(x, v.ME, v.AM));
      const knock = knockOf(v.AH, v.len, shape);
      const P = ([x, y]) => `${round(A[0] + S * x, 2)} ${round(A[1] - S * y, 2)}`;
      let svg = `<rect width="${VIEW[0]}" height="${VIEW[1]}" fill="#f6f1e8"/><path d="M0 ${A[1]}H${VIEW[0]}" stroke="#c9a877" stroke-width="4"/>`;
      svg += `<path d="M${P([0, 0])}L${v.broken ? `${P(B)}L` : ''}${P([v.AM, v.ME])}L${VIEW[0]} ${round(A[1] - S * v.ME, 2)}" fill="none" stroke="${BLUE}" stroke-width="5"/>`;
      svg += `<path d="M${P([v.AM, 0])}L${P([v.AM, v.ME])}" stroke="${GREY}" stroke-width="3" stroke-dasharray="6 5"/>`;
      svg += `<path d="M${P([v.AH, 0])}L${P([v.AH, h])}" stroke="#8a93ab" stroke-width="6"/>`;
      svg += `<path d="M${P([v.AH, 0])}L${P([v.AH, v.len])}" stroke="${ORANGE}" stroke-width="5" stroke-linecap="round"/>`;
      svg +=
        gripSvg('hinge', A[0] + S * v.AH, A[1] + 14, 'x') + gripSvg('tip', A[0] + S * v.AH + 22, A[1] - S * v.len, 'y');
      svg +=
        gripSvg('wall', A[0] + S * v.AM, A[1] - 30, 'x') + gripSvg('top', A[0] + S * v.AM + 24, A[1] - S * v.ME, 'y');
      svg += `<g data-press="broken" transform="translate(20 14)"><rect width="170" height="44" rx="12" fill="${v.broken ? ORANGE : BLUE}"/>${textSvg(85, 29, v.broken ? 'Toit droit' : 'Toit brisé', { size: 19, cls: 'mv-lab-white' })}</g>`;
      const free = knock === null;
      return {
        formula: v.broken
          ? '$A$, $B$, $E$ ne sont pas alignés : pas de Thalès'
          : `$HK = ${v.ME} \\times ${texN(v.AH)} \\div ${v.AM} = ${texN(round(h, 2), 2)}$ cm`,
        tone: v.broken ? 'no' : 'ok',
        svg,
        lines: [
          `La question : la trappe de ${txtN(v.len)} cm, contre la place de ${txtN(round(h, 2), 2)} cm au-dessus de $H$.`,
          v.broken
            ? 'Sur le toit brisé, la perche mesure la place : la pente plie en $B$.'
            : 'Debout : rotation, la longueur reste. Au-dessus de $H$ : deux perpendiculaires, puis Thalès.',
          free
            ? 'Ouverte, la trappe passe sans toucher.'
            : `Ouverte, la trappe bute à environ ${txtN(Math.round(knock * 10) / 10)}°.`,
        ],
      };
    },
  };
}

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'etabli', first } = {}) => ({
  prefix: 'mv',
  kind,
  ...(kind === 'rampe' ? rampBench(first) : kind === 'toit' ? roofBench(first) : workbench()),
});
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
