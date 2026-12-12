/**
 * « La maquette du parc » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the story's own things moved by hand. The window's `lab` carries its kind (`{ kind,
 * first }`, the story's): 'vues' — « Le chantier de blocs », a 3 × 3 build of foam cubes whose three views follow live,
 * every build with the same face and top views one after the other; 'patron' — « La table de pliage », a net of the
 * cube (the eleven, and two that do not close), the abri, the pyramid, folded by a grip; 'cavaliere' — « L’affiche à
 * dessiner », a solid drawn with HIS coefficient and angle, the hidden edges dashed by the visibility test. A bench only
 * shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import {
  BLUE,
  PYR_FOLD,
  TINT,
  abriNet,
  abriSolid,
  allAt,
  bumps,
  buildsFor,
  cav,
  cubeNet,
  cubes,
  faceView,
  folded,
  hiddenParts,
  leftView,
  matView,
  miniBuild,
  netSvg,
  pave,
  pyrNet,
  pyramid,
  round,
  topView,
  txtN,
  viewSvg,
} from './field';

const VIEW = [720, 370];
const ORANGE = '#f08a24';

// ───────────────────────── 'vues': the builder of blocks ─────────────────────────

/** A build as 9 digits (row 0 in front, file 0 on the left) ↔ its rows. PURE. */
export const rowsOf = (g) => [0, 1, 2].map((r) => [0, 1, 2].map((c) => Number(g[r * 3 + c])));
export const gOf = (rows) => rows.flat().join('');
const dash = (v) => v.join('-');

function vuesBench() {
  const muret = {
    face: [2, 3, 1],
    top: [
      [1, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
  };
  return {
    tag: 'Touche une case : sa colonne monte (après 4, elle repart à 0)',
    first: { g: '123000000', k: 0 },
    vars: [],
    cases: [
      { label: 'l’escalier', set: { g: '123000000', k: 0 } },
      { label: 'le muret de Noham', set: { g: '231230000', k: 0 } },
      { label: 'piège : le muret de 8', set: { g: '231110000', k: 0 } },
    ],
    quests: [
      {
        ask: 'Fais un tas de 5 blocs dont la vue de face est un carré de 2 sur 2.',
        ok: (v) => cubes(rowsOf(v.g)) === 5 && dash(faceView(rowsOf(v.g)).filter((h) => h)) === '2-2',
      },
      {
        ask: 'Fais un muret de 8 blocs : face 2-3-1, dessus deux rangées de 3 et 2.',
        ok: (v) =>
          cubes(rowsOf(v.g)) === 8 &&
          dash(faceView(rowsOf(v.g))) === '2-3-1' &&
          JSON.stringify(topView(rowsOf(v.g))) === JSON.stringify(muret.top),
      },
    ],
    view: VIEW,
    press: {
      cell: (v, i) => {
        const g = v.g.split('').map(Number);
        g[Number(i)] = (g[Number(i)] + 1) % 5;
        return { g: g.join('') };
      },
      other: (v) => {
        const rows = rowsOf(v.g);
        const all = buildsFor(faceView(rows), topView(rows));
        const at = all.findIndex((b) => gOf(b) === v.g);
        return { g: gOf(all[(at + 1) % all.length]) };
      },
    },
    draw: (v) => {
      const rows = rowsOf(v.g);
      const n = cubes(rows);
      let svg = '';
      // the grid in cavalier, 56 px a metre, its cells pressed
      const m = 56;
      const o = [60, 330];
      const P = ([x, y, z]) => {
        const [X, Y] = cav([x, y, z]);
        return [round(o[0] + m * X, 1), round(o[1] - m * Y, 1)];
      };
      for (let r = 2; r >= 0; r -= 1)
        for (let c = 0; c < 3; c += 1) {
          const cell = [P([c, 0, r]), P([c + 1, 0, r]), P([c + 1, 0, r + 1]), P([c, 0, r + 1])];
          svg += `<g data-press="cell:${r * 3 + c}"><polygon points="${cell.map((p) => p.join(',')).join(' ')}" fill="#f6f4ea" stroke="#c9c3a4" stroke-width="2"/></g>`;
        }
      svg += `<g style="pointer-events:none">${miniBuild(rows, { x: o[0], y: o[1], m })}</g>`;
      for (let r = 0; r < 3; r += 1)
        for (let c = 0; c < 3; c += 1) {
          const [x, y] = P([c + 0.5, rows[r][c], r + 0.5]);
          svg += `<g data-press="cell:${r * 3 + c}"><circle cx="${x}" cy="${y}" r="13" fill="#fff" fill-opacity=".85" stroke="${BLUE}" stroke-width="2"/>${textSvg(x, y + 5, String(rows[r][c]), { size: 13 })}</g>`;
        }
      // the three views
      svg += viewSvg(faceView(rows), { x: 330, y: 70, u: 22, kind: 'face', title: 'face', cols: 3, rowsN: 4 });
      svg += viewSvg(topView(rows), { x: 450, y: 70, u: 22, kind: 'top', title: 'dessus', cols: 3, rowsN: 3 });
      svg += viewSvg(leftView(rows), { x: 570, y: 70, u: 22, kind: 'face', title: 'gauche', cols: 3, rowsN: 4 });
      const all = n ? buildsFor(faceView(rows), topView(rows)) : [];
      svg += `<g data-press="other" transform="translate(400 250)"><rect width="250" height="46" rx="12" fill="${BLUE}"/>${textSvg(125, 30, `🔁 Autre solide (${all.length})`, { size: 16, cls: 'is-white' })}</g>`;
      const least = all.length ? Math.min(...all.map(cubes)) : 0;
      const most = all.length ? Math.max(...all.map(cubes)) : 0;
      return {
        formula: `$\\text{face : } ${faceView(rows).join('\\text{-}')} \\cdot \\text{gauche : } ${leftView(rows).join('\\text{-}')} \\cdot ${n} \\text{ blocs}$`,
        tone: all.length > 1 ? 'no' : 'ok',
        svg,
        lines: n
          ? [
              `${all.length} tas ${all.length > 1 ? 'ont' : 'a'} ces vues de face et de dessus : de ${least} à ${most} blocs.`,
              all.length > 1 ? 'Deux vues ne suffisent pas : des blocs se cachent.' : 'Ici, deux vues suffisent.',
            ]
          : ['Le terrain est vide : touche une case.'],
      };
    },
  };
}

// ───────────────────────── 'patron': the folding table ─────────────────────────

/** The eleven nets of the cube, then two cartons that do not close, then the abri and the pyramid. */
export const NETS = [
  // a row of four, one square above (over file a) and one below (under file b): six shapes up to turning over
  ...[
    [0, 0],
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 1],
    [1, 2],
  ].map(([a, b]) => ({
    name: '1-4-1',
    cells: [
      [0, 1],
      [1, 1],
      [2, 1],
      [3, 1],
      [a, 0],
      [b, 2],
    ],
  })),
  ...[1, 2, 3].map((b) => ({
    name: '2-3-1',
    cells: [
      [0, 0],
      [1, 0],
      [1, 1],
      [2, 1],
      [3, 1],
      [b, 2],
    ],
  })),
  {
    name: '2-2-2',
    cells: [
      [0, 0],
      [1, 0],
      [1, 1],
      [2, 1],
      [2, 2],
      [3, 2],
    ],
  },
  {
    name: '3-3',
    cells: [
      [0, 0],
      [1, 0],
      [2, 0],
      [2, 1],
      [3, 1],
      [4, 1],
    ],
  },
  {
    name: 'bande',
    cells: [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
      [1, 1],
      [2, 1],
    ],
    bad: true,
  },
  {
    name: 'rectangle',
    cells: [
      [0, 0],
      [1, 0],
      [2, 0],
      [0, 1],
      [1, 1],
      [2, 1],
    ],
    bad: true,
  },
  { name: 'abri', abri: true },
  { name: 'pyramide', pyr: true },
];
/** The net of the bench's index and its folded state at `a` % of its closing. PURE. */
export function netAt(i, a) {
  const N = NETS[i];
  if (N.abri) {
    const net = abriNet();
    const goal = { toitG: 126.8699, toitD: 126.8699, pignonAv: 90, pignonAr: 90 };
    return { net, angles: Object.fromEntries(Object.entries(goal).map(([k, x]) => [k, (x * a) / 100])), s: 14 };
  }
  if (N.pyr) {
    const net = pyrNet(['S', 'E', 'N', 'W']);
    return { net, angles: allAt(net, (PYR_FOLD.lat * a) / 100), s: 9 };
  }
  const net = cubeNet(N.cells);
  return { net, angles: allAt(net, (90 * a) / 100), s: 44 };
}

function patronBench() {
  const CROSS = NETS.findIndex(
    (n) =>
      JSON.stringify(n.cells) ===
      JSON.stringify([
        [0, 1],
        [1, 1],
        [2, 1],
        [3, 1],
        [1, 0],
        [1, 2],
      ]),
  );
  const isCube = (i) => i < 11;
  return {
    tag: 'Tire la poignée pour plier ; « Carton suivant » en change',
    first: { i: CROSS, a: 0 },
    vars: [{ id: 'a', before: 'pliage', after: '%', min: 0, max: 100, size: 3, slider: true }],
    cases: [
      { label: 'la croix', set: { i: CROSS, a: 0 } },
      { label: 'l’abri', set: { i: NETS.length - 2, a: 0 } },
      { label: 'la pyramide', set: { i: NETS.length - 1, a: 0 } },
      { label: 'piège : la bande', set: { i: NETS.findIndex((n) => n.name === 'bande'), a: 0 } },
    ],
    quests: [
      {
        ask: 'Ferme un patron du cube qui n’est pas une croix.',
        ok: (v) => isCube(v.i) && v.i !== CROSS && v.a === 100,
      },
      {
        ask: 'Plie un carton de six carrés qui ne se ferme pas.',
        ok: (v) => Boolean(NETS[v.i].bad) && v.a === 100,
      },
    ],
    settle: (v) => ({ a: clamp(Math.round(v.a), 0, 100) }),
    view: VIEW,
    drag: { fold: ([, y]) => ({ a: clamp(Math.round(((330 - y) / 260) * 100), 0, 100) }) },
    press: { next: (v) => ({ i: (v.i + 1) % NETS.length, a: 0 }) },
    draw: (v) => {
      const { net, angles, s } = netAt(v.i, v.a);
      const pts3 = folded(net, angles);
      const red = v.a === 100 ? bumps(pts3).flat() : [];
      const xs = Object.values(pts3)
        .flat()
        .map((p) => p[0]);
      const zs = Object.values(pts3)
        .flat()
        .map((p) => p[2]);
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
      const cz = (Math.min(...zs) + Math.max(...zs)) / 2;
      const view = matView(s, 280 - s * cx, 210 + s * 0.8 * cz);
      let svg = netSvg(pts3, view, { tone: (id) => (red.includes(id) ? 'is-red' : '') });
      svg += `<line x1="620" y1="70" x2="620" y2="330" stroke="#c9d4f2" stroke-width="6" stroke-linecap="round"/>`;
      svg += gripSvg('fold', 620, round(330 - (260 * v.a) / 100, 1), 'y');
      svg += `<g data-press="next" transform="translate(470 10)"><rect width="230" height="44" rx="12" fill="${BLUE}"/>${textSvg(115, 29, 'Carton suivant ▸', { size: 16, cls: 'is-white' })}</g>`;
      const n = net.faces.length;
      const shut = v.a === 100 && !red.length;
      return {
        formula: `$\\text{carton } ${v.i + 1} \\cdot ${n} \\text{ faces} \\cdot \\text{${v.a < 100 ? 'en pliage' : shut ? 'fermé' : 'ouvert'}}$`,
        tone: v.a === 100 && red.length ? 'no' : 'ok',
        svg,
        lines:
          v.a < 100
            ? [`Plié à ${v.a} % : tire la poignée jusqu’en haut.`]
            : shut
              ? ['Chaque face à sa place, aucune ne se recouvre : c’est un patron.']
              : ['Deux faces tombent au même endroit, en rouge : ce n’est pas un patron.'],
      };
    },
  };
}

// ───────────────────────── 'cavaliere': the poster to draw ─────────────────────────

/** The solids of the bench (cm). */
const BENCH_SOLIDS = {
  estrade: { name: 'l’estrade', make: () => pave(6, 2, 4), d: 4 },
  abri: { name: 'l’abri', make: () => abriSolid(), d: 13 },
  pyr: { name: 'la pyramide', make: () => pyramid(10, 11), d: 10 },
};
const ORDER = Object.keys(BENCH_SOLIDS);

function cavaliereBench() {
  return {
    tag: 'Change le coefficient et l’angle, ou tire le bout de la fuyante',
    first: { s: 'estrade', k: 0.5, a: 45 },
    vars: [
      { id: 'k', before: '$k =$', min: 0.3, max: 1, digits: 2, size: 4, slider: true },
      { id: 'a', before: 'angle', after: '°', min: 30, max: 60, size: 2, slider: true },
    ],
    cases: [
      { label: 'l’estrade', set: { s: 'estrade', k: 0.5, a: 45 } },
      { label: 'l’abri', set: { s: 'abri', k: 0.5, a: 45 } },
      { label: 'la pyramide', set: { s: 'pyr', k: 0.5, a: 45 } },
      { label: 'piège : $k = 1$', set: { s: 'estrade', k: 1, a: 45 } },
    ],
    quests: [
      {
        ask: 'Trouve le coefficient qui dessine la fuyante de l’estrade à 3 cm.',
        ok: (v) => v.s === 'estrade' && Math.abs(v.k * 4 - 3) < 1e-9,
      },
      {
        ask: 'Mets en vue le pan gauche du toit de l’abri en changeant l’angle.',
        ok: (v) => v.s === 'abri' && !hiddenParts(abriSolid(), v.k, v.a).faces[1],
      },
    ],
    settle: (v) => ({ k: clamp(round(v.k, 2), 0.3, 1), a: clamp(Math.round(v.a), 30, 60) }),
    view: VIEW,
    drag: {
      end: ([x, y], v) => {
        const B = BENCH_SOLIDS[v.s];
        const u = 300 / (B.d + 12);
        const o = [120, 320];
        const dx = (x - o[0] - 6 * u) / u;
        const dy = (o[1] - y) / u;
        return {
          k: clamp(round(Math.hypot(dx, dy) / B.d, 2), 0.3, 1),
          a: clamp(Math.round((Math.atan2(dy, dx) * 180) / Math.PI), 30, 60),
        };
      },
    },
    press: { solid: (v) => ({ s: ORDER[(ORDER.indexOf(v.s) + 1) % ORDER.length] }) },
    draw: (v) => {
      const B = BENCH_SOLIDS[v.s];
      const solid = B.make();
      const hid = hiddenParts(solid, v.k, v.a);
      const u = 300 / (B.d + 12);
      const o = [120, 320];
      const P = (p) => {
        const [X, Y] = cav(p, v.k, v.a);
        return [round(o[0] + u * X, 1), round(o[1] - u * Y, 1)];
      };
      let svg = '';
      solid.F.forEach((f, i) => {
        if (!hid.faces[i])
          svg += `<polygon points="${f.map((q) => P(solid.V[q]).join(',')).join(' ')}" fill="${TINT.top}" fill-opacity=".6"/>`;
      });
      solid.edges.forEach((e, i) => {
        const [a, b] = [P(solid.V[e.a]), P(solid.V[e.b])];
        svg += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${BLUE}" stroke-width="3.5" stroke-linecap="round" ${hid.edges[i] ? 'stroke-dasharray="9 8"' : ''}/>`;
      });
      // the receding edge from the front-bottom-right corner: its grip
      const right = v.s === 'pyr' ? [10, 0, 0] : [6, 0, 0];
      const far = P([right[0], 0, B.d]);
      svg += `<line x1="${P(right)[0]}" y1="${P(right)[1]}" x2="${far[0]}" y2="${far[1]}" stroke="${ORANGE}" stroke-width="5" stroke-linecap="round"/>`;
      if (v.s !== 'pyr') svg += gripSvg('end', far[0], far[1], 'xy');
      svg += `<g data-press="solid" transform="translate(470 10)"><rect width="230" height="44" rx="12" fill="${BLUE}"/>${textSvg(115, 29, 'Autre solide ▸', { size: 16, cls: 'is-white' })}</g>`;
      const n = hid.edges.filter(Boolean).length;
      const drawnD = round(v.k * B.d, 2);
      return {
        formula: `$k = ${txtN(v.k).replace(',', '{,}')} \\cdot ${v.a}^\\circ$`,
        tone: v.k === 0.5 && v.a === 45 ? 'ok' : 'no',
        svg,
        lines: [
          `${B.name[0].toUpperCase()}${B.name.slice(1)} : profondeur ${txtN(B.d)} cm, fuyante $${txtN(v.k).replace(',', '{,}')} \\times ${B.d} = ${txtN(drawnD).replace(',', '{,}')}$ cm.`,
          `${n} arête${n > 1 ? 's' : ''} cachée${n > 1 ? 's' : ''}, en pointillés.`,
        ],
      };
    },
  };
}

const BENCHES = { vues: vuesBench, patron: patronBench, cavaliere: cavaliereBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'vues' } = {}) => ({
  prefix: 'mq',
  kind,
  ...BENCHES[kind](),
});
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
