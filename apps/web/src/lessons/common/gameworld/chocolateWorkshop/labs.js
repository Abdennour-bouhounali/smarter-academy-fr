/**
 * « La chocolaterie » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the story's own things moved by hand. The window's `lab` carries its kind (`{ kind,
 * first }`, the story's): 'boule' — a ball whose rim he pulls, its cylinders of radius r and height r beside it (one
 * full, one a third); 'exacte' — the tempering tube, the volume kπ poured, his clip, the label to the unit or the tenth;
 * 'decomposer' — a piece on the guitar, the wire slid and the cut pressed; 'assemblage' — the window's pieces, + or −,
 * the tower's cylinder stretched. A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { cutStack, jointsOf, kBall, kCone, kCyl, round, stackH, stackK, stackSvg, texN, txtN } from './field';

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const ORANGE = '#f08a24';
const btn = (id, text, x, y, on = false, w = 150) =>
  `<g data-press="${id}" transform="translate(${x} ${y})"><rect width="${w}" height="40" rx="12" fill="${on ? BLUE : '#fff'}" stroke="${BLUE}" stroke-width="2.5"/>${textSvg(w / 2, 26, text, { size: 15, cls: on ? 'is-white' : '' })}</g>`;

// ───────────────────────── 'boule': the ball and its cylinders ─────────────────────────

const BK = 16; // px a cm
const BC = [190, 185]; // the ball’s centre

function bouleBench(first = 1.5) {
  return {
    tag: 'Tire le bord de la boule',
    first: { r: first },
    vars: [
      {
        id: 'r',
        before: 'rayon',
        after: 'cm',
        min: 0.5,
        max: 11,
        digits: 1,
        size: 4,
        slider: true,
        hook: 'data-cw-lab-r',
      },
    ],
    cases: [
      { label: 'une truffe : $r = 1{,}5$', set: { r: 1.5 } },
      { label: 'piège : un diamètre de 9 cm', set: { r: 4.5 } },
      { label: 'la sphère de la vitrine', set: { r: 10.5 } },
    ],
    quests: [
      { ask: 'Fais une boule de $121{,}5\\pi$ cm³.', ok: (v) => v.r === 4.5 },
      { ask: 'Double le rayon de la truffe : regarde le volume.', ok: (v) => v.r === 3 },
    ],
    settle: (v) => ({ r: clamp(round(v.r, 1), 0.5, 11) }),
    view: VIEW,
    drag: { rim: ([x]) => ({ r: clamp(Math.round(((x - BC[0]) / BK) * 2) / 2, 0.5, 11) }) },
    draw: (v) => {
      const r = v.r;
      const rp = r * BK;
      const k = kBall(r);
      let svg = `<circle cx="${BC[0]}" cy="${BC[1]}" r="${rp}" class="cw-choc"/><path d="M${BC[0] - rp} ${BC[1]}A${rp} ${rp * 0.28} 0 0 0 ${BC[0] + rp} ${BC[1]}" class="cw-equator"/>`;
      svg += `<line x1="${BC[0]}" y1="${BC[1]}" x2="${BC[0] + rp}" y2="${BC[1]}" stroke="${ORANGE}" stroke-width="3"/>${textSvg(BC[0] + rp / 2, BC[1] - 10, `${txtN(r)} cm`, { size: 15 })}`;
      svg += gripSvg('rim', BC[0] + rp, BC[1], 'x');
      // its two cylinders of radius r and height r, half the scale: one full, the next a third
      const ck = 7;
      const w = r * ck;
      for (const [i, frac] of [
        [0, 1],
        [1, 1 / 3],
      ]) {
        const cx = 455 + i * 180;
        const base = 330;
        svg += `<rect x="${cx - w}" y="${base - w}" width="${2 * w}" height="${w}" fill="#fff" stroke="${BLUE}" stroke-width="3"/><rect x="${cx - w}" y="${base - w * frac}" width="${2 * w}" height="${w * frac}" class="cw-choc"/>`;
        svg += textSvg(cx, base + 26, i ? 'un tiers' : 'un cylindre', { size: 14 });
      }
      return {
        formula: `$V = \\frac{4}{3} \\times \\pi \\times ${texN(r)}^3 = ${texN(k)}\\pi$`,
        tone: 'ok',
        svg,
        lines: [
          `Le diamètre mesure ${txtN(2 * r)} cm : le rayon est sa moitié.`,
          `Un cylindre de rayon ${txtN(r)} cm et de hauteur ${txtN(r)} cm : $${texN(round(r ** 3))}\\pi$ cm³.`,
          `La boule en vaut quatre tiers : $${texN(k)}\\pi \\approx ${texN(round(k * Math.PI, 1))}$ cm³.`,
        ],
      };
    },
  };
}

// ───────────────────────── 'exacte': the tube, the clip, the label ─────────────────────────

const TK = 1.6; // px a cm³
const TY = 340; // 0 cm³
const tY = (x) => TY - TK * x;

function exacteBench(first = 24) {
  return {
    tag: 'Règle la machine, pose le repère',
    first: { k: first, c: 75, d: 0 },
    vars: [
      { id: 'k', before: 'valeur exacte', after: 'π cm³', min: 0, max: 63, digits: 2, size: 4, hook: 'data-cw-lab-k' },
      { id: 'c', before: 'repère', after: 'cm³', min: 0, max: 200, digits: 1, size: 5, hook: 'data-cw-lab-c' },
    ],
    cases: [
      { label: 'le cône : $24\\pi$', set: { k: 24 } },
      { label: 'le cylindre : $50\\pi$', set: { k: 50 } },
      { label: 'piège : huit truffes, $36\\pi$', set: { k: 36 } },
    ],
    quests: [
      { ask: 'Règle la machine pour que l’écran affiche $100{,}530\\ldots$', ok: (v) => v.k === 32 },
      { ask: 'Pose le repère au dixième sur $10\\pi$.', ok: (v) => v.k === 10 && v.c === 31.4 },
    ],
    settle: (v) => ({ k: clamp(round(v.k, 2), 0, 63), c: clamp(round(v.c, 1), 0, 200) }),
    view: VIEW,
    drag: { clip: ([, y]) => ({ c: clamp(Math.round((TY - y) / TK), 0, 200) }) },
    press: { prec: (v) => ({ d: v.d ? 0 : 1 }) },
    draw: (v) => {
      const level = v.k * Math.PI;
      const label = round(Math.round(level * 10 ** v.d) / 10 ** v.d, 1);
      let svg = `<rect x="90" y="${tY(200) - 8}" width="70" height="${200 * TK + 14}" rx="10" fill="#fff" stroke="${BLUE}" stroke-width="3"/>`;
      svg += `<rect x="93" y="${tY(Math.min(level, 200))}" width="64" height="${Math.min(level, 200) * TK}" class="cw-choc"/>`;
      for (let g = 0; g <= 200; g += 10)
        svg += `<line x1="90" y1="${tY(g)}" x2="${g % 50 ? 104 : 114}" y2="${tY(g)}" stroke="#16203d" stroke-width="1.5"/>${g % 50 ? '' : textSvg(80, tY(g) + 5, String(g), { size: 13, anchor: 'end' })}`;
      svg += `<line x1="160" y1="${tY(v.c)}" x2="230" y2="${tY(v.c)}" stroke="${ORANGE}" stroke-width="3"/>${gripSvg('clip', 240, tY(v.c), 'y')}${textSvg(258, tY(v.c) + 6, txtN(v.c, 1), { size: 15, anchor: 'start' })}`;
      svg += `<rect x="360" y="60" width="300" height="90" rx="12" fill="#fffaf2" stroke="#cdb79c" stroke-width="2"/>${textSvg(510, 96, 'étiquette', { size: 14 })}${textSvg(510, 132, `${txtN(label, 1)} cm³`, { size: 26 })}`;
      svg += btn('prec', v.d ? 'au dixième' : 'au cm³', 435, 180, true);
      const good = Math.abs(v.c - label) < 1e-9;
      return {
        formula: `$${texN(v.k)}\\pi \\approx ${texN(label)} \\text{ cm}^3$`,
        tone: good ? 'ok' : '',
        svg,
        lines: [
          `La valeur exacte garde $\\pi$ : $${texN(v.k)}\\pi$ cm³.`,
          `La touche $\\pi$ donne $${texN(round(level, 3))}\\ldots$ : on arrondit ${v.d ? 'au dixième' : 'au cm³'} à la fin.`,
          good ? 'Ton repère est sur l’arrondi.' : `Ton repère à ${txtN(v.c, 1)} n’est pas sur l’arrondi.`,
        ],
      };
    },
  };
}

// ───────────────────────── 'decomposer': the wire on a piece ─────────────────────────

const cyl = (r, h) => ({ kind: 'cyl', r, h });
const cone = (r, h) => ({ kind: 'cone', r, h });
const PIECES = {
  tour: { name: 'la tour', stack: [cyl(2, 10), cone(2, 3)] },
  donjon: { name: 'le donjon', stack: [{ kind: 'pave', w: 6, d: 6, h: 2 }, cyl(2, 10), cone(2, 3)] },
  bouchee: { name: 'la bouchée', stack: [cyl(1.5, 2), { kind: 'dome', r: 1.5 }] },
  pot: { name: 'le pot', stack: [{ ...cyl(4, 6), hole: { kind: 'coneDown', r: 4, h: 6, from: 0 } }] },
  gobelet: { name: 'le gobelet', stack: [{ kind: 'frustum', r: 1.5, r2: 2.5, h: 4 }] },
};
const NAME = {
  cyl: 'un cylindre',
  cone: 'un cône',
  coneDown: 'un cône',
  dome: 'une demi-boule',
  domeDown: 'une demi-boule',
  ball: 'une boule',
  pave: 'un pavé droit',
  pyr: 'une pyramide',
  frustum: 'aucun moule : un cône dont on a coupé la pointe',
};
const GK = 18; // px a cm
const GB = 340; // the turntable

function decomposerBench(first = 'tour') {
  return {
    tag: 'Glisse le fil, puis coupe',
    first: { p: first, c: 0.5, cut: 0 },
    vars: [
      {
        id: 'c',
        before: 'fil à',
        after: 'cm',
        min: 0.5,
        max: (v) => stackH(PIECES[v.p].stack),
        digits: 1,
        size: 4,
        hook: 'data-cw-lab-c',
      },
    ],
    cases: [
      { label: 'la tour', set: { p: 'tour', c: 0.5, cut: 0 } },
      { label: 'le donjon', set: { p: 'donjon', c: 0.5, cut: 0 } },
      { label: 'le pot creux', set: { p: 'pot', c: 0.5, cut: 0 } },
      { label: 'piège : le gobelet', set: { p: 'gobelet', c: 0.5, cut: 0 } },
    ],
    quests: [
      { ask: 'Coupe la tour à sa jonction.', ok: (v) => v.p === 'tour' && v.cut === 1 && v.c === 10 },
      { ask: 'Coupe le donjon sous son toit.', ok: (v) => v.p === 'donjon' && v.cut === 1 && v.c === 12 },
    ],
    settle: (v) => ({ c: clamp(Math.round(v.c * 2) / 2, 0.5, Math.max(0.5, stackH(PIECES[v.p].stack) - 0.5)) }),
    view: VIEW,
    drag: {
      wire: ([, y], v) => ({
        c: clamp(Math.round(((GB - y) / GK) * 2) / 2, 0.5, stackH(PIECES[v.p].stack) - 0.5),
        cut: 0,
      }),
    },
    press: { piece: (v, id) => ({ p: id, c: 0.5, cut: 0 }), cut: () => ({ cut: 1 }) },
    draw: (v) => {
      const { stack, name } = PIECES[v.p];
      const { atJoint, lower, upper } = cutStack(stack, v.c);
      const split = v.cut === 1 && atJoint;
      let svg = '';
      if (split) {
        svg += stackSvg(lower, 190, GB, GK).svg + stackSvg(upper, 330, GB, GK).svg;
      } else svg += stackSvg(stack, 250, GB, GK).svg;
      const y = GB - v.c * GK;
      svg += `<line x1="130" y1="${y}" x2="380" y2="${y}" stroke="${ORANGE}" stroke-width="3"/>${gripSvg('wire', 395, y, 'y')}${textSvg(415, y + 6, `${txtN(v.c)} cm`, { size: 15, anchor: 'start' })}`;
      Object.keys(PIECES).forEach(
        (id, i) => (svg += btn(`piece:${id}`, PIECES[id].name, 470, 20 + i * 46, id === v.p, 120)),
      );
      svg += btn('cut', 'Couper', 600, 20, true, 100);
      const parts = stack.map((s) => NAME[s.kind]);
      const lines = [`${name[0].toUpperCase()}${name.slice(1)} : ${parts.join(', ')}.`];
      if (stack[0].hole) lines.push('Son creux, en pointillés, est un cône retiré du cylindre.');
      if (!jointsOf(stack).length && !stack[0].hole) lines.push('Pas de jonction : un seul solide.');
      if (v.cut === 1)
        lines.push(
          atJoint
            ? `Coupé à ${txtN(v.c)} cm : une jonction, deux morceaux nets.`
            : `À ${txtN(v.c)} cm, le fil passe au milieu d’un solide.`,
        );
      const formula =
        stack[0].kind === 'frustum'
          ? '$\\text{deux disques de rayons différents}$'
          : `$\\text{${name}} = ${parts.map((p) => `\\text{${p.split(' :')[0]}}`).join(' + ')}$`;
      return { formula, tone: v.cut ? (atJoint ? 'ok' : 'no') : '', svg, lines };
    },
  };
}

// ───────────────────────── 'assemblage': + or − ─────────────────────────

const AK = 16;
const AB = 340;
const ASSEMBLY = {
  tour: 'la tour',
  pot: 'le pot à pralines',
  bloc: 'le bloc à truffes',
  coffret: 'le coffret',
};
function assemblageBench(first = 'tour') {
  return {
    tag: 'Choisis une pièce, étire la tour',
    first: { p: first, h: 10 },
    vars: [
      {
        id: 'h',
        before: 'cylindre de la tour',
        after: 'cm',
        min: 1,
        max: 15,
        digits: 1,
        size: 4,
        hook: 'data-cw-lab-h',
      },
    ],
    cases: [
      { label: 'la tour', set: { p: 'tour', h: 10 } },
      { label: 'le pot creusé', set: { p: 'pot' } },
      { label: 'le bloc à truffes', set: { p: 'bloc' } },
      { label: 'piège : l’air du coffret', set: { p: 'coffret' } },
    ],
    quests: [
      { ask: 'Étire la tour pour qu’elle contienne $56\\pi$ cm³.', ok: (v) => v.p === 'tour' && v.h === 13 },
      { ask: 'Montre une pièce dont on retranche un creux.', ok: (v) => v.p === 'pot' || v.p === 'bloc' },
    ],
    settle: (v) => ({ h: clamp(Math.round(v.h * 2) / 2, 1, 15) }),
    view: VIEW,
    drag: { top: ([, y]) => ({ p: 'tour', h: clamp(Math.round(((AB - y) / AK) * 2) / 2, 1, 15) }) },
    press: { piece: (v, id) => ({ p: id }) },
    draw: (v) => {
      let svg = '';
      let formula;
      let lines;
      if (v.p === 'tour') {
        const st = [cyl(2, v.h), cone(2, 3)];
        svg += stackSvg(st, 200, AB, AK).svg;
        const y = AB - v.h * AK;
        svg += gripSvg('top', 280, y, 'y');
        const k = stackK(st).k;
        formula = `$${texN(kCyl(2, v.h))}\\pi + ${texN(kCone(2, 3))}\\pi = ${texN(k)}\\pi$`;
        lines = [
          `Le cylindre : $\\pi \\times 2^2 \\times ${texN(v.h)} = ${texN(kCyl(2, v.h))}\\pi$ cm³.`,
          'Le cône posé dessus est en chocolat : on ajoute.',
          `$${texN(k)}\\pi \\approx ${texN(round(k * Math.PI, 1))}$ cm³.`,
        ];
      } else if (v.p === 'pot') {
        svg += stackSvg([{ ...cyl(4, 6), hole: { kind: 'coneDown', r: 4, h: 6, from: 0 } }], 200, AB, AK).svg;
        formula = '$96\\pi - 32\\pi = 64\\pi$';
        lines = ['Le cône creusé n’est pas en chocolat : on retranche.', '$64\\pi \\approx 201$ cm³.'];
      } else if (v.p === 'bloc') {
        svg += stackSvg(
          [{ kind: 'pave', w: 8, d: 8, h: 3, hole: { kind: 'domeDown', r: 1.5, from: 1.5, n: 4 } }],
          200,
          AB,
          AK,
        ).svg;
        formula = '$192 - 9\\pi$';
        lines = [
          'Quatre demi-boules de $2{,}25\\pi$ : $9\\pi$ retranché.',
          '192 n’a pas de $\\pi$ : on garde $192 - 9\\pi$.',
          '$192 - 9\\pi \\approx 163{,}7$ cm³.',
        ];
      } else {
        svg += stackSvg([{ kind: 'pave', w: 9, d: 6, h: 3 }], 200, AB, AK, 'cw-boxside').svg;
        for (let i = 0; i < 3; i += 1) svg += `<circle cx="${152 + i * 48}" cy="${AB - 24}" r="24" class="cw-choc"/>`;
        formula = '$162 - 27\\pi$';
        lines = ['L’air, c’est la boîte sans les truffes : une différence.', '$162 - 27\\pi \\approx 77{,}2$ cm³.'];
      }
      Object.keys(ASSEMBLY).forEach(
        (id, i) => (svg += btn(`piece:${id}`, ASSEMBLY[id], 470, 30 + i * 56, id === v.p, 200)),
      );
      return { formula, tone: 'ok', svg, lines };
    },
  };
}

const BENCHES = { boule: bouleBench, exacte: exacteBench, decomposer: decomposerBench, assemblage: assemblageBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'boule', first = 1.5 } = {}) => ({ prefix: 'cw', kind, ...BENCHES[kind](first) });
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
