/**
 * « La base nautique » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the story's own things moved by hand. The window's `lab` carries its kind:
 * 'kite' — the kite turned about its stake, its line typed, a number typed into the club's calculator and a key
 * pressed (an arc key flies the kite at its result); 'gangway' — the pontoon dragged down the tide scale, the plate's
 * length typed, the asked corner pressed (P or Q), two sides tapped: their roles name the quotient, the angle follows;
 * 'compass' — the exact cap dragged on a magnified ring (or typed), rounded to the degree or the tenth (or cut, the
 * trap), the boat's miss 10 km away. A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { ROLE, ROLE_NAME, calc, display, isArc, keyTex, rad, round, texN, txtN } from './field';

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const INK = '#16203d';
const ORANGE = '#f08a24';

// ───────────────────────── 'kite': the kite and the calculator ─────────────────────────

const K = { x: 60, y: 330, len: 280 };
const KEY_AT = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan'].map((key, i) => ({
  key,
  x: 470 + (i % 3) * 78,
  y: 230 + Math.floor(i / 3) * 62,
}));
/** A key pressed on the typed number: its result, the kite's new angle when an arc key gives one (PURE). */
export function pressKey(v) {
  if (!v.key) return null;
  const r = calc(v.key, v.x);
  return { ...r, flies: isArc(v.key) && !r.err };
}

function kiteBench(first = 0.5) {
  return {
    tag: 'Tape un nombre, appuie sur une touche : le cerf-volant vole',
    first: { L: 20, a: 30, x: first, key: '' },
    vars: [
      { id: 'L', before: 'ligne', after: 'm', min: 10, max: 60, digits: 0, size: 2, hook: 'data-bn-lab-l' },
      { id: 'x', before: 'nombre tapé', min: 0, max: 2, digits: 4, size: 6, hook: 'data-bn-lab-x' },
    ],
    cases: [
      { label: '$\\sin^{-1}(0{,}5)$', set: { x: 0.5, key: 'asin' } },
      { label: '$\\cos^{-1}(0{,}5)$', set: { x: 0.5, key: 'acos' } },
      { label: '$\\tan^{-1}(1)$', set: { x: 1, key: 'atan' } },
      { label: 'piège : $\\sin(0{,}5)$', set: { x: 0.5, key: 'sin' } },
      { label: 'piège : $\\sin^{-1}(1{,}2)$', set: { x: 1.2, key: 'asin' } },
    ],
    quests: [
      {
        ask: 'Fais voler le cerf-volant au-dessus de 60° avec la touche $\\sin^{-1}$.',
        ok: (v) => v.key === 'asin' && v.a > 60,
      },
      {
        ask: 'Une ligne de 40 m : place le cerf-volant pour que l’altimètre lise 20 m.',
        ok: (v) => v.L === 40 && Math.abs(v.L * Math.sin(rad(v.a)) - 20) < 0.05,
      },
    ],
    settle: (v) => {
      const r = pressKey(v);
      return r?.flies ? { a: round(clamp(r.v, 0, 90), 6) } : {};
    },
    view: VIEW,
    drag: {
      kite: ([x, y]) => ({ a: clamp(Math.round((Math.atan2(K.y - y, x - K.x) * 180) / Math.PI), 0, 90), key: '' }),
    },
    press: { key: (v, k) => ({ key: k }) },
    draw: (v) => {
      const t = rad(v.a);
      const kite = [K.x + K.len * Math.cos(t), K.y - K.len * Math.sin(t)];
      const h = v.L * Math.sin(t);
      const d = v.L * Math.cos(t);
      let svg = `<rect x="0" y="${K.y}" width="440" height="40" fill="#f3ead6"/><rect x="0" y="0" width="440" height="${K.y}" fill="#eef4fb"/>`;
      svg += `<line x1="${K.x}" y1="${K.y}" x2="${kite[0]}" y2="${kite[1]}" stroke="${BLUE}" stroke-width="3"/>`;
      svg += `<line x1="${kite[0]}" y1="${kite[1]}" x2="${kite[0]}" y2="${K.y}" stroke="${INK}" stroke-width="2" stroke-dasharray="6 5"/>`;
      svg += `<path d="M${K.x + 50} ${K.y} A50 50 0 0 0 ${K.x + 50 * Math.cos(t)} ${K.y - 50 * Math.sin(t)}" fill="none" stroke="${ORANGE}" stroke-width="3"/>`;
      svg += `<g transform="translate(${kite[0]} ${kite[1]}) rotate(-18)"><path d="M0 -24 L16 0 L0 28 L-16 0 Z" fill="#cfe0ff" stroke="${BLUE}" stroke-width="3"/></g>`;
      svg += gripSvg('kite', kite[0], kite[1], 'xy');
      svg += textSvg(K.x + 70, K.y - 10, `${txtN(v.a, 2)}°`, { anchor: 'start', size: 18 });
      svg += textSvg(Math.min(kite[0] + 26, 420), Math.max(kite[1] + 4, 40), `${txtN(h, 1)} m`, {
        anchor: 'start',
        size: 18,
      });
      // the calculator
      const r = pressKey(v);
      const screen = r ? (r.err ? 'Erreur' : display(r.v)) : txtN(v.x, 4);
      svg += `<rect x="456" y="40" width="246" height="320" rx="18" fill="#e4eaf6" stroke="#b9c6e4" stroke-width="2"/><rect x="470" y="56" width="218" height="70" rx="8" fill="#e8f3e3"/>`;
      svg += textSvg(680, 106, screen, { anchor: 'end', size: 26, cls: r?.err ? 'is-no' : '' });
      for (const b of KEY_AT) {
        const on = v.key === b.key;
        const label = isArc(b.key) ? `${b.key.slice(1)}⁻¹` : b.key;
        svg += `<g data-press="key:${b.key}" class="kb-press"><rect x="${b.x}" y="${b.y}" width="68" height="50" rx="10" fill="${on ? ORANGE : '#fff'}" stroke="${BLUE}" stroke-width="2.5"/>${textSvg(b.x + 34, b.y + 32, label, { size: 18 })}</g>`;
      }
      svg += textSvg(579, 160, 'DEG', { size: 18 });
      let formula = `$\\sin \\alpha = \\dfrac{${texN(round(h, 1))}}{${texN(v.L)}}$`;
      const lines = [
        `Ligne ${txtN(v.L)} m, angle ${txtN(v.a, 2)}° : l’altimètre lit ${txtN(h, 1)} m, le décamètre ${txtN(d, 1)} m.`,
      ];
      let tone = 'ok';
      if (r) {
        formula = r.err
          ? `$${keyTex(v.key)}(${texN(v.x)})$ : Erreur`
          : `$${keyTex(v.key)}(${texN(v.x)}) = ${texN(round(r.v, 4))}${isArc(v.key) ? '^\\circ' : ''}$`;
        if (r.err) {
          tone = 'no';
          lines.push('Erreur : un sinus ou un cosinus ne dépasse jamais 1.');
        } else if (!isArc(v.key)) {
          tone = 'no';
          lines.push(`La touche ${v.key} part d’un ANGLE : elle a lu ${txtN(v.x)}°, et donne un quotient.`);
        } else lines.push('La touche arc part du quotient et donne l’angle : le cerf-volant y vole.');
      }
      return { formula, svg, lines, tone };
    },
  };
}

// ───────────────────────── 'gangway': the roles of the sides name the quotient ─────────────────────────

const G = { k: 56, qx: 70, qy: 40 };
/** The quotient two sides name at a corner (PURE): null until two are tapped. */
export function lineOfPick(corner, pick) {
  if (pick.length < 2) return '';
  const roles = corner === 'P' ? { QH: 'opp', HP: 'adj', QP: 'hyp' } : { QH: 'adj', HP: 'opp', QP: 'hyp' };
  const r = pick
    .map((s) => roles[s])
    .sort()
    .join('+');
  return { 'adj+hyp': 'cos', 'hyp+opp': 'sin', 'adj+opp': 'tan' }[r] ?? '';
}
const QUOT = {
  P: { cos: ['HP', 'QP'], sin: ['QH', 'QP'], tan: ['QH', 'HP'] },
  Q: { cos: ['QH', 'QP'], sin: ['HP', 'QP'], tan: ['HP', 'QH'] },
};

/** A side's hit band: the segment widened by `r` on each side (a line alone has a box 0 px wide). */
const hitBand = (a, b, r) => {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const n = Math.hypot(dx, dy) || 1;
  const [ox, oy] = [(-dy / n) * r, (dx / n) * r];
  return [
    [a[0] + ox, a[1] + oy],
    [b[0] + ox, b[1] + oy],
    [b[0] - ox, b[1] - oy],
    [a[0] - ox, a[1] - oy],
  ]
    .map((p) => p.map((c) => Math.round(c * 10) / 10).join(','))
    .join(' ');
};

function gangwayBench(first = 2.5) {
  return {
    tag: 'Fais descendre le ponton, choisis l’angle, touche deux côtés',
    first: { qh: first, qp: 6, corner: 'P', pick: [] },
    vars: [
      {
        id: 'qh',
        before: 'le ponton descend de',
        after: 'm',
        min: 0.5,
        max: 4,
        digits: 2,
        size: 4,
        hook: 'data-bn-lab-qh',
      },
      { id: 'qp', before: 'passerelle', after: 'm', min: 4.5, max: 9, digits: 2, size: 4, hook: 'data-bn-lab-qp' },
    ],
    cases: [
      { label: 'les visiteurs : 6 m et 2,5 m', set: { qh: 2.5, qp: 6, corner: 'P', pick: ['QH', 'QP'] } },
      { label: 'la même, au mur', set: { qh: 2.5, qp: 6, corner: 'Q', pick: ['QH', 'QP'] } },
      { label: 'piège : la hauteur en Q', set: { corner: 'Q', pick: ['QH', 'HP'] } },
      { label: 'marée haute', set: { qh: 0.5, pick: [] } },
    ],
    quests: [
      {
        ask: 'Touche deux côtés qui donnent la tangente de l’angle au mur.',
        ok: (v) => v.corner === 'Q' && lineOfPick('Q', v.pick) === 'tan',
      },
      {
        ask: 'Fais descendre le ponton jusqu’à ce que la passerelle fasse plus de 30° avec lui.',
        ok: (v) => Math.asin(v.qh / v.qp) > rad(30),
      },
    ],
    settle: (v) => ({ qh: clamp(round(v.qh, 2), 0.5, Math.min(4, v.qp - 0.5)), pick: (v.pick ?? []).slice(-2) }),
    view: VIEW,
    drag: { deck: ([, y]) => ({ qh: clamp(round(Math.round(((y - G.qy) / G.k) * 10) / 10, 2), 0.5, 4) }) },
    press: {
      corner: (v, c) => ({ corner: c }),
      side: (v, s) => ({ pick: [...v.pick.filter((x) => x !== s), s].slice(-2) }),
    },
    draw: (v) => {
      const hp = Math.sqrt(v.qp * v.qp - v.qh * v.qh);
      const Q = [G.qx, G.qy];
      const Hh = [G.qx, G.qy + G.k * v.qh];
      const P = [G.qx + G.k * hp, Hh[1]];
      const roles = v.corner === 'P' ? { QH: 'opp', HP: 'adj', QP: 'hyp' } : { QH: 'adj', HP: 'opp', QP: 'hyp' };
      let svg = `<rect x="0" y="0" width="${G.qx}" height="370" fill="#e6e1d6"/><rect x="${G.qx}" y="${Hh[1]}" width="${720 - G.qx}" height="14" fill="#d8c3a0"/>`;
      const side = (a, b, s) =>
        `<g data-press="side:${s}" class="kb-press"><polygon points="${hitBand(a, b, 15)}" fill="transparent"/><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${ROLE[roles[s]]}" stroke-width="${v.pick.includes(s) ? 10 : 5}" stroke-linecap="round"/></g>`;
      svg += side(Q, Hh, 'QH') + side(Hh, P, 'HP') + side(Q, P, 'QP');
      svg += `<rect x="${Hh[0]}" y="${Hh[1] - 12}" width="12" height="12" fill="none" stroke="${INK}" stroke-width="2"/>`;
      const corner = (pt, c, dx, dy) =>
        `<g data-press="corner:${c}" class="kb-press"><circle cx="${pt[0]}" cy="${pt[1]}" r="20" fill="${v.corner === c ? '#ffe3c4' : '#fff'}" stroke="${ORANGE}" stroke-width="3"/>${textSvg(pt[0] + dx, pt[1] + dy, c, { size: 20 })}</g>`;
      svg += corner(Q, 'Q', 30, -6) + corner(P, 'P', 0, 44);
      svg += gripSvg('deck', Math.min(P[0] + 60, 600), Hh[1] + 7, 'y');
      svg += textSvg(G.qx + 10 + (P[0] - G.qx) / 2, Hh[1] + 40, `HP = ${txtN(hp, 2)} m`, { size: 20 });
      svg += textSvg(G.qx - 8, (Q[1] + Hh[1]) / 2, `${txtN(v.qh, 2)} m`, { anchor: 'end', size: 20 });
      svg += textSvg((Q[0] + P[0]) / 2 + 20, (Q[1] + P[1]) / 2 - 12, `${txtN(v.qp, 2)} m`, {
        anchor: 'start',
        size: 20,
      });
      const line = lineOfPick(v.corner, v.pick);
      const angle = v.corner === 'P' ? Math.atan(v.qh / hp) : Math.atan(hp / v.qh);
      const name = v.corner === 'P' ? '\\widehat{QPH}' : '\\widehat{PQH}';
      const lines = [`En ${v.corner} : ${['QH', 'HP', 'QP'].map((s) => `${s} ${ROLE_NAME[roles[s]]}`).join(', ')}.`];
      let formula = `$${name} \\; ?$`;
      if (line) {
        const [n, d] = QUOT[v.corner][line];
        formula = `$\\${line} ${name} = \\dfrac{${n}}{${d}}$`;
        lines.push(
          `$${name} \\approx ${texN(round((angle * 180) / Math.PI, 1))}^\\circ$, l’autre angle aigu $\\approx ${texN(round(90 - (angle * 180) / Math.PI, 1))}^\\circ$.`,
        );
      } else lines.push('Touche les deux côtés que tu connais.');
      return { formula, svg, lines, tone: line ? 'ok' : undefined };
    },
  };
}

// ───────────────────────── 'compass': the exact cap rounded ─────────────────────────

const C = { x: 40, w: 640, y: 120 };
/** The cap as the instrument takes it (PURE): rounded to `per` (1 or 0,1), or CUT (the trap). */
export function capAt(v) {
  const k = v.per === 0.1 ? 10 : 1;
  return (v.cut ? Math.trunc(v.v * k + 1e-9) : Math.round(v.v * k)) / k;
}

function compassBench(first = 23.19859) {
  return {
    tag: 'Glisse l’aiguille du cap exact, choisis la précision',
    first: { v: first, per: 1, cut: false },
    vars: [{ id: 'v', before: 'cap exact', after: '°', min: 1, max: 88, digits: 4, size: 7, hook: 'data-bn-lab-v' }],
    cases: [
      { label: 'bouée jaune : 23,198590…', set: { v: 23.19859, per: 1, cut: false } },
      { label: 'bouée du large : 24,443954…', set: { v: 24.443954, per: 0.1, cut: false } },
      { label: 'piège : 38,976006… coupé', set: { v: 38.976006, per: 1, cut: true } },
    ],
    quests: [
      {
        ask: 'Règle un cap exact qui donne 25 au degré et 24,5 au dixième.',
        ok: (v) => Math.round(v.v) === 25 && Math.round(v.v * 10) === 245,
      },
      { ask: 'Trouve le plus petit cap exact qui donne 31° au compas.', ok: (v) => Math.abs(v.v - 30.5) < 1e-9 },
    ],
    settle: (v) => ({ v: clamp(round(v.v, 4), 1, 88) }),
    view: VIEW,
    drag: {
      needle: ([x], v, v0) => {
        const lo = Math.floor(v0.v) - 1;
        return { v: clamp(round(lo + Math.round(((x - C.x) / C.w) * 3 * 100) / 100, 2), 1, 88) };
      },
    },
    press: { per: (v, p) => ({ per: Number(p), cut: false }), cut: (v) => ({ cut: !v.cut }) },
    draw: (v) => {
      const lo = Math.floor(v.v) - 1;
      const X = (a) => C.x + ((a - lo) / 3) * C.w;
      let svg = `<rect x="${C.x - 20}" y="${C.y - 60}" width="${C.w + 40}" height="150" rx="16" fill="#fff" stroke="#c9d2e6" stroke-width="2"/>`;
      for (let i = 0; i <= 30; i += 1) {
        const a = lo + i / 10;
        const big = i % 10 === 0;
        svg += `<line x1="${X(a)}" y1="${C.y}" x2="${X(a)}" y2="${C.y + (big ? 40 : i % 5 ? 14 : 24)}" stroke="${INK}" stroke-width="${big ? 3 : 1.5}"/>`;
        if (big) svg += textSvg(X(a), C.y + 64, `${lo + i / 10}`, { size: 18 });
      }
      const out = capAt(v);
      const inRange = out >= lo && out <= lo + 3;
      if (inRange) svg += `<path d="M${X(out)} ${C.y - 6} l-10 -16 h20 z" fill="${BLUE}"/>`;
      svg += `<line x1="${X(v.v)}" y1="${C.y - 40}" x2="${X(v.v)}" y2="${C.y + 50}" stroke="#e03131" stroke-width="3"/>`;
      svg += gripSvg('needle', X(v.v), C.y - 34, 'x');
      const btn = (x, id, label, on) =>
        `<g data-press="${id}" class="kb-press"><rect x="${x}" y="250" width="200" height="46" rx="12" fill="${on ? BLUE : '#fff'}" stroke="${BLUE}" stroke-width="2.5"/>${textSvg(x + 100, 280, label, { size: 18, cls: on ? 'is-white' : '' })}</g>`;
      svg +=
        btn(20, 'per:1', 'au degré', v.per === 1) +
        btn(250, 'per:0.1', 'au dixième', v.per === 0.1) +
        btn(480, 'cut', 'couper', v.cut);
      const miss = 10000 * Math.sin(Math.abs(rad(out - v.v)));
      const k = v.per === 0.1 ? 100 : 10;
      const digit = Math.floor(round(v.v * k, 6)) % 10;
      const lines = [
        `Le chiffre ${v.per === 0.1 ? 'des centièmes' : 'des dixièmes'} est ${digit} : ${v.cut ? 'couper donne' : 'arrondir donne'} ${txtN(out, 1)}°.`,
        `À 10 km, le bateau passe à ${Math.round(miss)} m de la bouée.`,
      ];
      return {
        formula: `$\\widehat{HOB} = ${texN(v.v)}^\\circ \\approx ${texN(out)}^\\circ$`,
        svg,
        lines,
        tone: miss <= 70 ? 'ok' : 'no',
      };
    },
  };
}

const BENCHES = { kite: kiteBench, gangway: gangwayBench, compass: compassBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'kite', first } = {}) => ({
  prefix: 'bn',
  kind,
  ...BENCHES[kind](...(first === undefined ? [] : [].concat(first))),
});
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
