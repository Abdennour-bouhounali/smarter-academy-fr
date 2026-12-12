/**
 * « Le jeu géant » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the window's rule tried by hand on the story's own things. The window's `lab` carries its
 * kind (`{ kind, first }`, the story's): 'cotes' — « L’agrandisseur »: HIS tile built from three sides beside the game
 * tile (one plane, 9 px per cm), a corner pulled (the three sides × the same number) or a side pulled alone, its gauges,
 * « Poser dessus » the game tile × (shortest ÷ 6) laid by ranks; 'angles' — « La table de découpe »: two guides whose arms
 * he turns, the base slid along the rail (12 px per cm), the tile cut live, the model laid on it when two of his angles
 * are two of the model's, « Détacher les coins » onto the half-disc. A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import {
  CORNER,
  GAME,
  RANK,
  TILE,
  closes,
  cornerOnDisc,
  fromAngles,
  fromSides,
  halfDiscSvg,
  layOn,
  mapTri,
  planeOn,
  ranked,
  same,
  texN,
  tileSvg,
} from './field';

const VIEW = [760, 470];
const fr = (x) => texN(x).replace('{,}', ',');
const frac = (a, b) => `\\dfrac{${texN(a)}}{${b}}`;

// ───────────────────────── bench 1: L’agrandisseur ─────────────────────────

/** His three sides, sorted (PURE). */
const sorted = (v) => [v.a, v.b, v.c].sort((x, y) => x - y);
/** Their quotients by 6, 8, 9 (PURE). */
const quotientsOf = (v) => sorted(v).map((s, i) => s / [6, 8, 9][i]);
/** Is his tile the game's shape? (PURE) */
export const similar = (v) => {
  const q = quotientsOf(v);
  return closes(v.a, v.b, v.c) && same(q[0], q[1]) && same(q[1], q[2]);
};
const round1 = (x) => Math.round(x * 10) / 10;

function cotesBench([a, b, c]) {
  const S9 = 9;
  const GX = 30;
  const BASE_Y = 420;
  const HX = 250;
  const game = planeOn(GAME, 'R', 'B', GX, BASE_Y, S9);
  /** His tile from its sides: the longest at the bottom, its corners named by the side they face (`J` the shortest's). */
  const his = (v) => {
    const s = sorted(v);
    if (!closes(...s)) return null;
    // [RB] faces J (the shortest), [JB] faces R, [JR] faces B: the base is the longest, [JR]
    const t = fromSides(s[2], s[0], s[1], ['R', 'J', 'B']);
    const w = s[2] * S9;
    const h = t.B[1] * S9;
    return mapTri(t, ([x, y]) => {
      let X = x * S9;
      let Y = y * S9;
      if (v.flip) X = w - X;
      if (v.turn) {
        X = w - X;
        Y = h - Y;
      }
      return [HX + X, BASE_Y - Y];
    });
  };
  const sideGrip = (t, v, id) => {
    const ends = Object.keys(t).filter((k) => k !== v);
    const m = [(t[ends[0]][0] + t[ends[1]][0]) / 2, (t[ends[0]][1] + t[ends[1]][1]) / 2];
    return gripSvg(`side:${id}`, m[0], m[1], 'xy');
  };
  return {
    tag: 'Construis ta tuile et pose la tuile du jeu dessus',
    first: { a, b, c, lock: true, lay: false, turn: false, flip: false },
    vars: [
      { id: 'a', before: 'côtés', after: 'cm', min: 1, max: 30, digits: 1, size: 4, hook: 'data-jg-lab-a' },
      { id: 'b', before: '', after: 'cm', min: 1, max: 30, digits: 1, size: 4, hook: 'data-jg-lab-b' },
      { id: 'c', before: '', after: 'cm', min: 1, max: 30, digits: 1, size: 4, hook: 'data-jg-lab-c' },
    ],
    cases: [
      { label: '× 2,8', set: { a: 16.8, b: 22.4, c: 25.2, lay: false } },
      { label: '+ 1 cm partout', set: { a: 7, b: 9, c: 10, lay: false } },
      { label: 'Deux quotients égaux', set: { a: 8.4, b: 11.2, c: 11.7, lay: false } },
      { label: 'Une réduction', set: { a: 3, b: 4, c: 4.5, lay: false } },
    ],
    quests: [
      {
        ask: 'Fabrique une tuile semblable dont le plus petit côté mesure 10,8 cm.',
        ok: (v) => similar(v) && same(sorted(v)[0], 10.8),
      },
      { ask: 'Fabrique une réduction de la tuile du jeu.', ok: (v) => similar(v) && sorted(v)[0] < 6 },
    ],
    settle: (v) => ({ a: clamp(round1(v.a), 1, 30), b: clamp(round1(v.b), 1, 30), c: clamp(round1(v.c), 1, 30) }),
    view: VIEW,
    drag: {
      // the corner: the three sides × the same number (a photo pulled by its corner)
      corner: ([x, y], v, v0) => {
        const s0 = sorted(v0);
        const t0 = his(v0);
        if (!t0) return {};
        const r0 = Math.hypot(t0.B[0] - t0.R[0], t0.B[1] - t0.R[1]);
        const k = clamp(Math.hypot(x - t0.R[0], y - t0.R[1]) / r0, 1 / s0[0], 30 / s0[2]);
        return { a: round1(v0.a * k), b: round1(v0.b * k), c: round1(v0.c * k), lay: false };
      },
      // a side's middle: that side alone (or the three by the same factor, 🔒)
      side: ([x, y], v, v0, id) => {
        const t = his(v0);
        if (!t) return {};
        const s0 = sorted(v0);
        const rank = { J: 0, R: 1, B: 2 }[id];
        const ends = Object.keys(t).filter((k) => k !== id);
        const m = [(t[ends[0]][0] + t[ends[1]][0]) / 2, (t[ends[0]][1] + t[ends[1]][1]) / 2];
        const away = Math.hypot(x - t[id][0], y - t[id][1]) - Math.hypot(m[0] - t[id][0], m[1] - t[id][1]);
        const len = clamp(s0[rank] + away / S9, 1, 30);
        const key = ['a', 'b', 'c'].find((k) => same(v0[k], s0[rank]));
        if (v0.lock) {
          const k = len / s0[rank];
          return { a: round1(v0.a * k), b: round1(v0.b * k), c: round1(v0.c * k), lay: false };
        }
        return { [key]: round1(len), lay: false };
      },
    },
    press: {
      lock: (v) => ({ lock: !v.lock }),
      lay: (v) => ({ lay: !v.lay }),
      turn: (v) => ({ turn: !v.turn }),
      flip: (v) => ({ flip: !v.flip }),
    },
    draw: (v) => {
      const s = sorted(v);
      const q = quotientsOf(v);
      const ok = similar(v);
      const g = game.tri(GAME);
      let svg = textSvg(GX + 27, 270, 'la tuile du jeu', { size: 19, anchor: 'start' });
      svg += tileSvg(g, { colors: { J: CORNER.J, R: CORNER.R, B: CORNER.B }, r: 10 });
      svg += `<g class="kb-ruler"><path d="M${GX} 450h${5 * S9}" stroke="#16203d" stroke-width="2"/></g>${textSvg(GX + 26, 468, '5 cm', { size: 18 })}`;
      const t = his(v);
      if (!t) {
        svg += textSvg(470, 300, 'Ces trois côtés ne ferment pas un triangle.', { size: 19, cls: 'is-no' });
        svg += `<g data-press="lock" transform="translate(${HX} 40)"><rect width="190" height="44" rx="10" fill="#fff" stroke="#3b6cf6" stroke-width="2"/>${textSvg(95, 29, v.lock ? '🔒 proportions' : '🔓 un côté', { size: 19 })}</g>`;
        return { formula: '', svg, lines: ['Ces trois côtés ne ferment pas un triangle.'], tone: 'no' };
      }
      svg += tileSvg(t, { colors: { J: CORNER.J, R: CORNER.R, B: CORNER.B }, cls: 'jg-foam', r: 14 });
      for (const id of RANK) svg += sideGrip(t, id, id);
      // the corner handle: the corner opposite the base
      svg += gripSvg('corner', t.B[0], t.B[1], 'xy');
      if (v.lay) {
        const k = s[0] / TILE.J;
        const cm = fromSides(s[2], s[0], s[1], ['R', 'J', 'B']);
        const r = ranked(cm);
        const bands = Object.fromEntries(RANK.map((gv, i) => [gv, r[i].v]));
        const onto = Object.keys(cm).find((x) => x !== bands.J && x !== bands.R);
        const laid = layOn(GAME, k, { at: 'B', along: 'R' }, cm, { onto, toward: bands.R });
        // the laid outline in HIS tile's pose: the same map his tile's corners went through
        const pose = (p) => {
          const tt = his(v);
          const base = fromSides(s[2], s[0], s[1], ['R', 'J', 'B']);
          // barycentric: p = R + u (J - R) + w (B - R) in cm, the same in the scene
          const d =
            (base.J[0] - base.R[0]) * (base.B[1] - base.R[1]) - (base.B[0] - base.R[0]) * (base.J[1] - base.R[1]);
          const u = ((p[0] - base.R[0]) * (base.B[1] - base.R[1]) - (base.B[0] - base.R[0]) * (p[1] - base.R[1])) / d;
          const w = ((base.J[0] - base.R[0]) * (p[1] - base.R[1]) - (p[0] - base.R[0]) * (base.J[1] - base.R[1])) / d;
          return [
            tt.R[0] + u * (tt.J[0] - tt.R[0]) + w * (tt.B[0] - tt.R[0]),
            tt.R[1] + u * (tt.J[1] - tt.R[1]) + w * (tt.B[1] - tt.R[1]),
          ];
        };
        svg += tileSvg(mapTri(laid, pose), { cls: 'jg-his' });
      }
      // the gauges
      const top = Math.max(...q);
      q.forEach((x, i) => {
        const h = (x / top) * 90;
        svg += `<rect x="${570 + i * 64}" y="${130 - 90}" width="36" height="90" rx="6" fill="#eef2fb"/><rect x="${570 + i * 64}" y="${130 - h}" width="36" height="${h}" rx="6" fill="#3b6cf6"/>`;
        svg += textSvg(588 + i * 64, 152, fr(Math.round(x * 100) / 100), { size: 18 });
      });
      if (ok) svg += `<path d="M560 40h196" stroke="#14763f" stroke-width="3" stroke-dasharray="6 4"/>`;
      const btn = (id, x, label, on = false) =>
        `<g data-press="${id}" transform="translate(${x} 176)"><rect width="${label.length * 11 + 26}" height="44" rx="10" fill="${on ? '#3b6cf6' : '#fff'}" stroke="#3b6cf6" stroke-width="2"/>${textSvg((label.length * 11 + 26) / 2, 29, label, { size: 19, cls: on ? 'is-white' : 'is-blue' })}</g>`;
      svg += btn('lock', 570, v.lock ? '🔒 proportions' : '🔓 un côté', v.lock);
      svg += btn('lay', 570, 'Poser dessus', v.lay).replace('translate(570 176)', 'translate(570 230)');
      svg += btn('turn', 570, '⟳', v.turn).replace('translate(570 176)', 'translate(570 284)');
      svg += btn('flip', 630, '⤒', v.flip).replace('translate(630 176)', 'translate(630 284)');
      const sign = (x, y) => (same(x, y) ? '=' : '\\neq');
      const k = q[0];
      return {
        formula: `$${frac(s[0], 6)} ${sign(q[0], q[1])} ${frac(s[1], 8)}$ $${sign(q[1], q[2])} ${frac(s[2], 9)}$`,
        tone: ok ? 'ok' : 'no',
        svg,
        lines: ok
          ? [
              `Trois quotients égaux : $k = ${texN(Math.round(k * 100) / 100)}$ — ${
                same(k, 1) ? 'la même tuile' : k > 1 ? 'un agrandissement' : 'une réduction'
              }.`,
            ]
          : [
              same(q[0], q[1]) || same(q[1], q[2]) || same(q[0], q[2])
                ? 'Deux quotients égaux seulement : pas la même forme.'
                : 'Les quotients des côtés rangés ne sont pas égaux : pas la même forme.',
            ],
      };
    },
  };
}

// ───────────────────────── bench 2: La table de découpe ─────────────────────────

const MODEL = [46, 76, 58];
/** The angles of his tile: left, right, top (PURE). */
const anglesOf = (v) => [v.al, v.be, 180 - v.al - v.be];
/** Is his tile the model's shape? Two of his angles are two of the model's (PURE). */
export const likeModel = (v) => {
  const his = anglesOf(v).sort((x, y) => x - y);
  return v.al + v.be < 180 && his.every((x, i) => x === [...MODEL].sort((p, q) => p - q)[i]);
};

function anglesBench([al, be, base]) {
  const S12 = 12;
  const RX = 120;
  const RY = 396;
  const ROOM = 340;
  /** The largest base (cm) whose apex stays within the plane, for these angles (PURE). */
  const fit = (v) => {
    const t = fromAngles(1, v.al, v.be);
    if (!t) return 30;
    return Math.min(30, ROOM / (t.c[1] * S12));
  };
  const tipOf = (side, v) => {
    const a = ((side === 'l' ? v.al : v.be) * Math.PI) / 180;
    const p = side === 'l' ? [RX, RY] : [RX + v.base * S12, RY];
    const d = side === 'l' ? [Math.cos(a), -Math.sin(a)] : [-Math.cos(a), -Math.sin(a)];
    return [p[0] + d[0] * 130, p[1] + d[1] * 130];
  };
  const angleFrom = (side, [x, y], v) => {
    const p = side === 'l' ? [RX, RY] : [RX + v.base * S12, RY];
    const dx = side === 'l' ? x - p[0] : p[0] - x;
    return clamp(Math.round((Math.atan2(p[1] - y, dx) * 180) / Math.PI), 10, 160);
  };
  return {
    tag: 'Tourne les bras, fais glisser la base : la tuile est coupée',
    first: { al, be, base, snip: false },
    vars: [
      { id: 'al', before: 'angles', after: '°', min: 10, max: 160, size: 3, hook: 'data-jg-lab-al' },
      { id: 'be', before: 'et', after: '°', min: 10, max: 160, size: 3, hook: 'data-jg-lab-be' },
      { id: 'base', before: 'base', after: 'cm', min: 5, max: 30, size: 2, hook: 'data-jg-lab-base' },
    ],
    cases: [
      { label: 'Le modèle : 46° et 76°', set: { al: 46, be: 76, base: 20, snip: false } },
      { label: 'Un seul angle égal : 46° et 80°', set: { al: 46, be: 80, base: 20, snip: false } },
      { label: 'Je double les angles', set: { al: 92, be: 152, base: 20, snip: false } },
      { label: 'La copie retournée', set: { al: 76, be: 46, base: 20, snip: false } },
    ],
    quests: [
      {
        ask: 'Règle les guides pour une tuile semblable au modèle, posée sur son plus long côté.',
        ok: (v) => likeModel(v) && 180 - v.al - v.be === 76,
      },
      {
        ask: 'Une tuile semblable au modèle avec une base de 24 cm.',
        ok: (v) => likeModel(v) && v.base === 24,
      },
    ],
    settle: (v) => ({ base: clamp(Math.min(v.base, Math.floor(fit(v) * 10) / 10), 5, 30) }),
    view: VIEW,
    drag: {
      l: (at, v) => ({ al: angleFrom('l', at, v) }),
      r: (at, v) => ({ be: angleFrom('r', at, v) }),
      base: ([x], v) => ({ base: clamp(Math.round((x - RX) / S12), 5, Math.max(5, Math.floor(fit(v)))) }),
    },
    press: { snip: (v) => ({ snip: !v.snip }) },
    draw: (v) => {
      const [a, b, c] = anglesOf(v);
      const meets = a + b < 180;
      let grips = '';
      let svg = `<path d="M${RX - 20} ${RY}h${32 * S12}" stroke="#7d8bb0" stroke-width="6" stroke-linecap="round"/>`;
      svg += `<path d="M${RX} ${RY + 16}h${5 * S12}" stroke="#16203d" stroke-width="2"/>${textSvg(RX + 30, RY + 36, '5 cm', { size: 23 })}`;
      for (const side of ['l', 'r']) {
        const p = side === 'l' ? [RX, RY] : [RX + v.base * S12, RY];
        const tip = tipOf(side, v);
        const far = [p[0] + (tip[0] - p[0]) * 3, p[1] + (tip[1] - p[1]) * 3];
        svg += `<path d="M${p[0]} ${p[1]}L${far[0]} ${far[1]}" stroke="#3b6cf6" stroke-width="3" stroke-dasharray="8 6"/>`;
        svg += textSvg(p[0] + (side === 'l' ? 46 : -46), p[1] - 12, `${side === 'l' ? a : b}°`, { size: 23 });
        grips += gripSvg(side, tip[0], tip[1], 'xy');
      }
      grips += gripSvg('base', RX + v.base * S12, RY + 34, 'x');
      let lines;
      let tone = 'no';
      if (!meets) {
        lines = ['Les deux découpes ne se rejoignent pas.'];
      } else {
        const t = fromAngles(v.base, a, b, ['V', 'P', 'O']);
        const tri = mapTri(t, ([x, y]) => [RX + x * S12, RY - y * S12]);
        svg += tileSvg(tri, { cls: 'jg-foam', colors: { V: CORNER.V, P: CORNER.P, O: CORNER.O }, r: 18 });
        svg += textSvg(tri.O[0], tri.O[1] - 14, `${c}°`, { size: 23 });
        if (likeModel(v)) {
          tone = 'ok';
          lines = [`Deux angles du modèle : la tuile a sa forme ; son troisième angle mesure ${c}°.`];
          svg += tileSvg(tri, { cls: 'jg-laid' });
        } else {
          lines = [
            anglesOf(v).some((x) => MODEL.includes(x))
              ? 'Un seul angle du modèle : pas la même forme.'
              : 'Aucun angle du modèle : pas la même forme.',
          ];
        }
        if (v.snip) {
          svg += halfDiscSvg(620, RY, 90);
          let from = 0;
          [
            [a, CORNER.V],
            [b, CORNER.P],
            [c, CORNER.O],
          ].forEach(([x, col]) => {
            svg += cornerOnDisc(620, RY, from, x, col, 84).svg;
            from += x;
          });
          lines.push(`$${a}^\\circ + ${b}^\\circ + ${c}^\\circ = 180^\\circ$`);
        }
      }
      svg += grips;
      svg += `<g data-press="snip" transform="translate(480 40)"><rect width="260" height="44" rx="10" fill="${v.snip ? '#3b6cf6' : '#fff'}" stroke="#3b6cf6" stroke-width="2"/>${textSvg(130, 30, 'Détacher les coins', { size: 23, cls: v.snip ? 'is-white' : 'is-blue' })}</g>`;
      return {
        formula: meets
          ? `$180^\\circ - ${a}^\\circ - ${b}^\\circ$ $= ${c}^\\circ$`
          : `$${a}^\\circ + ${b}^\\circ \\geq 180^\\circ$`,
        tone,
        svg,
        lines,
      };
    },
  };
}

const BENCHES = { cotes: cotesBench, angles: anglesBench };

export const benchOf = ({ kind = 'cotes', first = [16.8, 22.4, 25.2] } = {}) => ({
  prefix: 'jg',
  kind,
  ...BENCHES[kind](first),
});
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
