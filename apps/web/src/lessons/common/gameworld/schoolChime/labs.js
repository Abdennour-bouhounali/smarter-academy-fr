/**
 * « La nouvelle sonnerie » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the story's own things moved by hand. The window's `lab` carries its kind (`{ kind,
 * first }`, the story's): 'tableau' « Les deux casiers » — bars and bells added or taken off their racks, the cork board
 * growing with them (one wheel used twice: its doubles outlined); 'cases' « Le pupitre des sommes » — two dice of 4, 6 or
 * 8 faces, an event chosen on the stands, its cells lit, the score ranged into stacks; 'aumoins' « La roue et le
 * feutre » — a wheel of n parts whose last k are high, the felt on the block with no high note, the films, « exactement
 * une fois ». A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { BARS, BELLS, colorOf, exactlyOf, leastOf, noneOf, simplest, sumCount } from './field';

const BLUE = '#3b6cf6';
const ORANGE = '#f08a24';
const RED = '#c2334f';
const INK = '#16203d';
// wide and low: the bench's box is wider than tall, so its 16 px labels stay over 12 px on screen
const VIEW = [900, 320];

/** A press button of the scene (`data-press`). */
const btn = (id, label, x, y, w = 150, on = false) =>
  `<g data-press="${id}" transform="translate(${x} ${y})" style="cursor:pointer"><rect width="${w}" height="36" rx="10" fill="${on ? ORANGE : BLUE}"/>${textSvg(w / 2, 24, label, { size: 16, cls: 'is-white' })}</g>`;
const frac = (p, q) => `\\dfrac{${p}}{${q}}`;
/** « 6 sur 36 », and its irreducible form when it differs. PURE. */
const fracLine = (p, q) => {
  const [a, b] = simplest(p, q);
  return a === p ? `$${frac(p, q)}$` : `$${frac(p, q)}$ $= ${frac(a, b)}$`;
};

// ───────────────────────── 'tableau': the two racks and the board ─────────────────────────

const TB = { gx: 430, gy: 48, cell: 34 };
function tableauBench(first = { a: 3, b: 5 }) {
  return {
    tag: 'Ajoute ou retire des lames et des clochettes',
    first: { a: first.a, b: first.b, one: 0, add: 0 },
    vars: [
      { id: 'a', before: 'lames', min: 1, max: 5, size: 1, hook: 'data-cr-lab-a' },
      { id: 'b', before: 'clochettes', min: 1, max: 7, size: 1, hook: 'data-cr-lab-b' },
    ],
    cases: [
      { label: '2 lames, 3 clochettes', set: { a: 2, b: 3, one: 0, add: 0 } },
      { label: 'Le piège : $3 + 5$', set: { a: 3, b: 5, one: 0, add: 1 } },
      { label: 'Une roue, deux fois', set: { b: 3, one: 1, add: 0 } },
    ],
    quests: [
      { ask: 'Règle les casiers pour 21 sonneries.', ok: (v) => !v.one && !v.add && v.a * v.b === 21 },
      { ask: 'Avec une seule roue, fais 25 sonneries.', ok: (v) => v.one && v.b * v.b === 25 },
    ],
    settle: (v) => ({ a: clamp(Math.round(v.a), 1, 5), b: clamp(Math.round(v.b), 1, 7) }),
    view: VIEW,
    drag: {
      corner: ([x, y], v) => ({
        b: clamp(Math.round((x - TB.gx) / TB.cell), 1, 7),
        ...(v.one ? {} : { a: clamp(Math.round((y - TB.gy) / TB.cell), 1, 5) }),
      }),
    },
    press: {
      addBar: (v) => ({ a: clamp(v.a + 1, 1, 5), add: 0 }),
      delBar: (v) => ({ a: clamp(v.a - 1, 1, 5), add: 0 }),
      addBell: (v) => ({ b: clamp(v.b + 1, 1, 7), add: 0 }),
      delBell: (v) => ({ b: clamp(v.b - 1, 1, 7), add: 0 }),
      one: (v) => ({ one: v.one ? 0 : 1, add: 0 }),
      split: () => ({ add: 0 }),
    },
    draw: (v) => {
      const rows = v.one ? BELLS.slice(0, v.b) : BARS.slice(0, v.a);
      const cols = BELLS.slice(0, v.b);
      let svg = '';
      // the racks: the bars (or nothing when one wheel serves twice), then the bells
      if (!v.one)
        rows.forEach((n, i) => {
          svg += `<rect x="${30 + i * 36}" y="${140 - (90 - i * 8)}" width="22" height="${90 - i * 8}" rx="4" fill="#e2c59a" stroke="${BLUE}" stroke-width="2"/>${textSvg(41 + i * 36, 162, n, { size: 16 })}`;
        });
      cols.forEach((n, j) => {
        svg += `<path d="M${40 + j * 34} 208q0 -22 12 -22q12 0 12 22z" fill="#f3d77a" stroke="${BLUE}" stroke-width="2"/>${textSvg(52 + j * 34, 230, n === 'do aigu' ? 'do⁺' : n, { size: 16 })}`;
      });
      svg += btn('addBar', '+ une lame', 20, 242, 136) + btn('delBar', '− une lame', 162, 242, 136);
      svg += btn('addBell', '+ une clochette', 20, 282, 136) + btn('delBell', '− une clochette', 162, 282, 136);
      svg += btn('one', v.one ? 'Deux casiers' : 'Une seule roue, deux fois', 20, 4, 250, Boolean(v.one));
      if (v.add) {
        // the trap: every label in ONE column — each cell plays one note only
        const notes = [...BARS.slice(0, v.a), ...cols];
        notes.forEach((n, i) => {
          const x = TB.gx + Math.floor(i / 6) * 130;
          const y = TB.gy - 20 + (i % 6) * 40;
          svg += `<rect x="${x}" y="${y}" width="120" height="34" rx="6" fill="#fff" stroke="${RED}" stroke-width="2"/><circle cx="${x + 16}" cy="${y + 17}" r="6" fill="${colorOf(n)}" stroke="${INK}"/>${textSvg(x + 68, y + 23, n, { size: 16 })}`;
        });
        svg += textSvg(TB.gx + 270, TB.gy + 20, 'une seule note :', { anchor: 'start', size: 16, cls: 'is-no' });
        svg += textSvg(TB.gx + 270, TB.gy + 44, 'ce n’est pas une sonnerie', {
          anchor: 'start',
          size: 16,
          cls: 'is-no',
        });
        svg += btn('split', 'Sur deux bords', TB.gx + 270, TB.gy + 66, 160);
        return {
          formula: `$${v.a} + ${v.b} = ${v.a + v.b}$`,
          tone: 'no',
          svg,
          lines: [
            `${v.a + v.b} étiquettes, ${v.a + v.b} notes seules : aucune sonnerie.`,
            'Pose les lames à gauche, les clochettes en haut.',
          ],
        };
      }
      // the board: one row per bar (1re note), one column per bell (2e note)
      svg += textSvg(TB.gx + (cols.length * TB.cell) / 2, TB.gy - 30, '2e note', { size: 16 });
      rows.forEach((n, r) => {
        svg += textSvg(TB.gx - 24, TB.gy + r * TB.cell + 23, n === 'do aigu' ? 'do⁺' : n, { size: 16 });
        cols.forEach((m, c) => {
          const dbl = v.one && r === c;
          svg += `<rect x="${TB.gx + c * TB.cell}" y="${TB.gy + r * TB.cell}" width="${TB.cell}" height="${TB.cell}" fill="${dbl ? '#fff3c4' : '#fff'}" stroke="${dbl ? ORANGE : '#9fb6ef'}" stroke-width="${dbl ? 3 : 1.5}"/>`;
        });
      });
      cols.forEach((m, c) => {
        svg += textSvg(TB.gx + (c + 0.5) * TB.cell, TB.gy - 8, m === 'do aigu' ? 'do⁺' : m, { size: 16 });
      });
      svg += gripSvg('corner', TB.gx + cols.length * TB.cell, TB.gy + rows.length * TB.cell, 'xy');
      const R = rows.length;
      const C = cols.length;
      return {
        formula: `$${R} \\times ${C} = ${R * C}$`,
        tone: 'ok',
        svg,
        lines: v.one
          ? [
              `Une roue de ${C} clochettes, deux fois : ${R} lignes de ${C} cases.`,
              `Les ${C} doubles comptent, et l’ordre aussi.`,
            ]
          : [`${R} lames, ${C} clochettes : ${R} lignes de ${C} cases.`, `${R * C} sonneries, chacune a sa case.`],
      };
    },
  };
}

// ───────────────────────── 'cases': two dice, an event, its cells ─────────────────────────

const CB = { gx: 240, gy: 8, cell: 36, sx: 560, sy: 262, pitch: 22 };
function casesBench(first = {}) {
  const f = { n: 6, m: 6, s: 7, t: 7, same: 0, wheel: 0, ranged: 0, ...first };
  delete f.ev;
  const inEvent = (v, r, c) => (v.same ? r === c : r + c >= v.s && r + c <= v.t);
  const count = (v) => {
    let k = 0;
    for (let r = 1; r <= v.n; r += 1) for (let c = 1; c <= v.m; c += 1) if (inEvent(v, r, c)) k += 1;
    return k;
  };
  const sx = (s) => CB.sx + (s - 2) * CB.pitch + CB.pitch / 2;
  return {
    tag: 'Choisis les dés, puis glisse le repère le long des pupitres',
    first: f,
    vars: [
      { id: 's', before: 'somme de', min: 2, max: (v) => v.n + v.m, size: 2, hook: 'data-cr-lab-s' },
      { id: 't', before: 'à', min: 2, max: (v) => v.n + v.m, size: 2, hook: 'data-cr-lab-t' },
    ],
    cases: [
      { label: 'La mesure 7', set: { n: 6, m: 6, s: 7, t: 7, same: 0, wheel: 0, ranged: 0 } },
      { label: 'La mesure 2', set: { n: 6, m: 6, s: 2, t: 2, same: 0, wheel: 0, ranged: 0 } },
      { label: 'Le piège : une roue de 11 parts', set: { wheel: 1, ranged: 0, same: 0, s: 7, t: 7 } },
      { label: 'Deux dés à 4 faces, somme 5', set: { n: 4, m: 4, s: 5, t: 5, same: 0, wheel: 0, ranged: 0 } },
    ],
    quests: [
      {
        ask: 'Trouve une mesure de probabilité $\\dfrac{3}{36}$.',
        ok: (v) => !v.wheel && !v.same && v.n === 6 && v.m === 6 && v.s === v.t && count(v) === 3,
      },
      {
        ask: 'Avec deux dés à 4 faces, trouve la somme la plus probable.',
        ok: (v) => !v.wheel && !v.same && v.n === 4 && v.m === 4 && v.s === v.t && v.s === 5,
      },
    ],
    settle: (v) => {
      const top = v.n + v.m;
      const s = clamp(Math.round(v.s), 2, top);
      return { s, t: clamp(Math.round(Math.max(v.t, s)), s, top) };
    },
    view: VIEW,
    drag: {
      mark: ([x], v) => {
        const s = clamp(Math.round((x - CB.sx - CB.pitch / 2) / CB.pitch) + 2, 2, v.n + v.m);
        return { s, t: s, same: 0, wheel: 0 };
      },
      markt: ([x], v) => ({ t: clamp(Math.round((x - CB.sx - CB.pitch / 2) / CB.pitch) + 2, v.s, v.n + v.m) }),
    },
    press: {
      n: (v, a) => ({ n: Number(a), wheel: 0 }),
      m: (v, a) => ({ m: Number(a), wheel: 0 }),
      same: (v) => ({ same: v.same ? 0 : 1, wheel: 0 }),
      range: (v) => ({ ranged: v.ranged ? 0 : 1 }),
      dice: () => ({ wheel: 0 }),
    },
    draw: (v) => {
      let svg = '';
      // the faces of each die: three notches
      svg += textSvg(20, 18, 'dé rouge', { anchor: 'start', size: 16 });
      [4, 6, 8].forEach((k, i) => {
        svg += btn(`n:${k}`, `${k} faces`, 20 + i * 68, 26, 62, v.n === k && !v.wheel);
      });
      svg += textSvg(20, 84, 'dé bleu', { anchor: 'start', size: 16 });
      [4, 6, 8].forEach((k, i) => {
        svg += btn(`m:${k}`, `${k} faces`, 20 + i * 68, 92, 62, v.m === k && !v.wheel);
      });
      svg += btn('same', 'même face', 20, 140, 196, Boolean(v.same));
      svg += btn('range', v.ranged ? 'Remettre le tableau' : 'Ranger', 20, 184, 196, Boolean(v.ranged));
      if (v.wheel) {
        // the trap: ONE wheel of 11 equal parts, numbered 2 to 12 — no table
        const cx = 420;
        const cy = 160;
        const r = 140;
        for (let i = 0; i < 11; i += 1) {
          const a0 = (-90 + (360 * i) / 11) * (Math.PI / 180);
          const a1 = (-90 + (360 * (i + 1)) / 11) * (Math.PI / 180);
          const am = (a0 + a1) / 2;
          svg += `<path d="M${cx} ${cy}L${(cx + r * Math.cos(a0)).toFixed(1)} ${(cy + r * Math.sin(a0)).toFixed(1)}A${r} ${r} 0 0 1 ${(cx + r * Math.cos(a1)).toFixed(1)} ${(cy + r * Math.sin(a1)).toFixed(1)}Z" fill="${i + 2 === v.s ? '#c9d8fb' : '#f3efe4'}" stroke="${INK}" stroke-width="1.5"/>`;
          svg += textSvg(
            (cx + r * 0.7 * Math.cos(am)).toFixed(1),
            (cy + r * 0.7 * Math.sin(am) + 6).toFixed(1),
            i + 2,
            { size: 16 },
          );
        }
        svg += btn('dice', 'Revenir aux deux dés', 20, 228, 196);
        return {
          formula: `$p(${v.s}) = \\dfrac{1}{11}$`,
          tone: '',
          svg,
          lines: [
            'Une seule épreuve : 11 parts égales, pas de tableau.',
            'Avec deux dés, les sommes n’ont pas autant de cases.',
          ],
        };
      }
      const k = count(v);
      const all = v.n * v.m;
      const cell = Math.min(CB.cell, Math.floor(300 / Math.max(v.n, v.m)));
      if (!v.ranged) {
        for (let r = 1; r <= v.n; r += 1)
          for (let c = 1; c <= v.m; c += 1) {
            const on = inEvent(v, r, c);
            svg += `<rect x="${CB.gx + (c - 1) * cell}" y="${CB.gy + (r - 1) * cell}" width="${cell}" height="${cell}" fill="${on ? '#c9d8fb' : '#fff'}" stroke="${on ? BLUE : '#9fb6ef'}" stroke-width="${on ? 2.5 : 1.2}"/>`;
            svg += textSvg(CB.gx + (c - 0.5) * cell, CB.gy + (r - 0.5) * cell + 5, `${r}·${c}`, {
              size: 16,
              weight: 600,
            });
          }
      } else {
        // every cell under its stand: stacks of 24 px squares
        for (let s = 2; s <= v.n + v.m; s += 1) {
          const h = sumCount(s, v.n, v.m);
          const on = v.same ? false : s >= v.s && s <= v.t;
          for (let i = 0; i < h; i += 1)
            svg += `<rect x="${sx(s) - 9}" y="${CB.sy - 14 - (i + 1) * 26}" width="18" height="24" rx="3" fill="${on ? '#c9d8fb' : '#fff'}" stroke="${BLUE}" stroke-width="1.5"/>`;
        }
      }
      // the stands of every possible sum
      for (let s = 2; s <= v.n + v.m; s += 1) {
        const on = !v.same && s >= v.s && s <= v.t;
        svg += `<rect x="${sx(s) - 10}" y="${CB.sy - 10}" width="20" height="6" rx="2" fill="${on ? ORANGE : '#fff'}" stroke="${BLUE}" stroke-width="1.5"/>${textSvg(sx(s), CB.sy + 16, s, { size: 16 })}`;
      }
      if (!v.same) {
        svg += gripSvg('mark', sx(v.s), CB.sy + 38, 'x');
        if (v.t > v.s) svg += gripSvg('markt', sx(v.t), CB.sy + 38, 'x');
      }
      const what = v.same
        ? '\\text{même face}'
        : v.s === v.t
          ? `\\text{somme } ${v.s}`
          : `\\text{somme de } ${v.s} \\text{ à } ${v.t}`;
      return {
        formula: `$p(${what}) = ${frac(k, all)}$`,
        tone: k ? 'ok' : '',
        svg,
        lines: [
          `${k} case${k > 1 ? 's' : ''} favorable${k > 1 ? 's' : ''} sur ${all} : ${fracLine(k, all)}`,
          `Le tableau a ${v.n} lignes et ${v.m} colonnes.`,
        ],
      };
    },
  };
}

// ───────────────────────── 'aumoins': the wheel and the felt ─────────────────────────

const AB = { cx: 150, cy: 118, r: 100, gx: 430, gy: 10, size: 300 };
function aumoinsBench(first = { n: 4, k: 1 }) {
  return {
    tag: 'Tourne la limite des parts aiguës, agrandis le feutre',
    first: { n: first.n, k: first.k, f: first.n - first.k, films: 0, exact: 0 },
    vars: [
      { id: 'n', before: 'parts', min: 2, max: 8, size: 1, hook: 'data-cr-lab-n' },
      { id: 'k', before: 'aiguës', min: 1, max: (v) => v.n - 1, size: 1, hook: 'data-cr-lab-k' },
    ],
    cases: [
      { label: '4 parts, un la', set: { n: 4, k: 1, f: 3, films: 0, exact: 0 } },
      { label: 'Le piège : $4 + 4$', set: { n: 4, k: 1, f: 0, films: 1, exact: 0 } },
      { label: 'Exactement une fois', set: { n: 4, k: 1, f: 3, films: 0, exact: 1 } },
      { label: '6 parts, 3 aiguës', set: { n: 6, k: 3, f: 3, films: 0, exact: 0 } },
    ],
    quests: [
      {
        ask: 'Avec UNE seule part aiguë, dépasse une chance sur deux.',
        ok: (v) => v.k === 1 && 2 * leastOf(v.n, v.k) > v.n * v.n,
      },
      { ask: 'Rends « aucune fois » égale à $\\dfrac{1}{4}$.', ok: (v) => 4 * noneOf(v.n, v.k) === v.n * v.n },
    ],
    settle: (v) => {
      const n = clamp(Math.round(v.n), 2, 8);
      const k = clamp(Math.round(v.k), 1, n - 1);
      return { n, k, f: clamp(Math.round(v.f), 0, n) };
    },
    view: VIEW,
    drag: {
      // the boundary of the high parts, turned round the wheel: the last k parts are high
      edge: ([x, y], v) => {
        const a = (Math.atan2(y - AB.cy, x - AB.cx) * 180) / Math.PI + 90;
        const deg = (a + 360) % 360;
        const lowParts = clamp(Math.round(deg / (360 / v.n)), 1, v.n - 1);
        return { k: v.n - lowParts };
      },
      felt: ([x, y], v) => {
        const cell = AB.size / v.n;
        return { f: clamp(Math.round(Math.max(x - AB.gx, y - AB.gy) / cell), 0, v.n) };
      },
    },
    press: {
      films: (v) => ({ films: v.films ? 0 : 1 }),
      exact: (v) => ({ exact: v.exact ? 0 : 1 }),
      n: (v, a) => ({ n: clamp(v.n + Number(a), 2, 8) }),
    },
    draw: (v) => {
      const L = v.n - v.k;
      const cell = AB.size / v.n;
      let svg = '';
      for (let i = 0; i < v.n; i += 1) {
        const a0 = (-90 + (360 * i) / v.n) * (Math.PI / 180);
        const a1 = (-90 + (360 * (i + 1)) / v.n) * (Math.PI / 180);
        const big = 360 / v.n > 180 ? 1 : 0;
        svg += `<path d="M${AB.cx} ${AB.cy}L${(AB.cx + AB.r * Math.cos(a0)).toFixed(1)} ${(AB.cy + AB.r * Math.sin(a0)).toFixed(1)}A${AB.r} ${AB.r} 0 ${big} 1 ${(AB.cx + AB.r * Math.cos(a1)).toFixed(1)} ${(AB.cy + AB.r * Math.sin(a1)).toFixed(1)}Z" fill="${i >= L ? '#b9c7f7' : '#f3efe4'}" stroke="${INK}" stroke-width="1.5"/>`;
        const am = (a0 + a1) / 2;
        svg += textSvg(
          (AB.cx + AB.r * 0.66 * Math.cos(am)).toFixed(1),
          (AB.cy + AB.r * 0.66 * Math.sin(am) + 5).toFixed(1),
          i >= L ? 'aiguë' : 'grave',
          { size: 16 },
        );
      }
      const ae = ((-90 + (360 * L) / v.n) * Math.PI) / 180;
      svg += gripSvg(
        'edge',
        (AB.cx + (AB.r + 14) * Math.cos(ae)).toFixed(1),
        (AB.cy + (AB.r + 14) * Math.sin(ae)).toFixed(1),
        'xy',
      );
      svg += btn('n:-1', '− une part', 20, 242, 136) + btn('n:1', '+ une part', 162, 242, 136);
      svg += btn('films', v.films ? 'Ranger les films' : 'Les deux films', 20, 282, 136, Boolean(v.films));
      svg += btn('exact', 'exactement une fois', 162, 282, 176, Boolean(v.exact));
      // the pegboard n × n, the high rows and columns last
      for (let r = 0; r < v.n; r += 1)
        for (let c = 0; c < v.n; c += 1) {
          const hi = r >= L || c >= L;
          const lifted = v.exact && r >= L && c >= L;
          svg += `<rect x="${AB.gx + c * cell}" y="${AB.gy + r * cell}" width="${cell}" height="${cell}" fill="${lifted ? '#f3f6f2' : hi ? '#e4eafc' : '#fff'}" stroke="${lifted ? '#9aa3b5' : '#9fb6ef'}" stroke-width="1.3"${lifted ? ' stroke-dasharray="4 3"' : ''}/>`;
        }
      if (v.films)
        for (let i = L; i < v.n; i += 1) {
          svg += `<rect x="${AB.gx}" y="${AB.gy + i * cell}" width="${AB.size}" height="${cell}" fill="rgba(240,138,36,.22)" stroke="${ORANGE}" stroke-width="2"/>`;
          svg += `<rect x="${AB.gx + i * cell}" y="${AB.gy}" width="${cell}" height="${AB.size}" fill="rgba(59,108,246,.2)" stroke="${BLUE}" stroke-width="2"/>`;
        }
      if (v.f) {
        svg += `<rect x="${AB.gx}" y="${AB.gy}" width="${v.f * cell}" height="${v.f * cell}" fill="rgba(120,128,145,.55)" stroke="#5b6478" stroke-width="2"/>`;
        for (let r = 0; r < v.f; r += 1)
          for (let c = 0; c < v.f; c += 1)
            if (r >= L || c >= L)
              svg += `<rect x="${AB.gx + c * cell + 3}" y="${AB.gy + r * cell + 3}" width="${cell - 6}" height="${cell - 6}" fill="none" stroke="${RED}" stroke-width="3"/>`;
      }
      svg += gripSvg('felt', AB.gx + v.f * cell, AB.gy + v.f * cell, 'xy');
      const all = v.n * v.n;
      const none = noneOf(v.n, v.k);
      const lines = [];
      if (v.exact) {
        const e = exactlyOf(v.n, v.k);
        lines.push(
          `Exactement une fois : ${e} cases, ${v.k === 1 ? 'sans la case du coin' : `sans les ${v.k * v.k} cases du coin`}.`,
        );
        lines.push(`Au moins une fois : ${leastOf(v.n, v.k)} cases sur ${all}.`);
        return { formula: `$p(\\text{exactement une fois}) = ${frac(e, all)}$`, tone: '', svg, lines };
      }
      if (v.films)
        lines.push(
          `Les films : $${v.k * v.n} + ${v.k * v.n}$ prend ${v.k * v.k} case${v.k > 1 ? 's' : ''} du coin deux fois.`,
        );
      lines.push(
        v.f === L
          ? `Aucune fois : $${L} \\times ${L} = ${none}$ cases sous le feutre.`
          : `Le feutre couvre ${v.f * v.f} case${v.f * v.f > 1 ? 's' : ''} : ${v.f > L ? 'des cases rouges ont une note aiguë' : 'des cases sans note aiguë sonnent encore'}.`,
      );
      lines.push(`Au moins une fois : ${fracLine(all - none, all)}`);
      return {
        formula: `$1 - ${frac(none, all)}$ $= ${frac(all - none, all)}$`,
        tone: v.f === L ? 'ok' : '',
        svg,
        lines,
      };
    },
  };
}

const BENCHES = { tableau: tableauBench, cases: casesBench, aumoins: aumoinsBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'tableau', first } = {}) => ({
  prefix: 'cr',
  kind,
  ...BENCHES[kind](first),
});
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
