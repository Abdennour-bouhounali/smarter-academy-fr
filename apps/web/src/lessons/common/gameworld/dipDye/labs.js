/**
 * « Le totem au trempé » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the story's own things moved by hand. The window's `lab` carries its kind (`{ kind,
 * first }`, the story's): 'bac' — the pavé (or the cylinder) seen from its side, tipped about its hinge, the paint's
 * line dragged, the trace in true size; 'boule' — the ball cut through its centre, the glaze's line dragged, OHM and the
 * circle; 'pointe' — the pyramid point down, the paint's line dragged, the base and the trace in true size; 'affiche' —
 * the poster's pavé, M and N dragged along their edges, the section drawn. A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { ballCut, lyingChord, pointCut, round, texN, tippedWidth, txtN } from './field';

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const ORANGE = '#f08a24';
const INK = '#16203d';
const GREEN = '#12a07c';

const btn = (id, label, x, y, w = 150, on = false) =>
  `<g data-press="${id}" transform="translate(${x} ${y})"><rect width="${w}" height="40" rx="10" fill="${on ? BLUE : '#fff'}" stroke="${BLUE}" stroke-width="2"/>${textSvg(w / 2, 26, label, { size: 18, cls: on ? 'is-white' : '' })}</g>`;
const poly = (P, attrs) =>
  `<polygon points="${P.map((p) => p.map((x) => round(x, 2)).join(',')).join(' ')}" ${attrs}/>`;

// ───────────────────────── 'bac': a pavé or a cylinder tipped about its hinge, dipped ─────────────────────────

/** The trace of the bench's solid (PURE): the pavé 11 × 7 × 5 tipped `t`° about its 7 cm edge, or the cylinder. */
export function bacTrace({ solid, t, d }) {
  if (solid === 'cyl')
    return t >= 45 ? { shape: 'disque', sides: [4] } : { shape: 'rectangle', sides: [10, round(lyingChord(2, d), 6)] };
  const w = tippedWidth(11, 5, t, d);
  return { shape: Math.abs(w - 7) < 1e-6 ? 'carré' : 'rectangle', sides: [7, round(w, 6)] };
}
const SIDE = { o: [190, 250], s: 16 };

function bacBench(first = 'flat') {
  const open = first === 'flat' ? { solid: 'pave', t: 0, d: 2 } : { solid: 'pave', t: 30, d: 2 };
  return {
    tag: 'Penche le solide, trempe-le : regarde la trace',
    first: open,
    vars: [
      { id: 't', before: 'inclinaison', after: '°', min: 0, max: 90, digits: 1, size: 4, hook: 'data-dy-lab-t' },
      { id: 'd', before: 'profondeur', after: 'cm', min: 0.1, max: 4, digits: 2, size: 4, hook: 'data-dy-lab-d' },
    ],
    cases: [
      { label: 'À plat : $11$ sur $7$', set: { solid: 'pave', t: 0, d: 2 } },
      { label: 'Penché de $30°$', set: { solid: 'pave', t: 30, d: 2 } },
      { label: 'Le cylindre couché', set: { solid: 'cyl', t: 0, d: 2 } },
      { label: 'Le cylindre debout', set: { solid: 'cyl', t: 90, d: 2 } },
      { label: 'piège : la face voisine', set: { solid: 'pave', t: 60, d: 2 } },
    ],
    quests: [
      { ask: 'Trouve une trace CARRÉE avec le pavé.', ok: (v) => v.solid === 'pave' && bacTrace(v).shape === 'carré' },
      {
        ask: 'Avec le cylindre, une trace de $10$ cm sur $4$ cm.',
        ok: (v) => v.solid === 'cyl' && v.t < 45 && Math.abs(bacTrace(v).sides[1] - 4) < 1e-6,
      },
    ],
    settle: (v) => ({ t: clamp(round(v.t, 1), 0, 90), d: clamp(round(v.d, 2), 0.1, 4) }),
    view: VIEW,
    drag: {
      paint: ([, y]) => ({ d: clamp(round(Math.round(((SIDE.o[1] + 40 - y) / SIDE.s) * 10) / 10, 2), 0.1, 4) }),
      tilt: ([x, y]) => {
        const deg = (Math.atan2(SIDE.o[1] - y, x - SIDE.o[0]) * 180) / Math.PI;
        return { t: clamp(Math.round(deg / 5) * 5, 0, 90) };
      },
    },
    press: { solid: (v, arg) => ({ solid: arg }) },
    draw: (v) => {
      const tr = bacTrace(v);
      const rad = (v.t * Math.PI) / 180;
      const [c, s] = [Math.cos(rad), Math.sin(rad)];
      // the solid seen from its side: its profile turned about the hinge (the origin, the lowest point)
      const [a, h] = v.solid === 'cyl' ? [10, 4] : [11, 5];
      const P = [
        [0, 0],
        [a * c, a * s],
        [a * c - h * s, a * s + h * c],
        [-h * s, h * c],
      ];
      const at = ([x, y]) => [SIDE.o[0] + x * SIDE.s, SIDE.o[1] + 40 - (y - 0) * SIDE.s];
      const ly = SIDE.o[1] + 40 - v.d * SIDE.s;
      let svg = `<rect x="10" y="${ly}" width="380" height="${SIDE.o[1] + 60 - ly}" fill="#d4f1e7"/>`;
      svg += poly(P.map(at), `fill="#e9effd" stroke="${BLUE}" stroke-width="3"`);
      svg += `<line x1="10" y1="${ly}" x2="390" y2="${ly}" stroke="${GREEN}" stroke-width="3"/>`;
      svg += gripSvg('paint', 40, ly, 'y');
      const hp = at(P[1]);
      svg += gripSvg('tilt', hp[0], hp[1], 'xy');
      svg += textSvg(20, 30, v.solid === 'cyl' ? 'le cylindre, vu de côté' : 'le pavé, vu de côté', {
        anchor: 'start',
        size: 18,
      });
      // the trace in true size (14 px a cm)
      const T = { x: 470, y: 60, s: 14 };
      if (tr.shape === 'disque')
        svg += `<circle cx="${T.x + 100}" cy="${T.y + 110}" r="${2 * T.s}" fill="#fff" stroke="${GREEN}" stroke-width="3"/>`;
      else {
        const [L, w] = tr.sides;
        svg += `<rect x="${T.x}" y="${T.y + 20}" width="${round(Math.min(L, 16) * T.s, 2)}" height="${round(Math.min(w, 16) * T.s, 2)}" fill="#fff" stroke="${GREEN}" stroke-width="3"/>`;
      }
      svg += textSvg(T.x, T.y, 'la trace, vue de dessus', { anchor: 'start', size: 18 });
      svg +=
        btn('solid:pave', 'Le pavé', 430, 318, 130, v.solid === 'pave') +
        btn('solid:cyl', 'Le cylindre', 576, 318, 130, v.solid === 'cyl');
      const formula =
        tr.shape === 'disque'
          ? '$\\text{un disque de diamètre } 4 \\text{ cm}$'
          : `$${texN(tr.sides[0])} \\text{ cm} \\times ${texN(tr.sides[1])} \\text{ cm}$`;
      const lines =
        v.solid === 'cyl'
          ? [
              tr.shape === 'disque'
                ? 'Debout : la peinture coupe l’axe, un disque comme la base.'
                : 'Couché : la peinture est parallèle à l’axe, un rectangle.',
            ]
          : v.t === 0
            ? ['À plat : parallèle à la face du dessous, la trace est cette face.']
            : [
                `Un ${tr.shape} : le côté de $7$ cm est sûr, l’autre mesure $${texN(tr.sides[1])}$ cm.`,
                v.t === 90
                  ? 'Debout : c’est la face de $7$ cm sur $5$ cm.'
                  : 'Ce n’est pas la face voisine de $7$ sur $5$.',
              ];
      return { formula, tone: 'ok', svg, lines };
    },
  };
}

// ───────────────────────── 'boule': the ball cut through its centre, the glaze's line dragged ─────────────────────────

const BALL = { cx: 170, cy: 185, s: 5 };
const ballScale = (R) => Math.min(BALL.s, 150 / R);

function bouleBench(first = 10) {
  return {
    tag: 'Glisse la ligne de l’émail : OHM donne le rayon',
    first: { R: first, d: 6 },
    vars: [
      { id: 'R', before: 'R', after: 'cm', min: 4, max: 40, digits: 1, size: 4, hook: 'data-dy-lab-r' },
      { id: 'd', before: 'trempée de', after: 'cm', min: 0, max: 80, digits: 1, size: 4, hook: 'data-dy-lab-d' },
    ],
    cases: [
      { label: '$R = 10$, trempée de $4$', set: { R: 10, d: 4 } },
      { label: 'Par le centre', set: { R: 10, d: 10 } },
      { label: '$R = 34$, $OH = 16$', set: { R: 34, d: 18 } },
      { label: 'piège : la profondeur pour OH', set: { R: 10, d: 4, trap: true } },
    ],
    quests: [
      {
        ask: 'Un cercle de rayon $8$ cm avec la boule de $10$ cm.',
        ok: (v) => v.R === 10 && Math.abs(ballCut(v.R, v.d).r - 8) < 1e-6,
      },
      { ask: 'Un grand cercle, du rayon de la boule.', ok: (v) => v.d === v.R },
    ],
    settle: (v) => ({ R: clamp(round(v.R, 1), 4, 40), d: clamp(round(v.d, 1), 0, 2 * clamp(round(v.R, 1), 4, 40)) }),
    view: VIEW,
    drag: {
      glaze: ([, y], v) => ({ d: clamp(Math.round(v.R - (BALL.cy - y) / ballScale(v.R)), 0, 2 * v.R), trap: false }),
    },
    draw: (v) => {
      const { oh, r } = ballCut(v.R, v.d);
      const s = ballScale(v.R);
      const cy = BALL.cy;
      const ly = cy - (v.R - v.d) * s;
      let svg = `<rect x="10" y="${round(ly, 2)}" width="330" height="${round(360 - ly, 2)}" fill="#d6eff5"/>`;
      svg += `<circle cx="${BALL.cx}" cy="${cy}" r="${round(v.R * s, 2)}" fill="#fff" stroke="${BLUE}" stroke-width="3"/>`;
      svg += `<line x1="10" y1="${round(ly, 2)}" x2="340" y2="${round(ly, 2)}" stroke="#1593b0" stroke-width="3"/>`;
      if (r > 0) {
        const M = [BALL.cx + r * s, ly];
        svg += poly([[BALL.cx, cy], [BALL.cx, ly], M], `fill="none" stroke="${INK}" stroke-width="2.5"`);
        svg +=
          textSvg(BALL.cx - 10, cy + 6, 'O', { anchor: 'end', size: 18 }) +
          textSvg(BALL.cx - 10, ly - 6, 'H', { anchor: 'end', size: 18 }) +
          textSvg(M[0] + 8, M[1] - 8, 'M', { anchor: 'start', size: 18 });
      }
      svg += gripSvg('glaze', 320, ly, 'y');
      svg += `<circle cx="550" cy="185" r="${round(Math.max(1, r * s), 2)}" fill="#fff" stroke="#1593b0" stroke-width="3"/>`;
      svg += textSvg(550, 30, 'le cercle, vu de dessus', { size: 18 });
      if (v.trap) {
        const wrong = Math.sqrt(Math.max(0, v.R * v.R - v.d * v.d));
        svg += `<circle cx="550" cy="185" r="${round(wrong * s, 2)}" fill="none" stroke="${ORANGE}" stroke-width="3" stroke-dasharray="8 6"/>`;
      }
      const lines = v.trap
        ? [
            `Avec la profondeur, $${texN(v.d)}$, pour OH : le cercle orange, trop grand.`,
            `Ici $OH = ${texN(v.R)} - ${texN(v.d)} = ${texN(oh)}$.`,
          ]
        : [
            `$OH = ${texN(oh)}$ cm : ${oh === 0 ? 'le plan passe par O, un grand cercle' : 'OHM est rectangle en H'}.`,
            r > 0
              ? `$r^2 = ${texN(v.R)}^2 - ${texN(oh)}^2$, $r \\approx ${texN(round(r, 2))}$ cm.`
              : 'Le plan touche la boule en un point.',
          ];
      return { formula: '$r^2 = R^2 - OH^2$', tone: 'ok', svg, lines };
    },
  };
}

// ───────────────────────── 'pointe': the pyramid point down, the paint's line dragged ─────────────────────────

const POINT = { x: 180, y: 330, s: 20 };

function pointeBench(first = [8, 12, 6]) {
  const [a, h, t] = first;
  return {
    tag: 'Glisse la peinture : la trace est la base réduite',
    first: { a, h, t: t === 6 ? 4 : t },
    vars: [
      { id: 'a', before: 'base', after: 'cm', min: 1, max: 12, digits: 1, size: 4, hook: 'data-dy-lab-a' },
      { id: 'h', before: 'hauteur', after: 'cm', min: 2, max: 14, digits: 1, size: 4, hook: 'data-dy-lab-h' },
      { id: 't', before: 'trempée de', after: 'cm', min: 0, max: 14, digits: 1, size: 4, hook: 'data-dy-lab-t' },
    ],
    cases: [
      { label: '$8$ et $12$, trempée de $6$', set: { a: 8, h: 12, t: 6 } },
      { label: 'Aux trois quarts', set: { a: 8, h: 12, t: 9 } },
      { label: 'piège : soustraire', set: { a: 8, h: 12, t: 6, trap: true } },
    ],
    quests: [
      {
        ask: 'Une trace de $2$ cm de côté avec la pointe de $8$ et $12$.',
        ok: (v) => v.a === 8 && v.h === 12 && Math.abs(pointCut(v.a, v.h, v.t).side - 2) < 1e-6,
      },
      { ask: 'Un coefficient $k = \\dfrac{3}{4}$.', ok: (v) => Math.abs(v.t / v.h - 0.75) < 1e-6 },
    ],
    settle: (v) => ({ t: clamp(round(v.t, 1), 0, clamp(round(v.h, 1), 2, 14)) }),
    view: VIEW,
    drag: {
      paint: ([, y], v) => ({
        t: clamp(Math.round(((POINT.y - y) / Math.min(POINT.s, 300 / v.h)) * 2) / 2, 0, v.h),
        trap: false,
      }),
    },
    draw: (v) => {
      const s = Math.min(POINT.s, 300 / v.h);
      const { k, side } = pointCut(v.a, v.h, v.t);
      const top = POINT.y - v.h * s;
      const ly = POINT.y - v.t * s;
      let svg = `<rect x="10" y="${round(ly, 2)}" width="340" height="${round(360 - ly, 2)}" fill="#ece2fb"/>`;
      svg += poly(
        [
          [POINT.x, POINT.y],
          [POINT.x - (v.a / 2) * s, top],
          [POINT.x + (v.a / 2) * s, top],
        ],
        `fill="#e9effd" stroke="${BLUE}" stroke-width="3"`,
      );
      svg += `<line x1="10" y1="${round(ly, 2)}" x2="350" y2="${round(ly, 2)}" stroke="#8a4fd8" stroke-width="3"/>`;
      svg += gripSvg('paint', 330, ly, 'y');
      svg += textSvg(POINT.x, POINT.y + 22, 'S', { size: 18 });
      // the base and the trace in true size (14 px a cm), from the same corner
      const B = { x: 420, y: 60, s: Math.min(14, 260 / v.a) };
      svg += `<rect x="${B.x}" y="${B.y}" width="${round(v.a * B.s, 2)}" height="${round(v.a * B.s, 2)}" fill="#fff" stroke="${BLUE}" stroke-width="3"/>`;
      svg += `<rect x="${B.x}" y="${B.y}" width="${round(side * B.s, 2)}" height="${round(side * B.s, 2)}" fill="#ece2fb" stroke="#8a4fd8" stroke-width="3"/>`;
      if (v.trap) {
        const wrong = Math.max(0, v.a - v.t);
        svg += `<rect x="${B.x}" y="${B.y}" width="${round(wrong * B.s, 2)}" height="${round(wrong * B.s, 2)}" fill="none" stroke="${ORANGE}" stroke-width="3" stroke-dasharray="8 6"/>`;
      }
      svg += textSvg(B.x, B.y - 16, 'la base et la trace, en vrai', { anchor: 'start', size: 18 });
      const lines = v.trap
        ? [
            `$${texN(v.a)} - ${texN(v.t)} = ${texN(Math.max(0, v.a - v.t))}$ : le carré orange n’est pas la trace.`,
            `Il faut multiplier : $${texN(v.a)} \\times ${texN(round(k, 4))} = ${texN(round(side, 2))}$.`,
          ]
        : [
            `$k = \\dfrac{${texN(v.t)}}{${texN(v.h)}} \\approx ${texN(round(k, 3))}$ : côté $${texN(v.a)} \\times k \\approx ${texN(round(side, 2))}$ cm.`,
            `L’aire est multipliée par $k^2 \\approx ${texN(round(k * k, 3))}$.`,
          ];
      return { formula: '$k = \\dfrac{SH’}{SH}$', tone: 'ok', svg, lines };
    },
  };
}

// ───────────────────────── 'affiche': the poster's pavé, M and N slid along their edges ─────────────────────────

const PV = { A: [70, 320], s: 16 };
const C45 = Math.SQRT1_2;
/** A point of the poster's pavé (x along [AB], y along [AD] true cm, z along [AE]) → the bench's view. */
const pv = ([x, y, z]) => [
  round(PV.A[0] + PV.s * (x + 0.5 * y * C45), 2),
  round(PV.A[1] - PV.s * (z + 0.5 * y * C45), 2),
];

function afficheBench(first = [8, 6]) {
  const [am, an] = first;
  return {
    tag: 'Glisse M et N : la section se dessine',
    first: { am, an },
    vars: [
      { id: 'am', before: 'AM', after: 'cm', min: 0, max: 10, digits: 1, size: 4, hook: 'data-dy-lab-am' },
      { id: 'an', before: 'AN', after: 'cm', min: 0, max: 8, digits: 1, size: 4, hook: 'data-dy-lab-an' },
    ],
    cases: [
      { label: '$AM = 8$, $AN = 6$', set: { am: 8, an: 6 } },
      { label: 'N en E', set: { am: 8, an: 8 } },
      { label: 'Le rectangle DCFE', set: { am: 10, an: 8 } },
      { label: 'piège : $8$ cm dessinés sur [AD]', set: { am: 10, an: 6, trap: true } },
    ],
    quests: [
      { ask: 'Fais de la section le rectangle DCFE.', ok: (v) => v.am === 10 && v.an === 8 },
      { ask: 'Une section de $14$ cm sur $5$ cm.', ok: (v) => Math.abs(Math.hypot(v.am, v.an) - 5) < 1e-6 },
    ],
    settle: (v) => ({ am: clamp(round(v.am, 1), 0, 10), an: clamp(round(v.an, 1), 0, 8) }),
    view: VIEW,
    drag: {
      m: ([x]) => ({ am: clamp(Math.round(((x - PV.A[0]) / (PV.s * 0.5 * C45)) * 2) / 2, 0, 10), trap: false }),
      n: ([, y]) => ({ an: clamp(Math.round(((PV.A[1] - y) / PV.s) * 2) / 2, 0, 8), trap: false }),
    },
    draw: (v) => {
      const V = {
        A: [0, 0, 0],
        B: [14, 0, 0],
        C: [14, 10, 0],
        D: [0, 10, 0],
        E: [0, 0, 8],
        F: [14, 0, 8],
        G: [14, 10, 8],
        H: [0, 10, 8],
      };
      let svg = '';
      for (const e of ['AB', 'BC', 'CD', 'DA', 'EF', 'FG', 'GH', 'HE', 'AE', 'BF', 'CG', 'DH']) {
        const [a, b] = [pv(V[e[0]]), pv(V[e[1]])];
        svg += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${BLUE}" stroke-width="2.5"${e.includes('D') ? ' stroke-dasharray="7 6"' : ''}/>`;
      }
      const M = pv([0, v.am, 0]);
      const N = pv([0, 0, v.an]);
      const M2 = pv([14, v.am, 0]);
      const N2 = pv([14, 0, v.an]);
      svg += poly([M, M2, N2, N], `fill="${GREEN}" fill-opacity="0.18" stroke="none"`);
      const side = (p, q, hid) =>
        `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${GREEN}" stroke-width="3.5"${hid ? ' stroke-dasharray="7 6"' : ''}/>`;
      svg += side(M, M2, true) + side(N, N2, false) + side(M2, N2, false) + side(M, N, true);
      for (const [k, p, dx, dy] of [
        ['A', pv(V.A), -14, 18],
        ['B', pv(V.B), 12, 18],
        ['D', pv(V.D), -14, -6],
        ['E', pv(V.E), -14, -4],
      ])
        svg += textSvg(p[0] + dx, p[1] + dy, k, { size: 18 });
      svg += gripSvg('m', M[0], M[1], 'xy') + gripSvg('n', N[0], N[1], 'y');
      if (v.trap) {
        const far = pv([0, 16, 0]);
        svg += `<circle cx="${far[0]}" cy="${far[1]}" r="7" fill="${ORANGE}"/>`;
      }
      const mn = Math.hypot(v.am, v.an);
      const lines = v.trap
        ? [
            '$8$ cm DESSINÉS sur la fuyante : $16$ cm en vrai, plus loin que D.',
            'Sur [AD], une longueur se dessine à moitié.',
          ]
        : [
            `Un rectangle de $14$ cm sur $MN = \\sqrt{${texN(v.am)}^2 + ${texN(v.an)}^2} \\approx ${texN(round(mn, 2))}$ cm.`,
            '[MM’] et [MN] sont sur des faces cachées : en pointillés.',
          ];
      return {
        formula: '$MN^2 = AM^2 + AN^2$',
        tone: 'ok',
        svg,
        lines: [...lines, `Sur l’affiche, [AM] mesure $${txtN(round(v.am / 2, 2))}$ cm.`],
      };
    },
  };
}

const BENCHES = { bac: bacBench, boule: bouleBench, pointe: pointeBench, affiche: afficheBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'bac', first } = {}) => ({
  prefix: 'dy',
  kind,
  ...BENCHES[kind](first),
});
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
