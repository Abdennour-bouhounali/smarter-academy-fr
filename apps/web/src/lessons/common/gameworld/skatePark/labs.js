/**
 * « L’ouverture du skatepark » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the story's own things moved by hand. The window's `lab` carries its kind (`{ kind,
 * first }`, the story's): 'combien' — the laser level slid up the small bowl's wall, the points it touches counted;
 * 'racines' — a square deck resized by its corner, its side swung to √a and −√a on the floor's line; 'ramener' — k
 * modules, a strip and a pallet: the strip taken out, the pallet dealt, x² and its solutions. A bench only shows: it
 * never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { round, solutionsOf, texN, txtN } from './field';

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const ORANGE = '#f08a24';

/** What the solutions of x² = a are, written (PURE): the count by the sign of a, then the exact values. */
export function solveLines(a) {
  if (a < 0) return [`${txtN(a)} est négatif : aucune solution.`, 'Un carré n’est jamais négatif.'];
  if (a === 0) return ['0 : une seule solution.', '$x = 0$'];
  const r = Math.sqrt(a);
  const whole = Math.abs(r * 100 - Math.round(r * 100)) < 1e-9;
  return [
    `${txtN(a)} est positif : deux solutions.`,
    whole
      ? `$x = \\sqrt{${texN(a)}} = ${texN(round(r))}$ ou $x = ${texN(round(-r))}$`
      : `$x = \\sqrt{${texN(a)}}$ ou $x = -\\sqrt{${texN(a)}}$`,
  ];
}

// ───────────────────────── 'combien': the laser on the small bowl ─────────────────────────

/** The bowl at 100 px a metre: x from −1,6 to 1,6, y from −0,4 to 2,8; O at (360, 320). */
const B = { k: 100, ox: 360, oy: 320, rim: 1.6 };
const bX = (x) => B.ox + B.k * x;
const bY = (y) => B.oy - B.k * y;

function combienBench(first = 1) {
  const curve = [];
  for (let x = -B.rim; x <= B.rim + 1e-9; x += 0.04) curve.push(`${bX(x).toFixed(1)},${bY(x * x).toFixed(1)}`);
  return {
    tag: 'Monte ou descends le laser le long du poteau',
    first: { a: first },
    vars: [
      {
        id: 'a',
        before: 'hauteur du laser',
        after: 'm',
        min: -0.4,
        max: 2.56,
        digits: 2,
        size: 5,
        slider: true,
        hook: 'data-sp-lab-a',
      },
    ],
    cases: [
      { label: '$x^2 = 1$', set: { a: 1 } },
      { label: '$x^2 = 0$', set: { a: 0 } },
      { label: 'piège : $x^2 = -0{,}3$', set: { a: -0.3 } },
      { label: '$x^2 = 2{,}56$', set: { a: 2.56 } },
    ],
    quests: [
      { ask: 'Règle le laser pour qu’il ne touche qu’un seul point.', ok: (v) => v.a === 0 },
      { ask: 'Règle le laser pour qu’il touche la paroi en 0,7 et en −0,7.', ok: (v) => v.a === 0.49 },
    ],
    settle: (v) => ({ a: clamp(round(v.a, 2), -0.4, 2.56) }),
    view: VIEW,
    drag: { laser: ([, y]) => ({ a: clamp(round((B.oy - y) / B.k, 2), -0.4, 2.56) }) },
    draw: (v) => {
      const sols = solutionsOf(v.a);
      let svg = '';
      for (let i = -16; i <= 16; i += 1)
        svg += `<line x1="${bX(i / 10)}" y1="${bY(-0.4)}" x2="${bX(i / 10)}" y2="${bY(2.8)}" stroke="${i % 5 ? '#eef1f8' : '#dbe2f0'}" stroke-width="1.2"/>`;
      for (let j = -4; j <= 28; j += 1)
        svg += `<line x1="${bX(-1.6)}" y1="${bY(j / 10)}" x2="${bX(1.6)}" y2="${bY(j / 10)}" stroke="${j % 5 ? '#eef1f8' : '#dbe2f0'}" stroke-width="1.2"/>`;
      svg += `<polyline points="${curve.join(' ')}" fill="none" stroke="${BLUE}" stroke-width="4"/>`;
      svg += `<line x1="${bX(-1.6)}" y1="${bY(0)}" x2="${bX(1.6)}" y2="${bY(0)}" stroke="#16203d" stroke-width="2"/>`;
      svg += `<rect x="${bX(-1.6) - 70}" y="${bY(2.8)}" width="10" height="${B.k * 3.2}" rx="4" fill="#c9d2e6"/>`;
      svg += `<line x1="${bX(-1.6) - 52}" y1="${bY(v.a)}" x2="${bX(1.6)}" y2="${bY(v.a)}" stroke="${ORANGE}" stroke-width="3" stroke-dasharray="9 6"/>`;
      for (const s of sols)
        svg += `<line x1="${bX(s)}" y1="${bY(0)}" x2="${bX(s)}" y2="${bY(v.a)}" stroke="${ORANGE}" stroke-width="2"/><circle cx="${bX(s)}" cy="${bY(v.a)}" r="9" fill="#fff3c4" stroke="${ORANGE}" stroke-width="3"/>`;
      svg += gripSvg('laser', bX(-1.6) - 65, bY(v.a), 'y');
      svg += textSvg(bX(1.6) + 16, bY(v.a) + 6, `touchés : ${sols.length}`, {
        anchor: 'start',
        cls: sols.length ? 'is-ok' : 'is-no',
      });
      return { formula: `$x^2 = ${texN(v.a)}$`, tone: sols.length ? 'ok' : 'no', svg, lines: solveLines(v.a) };
    },
  };
}

// ───────────────────────── 'racines': the deck's side swung to √a and −√a ─────────────────────────

/** The deck at 45 px a metre, its top-left at (30, 40); the floor's line from −6 to 6 at 28 px a metre, O at (530, 300). */
const D = { k: 45, x: 30, y: 40 };
const L = { k: 28, ox: 530, oy: 300 };

function racinesBench(first = 2) {
  return {
    tag: 'Agrandis le plateau par son coin',
    first: { a: first },
    vars: [{ id: 'a', before: 'aire', after: 'm²', min: 0.01, max: 30, digits: 4, size: 6, hook: 'data-sp-lab-a' }],
    cases: [
      { label: '16 m²', set: { a: 16 } },
      { label: '2 m²', set: { a: 2 } },
      { label: '6,25 m²', set: { a: 6.25 } },
      { label: 'piège : un côté de 1,41 m', set: { a: 1.9881 } },
    ],
    quests: [
      { ask: 'Fais un plateau dont le côté tombe entre 3 m et 4 m.', ok: (v) => v.a > 9 && v.a < 16 },
      { ask: 'Fais le plateau d’un carré de 2,5 m de côté.', ok: (v) => v.a === 6.25 },
    ],
    settle: (v) => ({ a: clamp(round(v.a, 4), 0.01, 30) }),
    view: VIEW,
    drag: {
      corner: ([x, y]) => {
        const side = Math.max((x - D.x) / D.k, (y - D.y) / D.k);
        return { a: clamp(round(Math.round(side * 10) ** 2 / 100, 2), 0.01, 30) };
      },
    },
    draw: (v) => {
      const r = Math.sqrt(v.a);
      const s = r * D.k;
      let svg = `<rect x="${D.x}" y="${D.y}" width="${s}" height="${s}" fill="#f3e2c4" stroke="${BLUE}" stroke-width="3"/>`;
      svg += textSvg(D.x + s / 2, D.y + s / 2 + 6, `${txtN(v.a)} m²`, { size: s > 80 ? 18 : 13 });
      svg += gripSvg('corner', D.x + s, D.y + s, 'xy');
      svg += `<line x1="${L.ox - 6 * L.k}" y1="${L.oy}" x2="${L.ox + 6 * L.k}" y2="${L.oy}" stroke="#16203d" stroke-width="2"/>`;
      for (let i = -6; i <= 6; i += 1)
        svg += `<line x1="${L.ox + i * L.k}" y1="${L.oy - 6}" x2="${L.ox + i * L.k}" y2="${L.oy + 6}" stroke="#16203d" stroke-width="1.5"/>${i % 2 ? '' : textSvg(L.ox + i * L.k, L.oy + 28, txtN(i), { size: 14 })}`;
      // the side, swung about O to each side, its end marked
      for (const sgn of [1, -1]) {
        const ex = L.ox + sgn * r * L.k;
        svg += `<path d="M${L.ox} ${L.oy} A ${r * L.k} ${r * L.k} 0 0 ${sgn > 0 ? 1 : 0} ${ex} ${L.oy}" fill="none" stroke="${ORANGE}" stroke-width="2" stroke-dasharray="6 5"/>`;
        svg += `<line x1="${L.ox}" y1="${L.oy - 2}" x2="${ex}" y2="${L.oy - 2}" stroke="${BLUE}" stroke-width="6" stroke-linecap="round" opacity="0.7"/><circle cx="${ex}" cy="${L.oy}" r="8" fill="#fff3c4" stroke="${ORANGE}" stroke-width="3"/>`;
      }
      svg += textSvg(
        L.ox,
        L.oy + 62,
        Math.abs(r * 100 - Math.round(r * 100)) < 1e-9
          ? `le côté : ${txtN(round(r))} m`
          : `le côté : environ ${txtN(round(r, 3))} m`,
        { size: 16 },
      );
      const exact = Math.abs(r * 100 - Math.round(r * 100)) < 1e-9;
      return {
        formula: `$x^2 = ${texN(v.a)}$`,
        tone: 'ok',
        svg,
        lines: [
          solveLines(v.a)[1],
          exact
            ? `Le côté mesure exactement ${txtN(round(r))} m.`
            : `$\\sqrt{${texN(v.a)}} \\approx ${texN(round(r, 3))}$ : une valeur approchée seulement.`,
        ],
      };
    },
  };
}

// ───────────────────────── 'ramener': the strip out, the pallet dealt ─────────────────────────

function ramenerBench(k0 = 6, b0 = 10, c0 = 64) {
  const moved = (v) => v.k !== k0 || v.b !== b0 || v.c !== c0;
  return {
    tag: 'Sors la bande, puis distribue la palette',
    first: { k: k0, b: b0, c: c0, step: 0 },
    vars: [
      { id: 'k', before: 'modules', min: 1, max: 8, size: 1, hook: 'data-sp-lab-k' },
      { id: 'b', before: 'bande', after: 'm²', min: 0, max: 40, digits: 1, size: 4, hook: 'data-sp-lab-b' },
      { id: 'c', before: 'palette', after: 'm²', min: 0, max: 99, digits: 1, size: 4, hook: 'data-sp-lab-c' },
    ],
    cases: [
      { label: '$6x^2 + 10 = 64$', set: { k: 6, b: 10, c: 64, step: 0 } },
      { label: '$2x^2 + 3 = 15{,}5$', set: { k: 2, b: 3, c: 15.5, step: 0 } },
      { label: 'piège : $4x^2 + 30 = 26$', set: { k: 4, b: 30, c: 26, step: 0 } },
    ],
    quests: [
      {
        ask: 'Change la palette pour des modules de 3 m de côté.',
        ok: (v) => moved(v) && round(v.c - v.b) === 9 * v.k,
      },
      { ask: 'Trouve une palette qui ne laisse aucune solution.', ok: (v) => v.c < v.b },
    ],
    view: VIEW,
    press: {
      out: () => ({ step: 1 }),
      deal: (v) => ({ step: v.step >= 1 ? 2 : 0 }),
      again: () => ({ step: 0 }),
    },
    draw: (v) => {
      const rest = round(v.c - v.b);
      const a = round(rest / v.k, 4);
      const cols = v.k <= 4 ? v.k : Math.ceil(v.k / 2);
      const size = 62;
      let svg = '';
      for (let i = 0; i < v.k; i += 1) {
        const x = 30 + (i % cols) * (size + 14);
        const y = 30 + Math.floor(i / cols) * (size + 14);
        svg += `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="8" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>${textSvg(x + size / 2, y + size / 2 + 6, v.step === 2 ? txtN(a) : 'x ?', { size: 15, cls: v.step === 2 && a < 0 ? 'is-no' : '' })}`;
      }
      if (v.step === 0)
        svg += `<rect x="30" y="200" width="250" height="56" rx="8" fill="#dfe8fb" stroke="${BLUE}" stroke-width="2"/>${textSvg(155, 235, `bande ${txtN(v.b)} m²`)}`;
      else
        svg += `<rect x="440" y="40" width="160" height="56" rx="8" fill="#eef0f3" stroke="#9aa3b5" stroke-width="2" stroke-dasharray="6 4"/>${textSvg(520, 75, `benne : ${txtN(v.b)} m²`, { size: 15 })}`;
      const shown = v.step === 0 ? v.c : v.step === 1 ? rest : 0;
      svg += `<rect x="440" y="130" width="160" height="110" rx="10" fill="#f3e2c4" stroke="#8a5f2b" stroke-width="2"/>${textSvg(520, 158, 'palette', { size: 15 })}${textSvg(520, 205, txtN(shown), { size: 32, cls: shown < 0 ? 'is-no' : '' })}`;
      const btn = (id, label, x) =>
        `<g data-press="${id}" transform="translate(${x} 290)"><rect width="200" height="46" rx="12" fill="${BLUE}"/>${textSvg(100, 30, label, { size: 16, cls: 'is-white' })}</g>`;
      svg +=
        v.step === 0
          ? btn('out', 'Sortir la bande', 30)
          : v.step === 1
            ? btn('deal', 'Distribuer', 30)
            : btn('again', 'Recommencer', 30);
      const eq =
        v.step === 0
          ? `${v.k}x^2 + ${texN(v.b)} = ${texN(v.c)}`
          : v.step === 1
            ? `${v.k}x^2 = ${texN(rest)}`
            : `x^2 = ${texN(a)}`;
      const lines =
        v.step === 0
          ? ['La bande n’est pas un module : on la sort d’abord.']
          : v.step === 1
            ? [`On retire la bande : $${v.k}x^2 = ${texN(rest)}$`, `Il reste à partager entre les ${v.k} modules.`]
            : [`On divise par ${v.k} : $x^2 = ${texN(a)}$`, ...solveLines(a)];
      return { formula: `$${eq}$`, tone: v.step === 2 ? (a < 0 ? 'no' : 'ok') : '', svg, lines };
    },
  };
}

const BENCHES = { combien: combienBench, racines: racinesBench, ramener: ramenerBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'combien', first = 1 } = {}) => ({
  prefix: 'sp',
  kind,
  ...BENCHES[kind](...[].concat(first)),
});
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
