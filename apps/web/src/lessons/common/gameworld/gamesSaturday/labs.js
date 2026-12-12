/**
 * « Le samedi des jeux » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the day's own objects, large, moved by hand (owner, 2026-12-11).
 *   etabli    a die of 6, 8 or 12 faces: stickers added or taken animal by animal, the faces grouped in columns — the
 *             issues and whether they are equally likely; the wooden block 2 × 3 × 5 cm as the trap;
 *   chevalet  a rack of n slots, always the same length, graduated from 0 to 1: k tiles laid — favourable over possible;
 *   anneau    the n faces of a die as a ring: the k last ones are A, the others « non A »; the two arcs make 1. A card
 *             with a decimal probability turns the ring into a hundred ticks.
 * Pure readers (`etabliLines`, `rackLines`, `ringLines`) are tested; a bench only shows, it never marks.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { fr } from '../kit2d/num';
import { ANIMAL_NAME, arcPath, faceAreas, gcd, stickerSvg, sumOf } from './field';

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const GREY = '#7d879c';
const ORANGE = '#d9730d';
const AN = ['lapin', 'tortue', 'renard', 'herisson'];
const KEYS = ['a', 'b', 'c', 'd'];
const tdec = (v, d = 2) => fr(v, d).replace(',', '{,}');
const frac = (a, b) => `\\dfrac{${a}}{${b}}`;

// ───────────────────────── l’établi: the die's faces and their columns ─────────────────────────

/** What the établi says of a die of `n` faces stuck `counts` (PURE). */
export function etabliLines(n, counts) {
  const sum = sumOf(counts);
  if (sum < n) return [`Il reste $${n - sum}$ ${n - sum === 1 ? 'face' : 'faces'} sans animal.`];
  if (sum > n) return [`$${sum}$ autocollants pour $${n}$ faces : il y en a trop.`];
  const here = AN.filter((_, i) => counts[i] > 0);
  const k = counts.filter((c) => c > 0);
  const lines = [
    `$${here.length}$ ${here.length === 1 ? 'issue' : 'issues'} : ${here.map((a) => ANIMAL_NAME[a]).join(', ')}.`,
  ];
  if (k.every((c) => c === k[0])) lines.push(`Équiprobables : chaque animal est sur $${k[0]}$ faces.`);
  else {
    const most = counts.indexOf(Math.max(...k));
    const least = counts.indexOf(Math.min(...k));
    lines.push(
      `Pas équiprobables : le ${ANIMAL_NAME[AN[most]]} est sur $${counts[most]}$ faces, le ${ANIMAL_NAME[AN[least]]} sur $${counts[least]}$.`,
    );
  }
  return lines;
}

function etabliBench() {
  const countsOfV = (v) => KEYS.map((key) => v[key]);
  return {
    tag: 'Colle les animaux sur les faces du dé',
    first: { n: 6, a: 3, b: 2, c: 1, d: 0, block: false },
    vars: KEYS.map((id, i) => ({
      id,
      before: `${ANIMAL_NAME[AN[i]]}s`,
      min: 0,
      max: 12,
      size: 2,
      hook: i === 0 ? 'data-sj-lab-x' : '',
    })),
    cases: [
      { label: '6 faces : 2 + 2 + 2', set: { n: 6, a: 2, b: 2, c: 2, d: 0, block: false } },
      { label: 'le piège : 3 + 2 + 1', set: { n: 6, a: 3, b: 2, c: 1, d: 0, block: false } },
      { label: '8 faces, quatre animaux', set: { n: 8, a: 2, b: 2, c: 2, d: 2, block: false } },
      { label: 'le pavé 2 × 3 × 5', set: { block: true } },
    ],
    quests: [
      {
        ask: 'Fais un dé à $12$ faces où quatre animaux sont équiprobables.',
        ok: (v) => !v.block && v.n === 12 && KEYS.every((key) => v[key] === 3),
      },
      {
        ask: 'Fais un dé à $12$ faces, trois animaux : l’un a deux fois plus de chances que chacun des deux autres.',
        ok: (v) => !v.block && v.n === 12 && v.d === 0 && [v.a, v.b, v.c].sort((x, y) => x - y).join() === '3,3,6',
      },
    ],
    view: VIEW,
    press: {
      n: (v, arg) => ({ n: Number(arg), block: false }),
      add: (v, arg) => ({ [arg]: clamp(v[arg] + 1, 0, 12), block: false }),
      del: (v, arg) => ({ [arg]: clamp(v[arg] - 1, 0, 12), block: false }),
    },
    draw: (v) => {
      const tabs = [6, 8, 12]
        .map(
          (n, i) =>
            `<g data-press="n:${n}" style="cursor:pointer"><rect x="${30 + i * 92}" y="14" width="80" height="34" rx="9" fill="${v.n === n && !v.block ? BLUE : '#eef3ff'}" stroke="${BLUE}" stroke-width="2"/>${textSvg(70 + i * 92, 37, `${n} faces`, { size: 15, cls: v.n === n && !v.block ? 'is-white' : '' })}</g>`,
        )
        .join('');
      if (v.block) {
        const areas = faceAreas([2, 3, 5]);
        const dims = [
          [2, 3],
          [2, 5],
          [3, 5],
        ];
        let x = 40;
        const faces = dims
          .map(([a, b], i) => {
            const g = `<rect x="${x}" y="${300 - b * 34}" width="${a * 34}" height="${b * 34}" rx="4" fill="#f1dcb4" stroke="${BLUE}" stroke-width="3"/>${textSvg(x + (a * 34) / 2, 330, `${areas[i]} cm²`, { size: 17 })}${textSvg(x + (a * 34) / 2, 352, `${a} × ${b}`, { size: 14, cls: 'is-soft' })}`;
            x += a * 34 + 50;
            return g;
          })
          .join('');
        return {
          formula: `$${areas.join('\\text{ cm}^2,\\ ')}\\text{ cm}^2$`,
          tone: 'no',
          svg: `${tabs}${faces}${textSvg(470, 140, 'deux faces de chaque sorte', { size: 17, anchor: 'start' })}${textSvg(470, 170, 'six faces, pas pareilles', { size: 17, anchor: 'start', cls: 'is-no' })}`,
          lines: [
            'Le pavé a six faces numérotées, mais elles ne sont pas pareilles : il n’est pas équilibré.',
            'Ses six issues ne sont pas équiprobables.',
          ],
        };
      }
      const counts = countsOfV(v);
      const faces = [];
      AN.forEach((a, i) => {
        for (let j = 0; j < counts[i]; j += 1) faces.push(a);
      });
      const per = v.n === 12 ? 6 : v.n === 8 ? 4 : 3;
      let net = '';
      for (let k = 0; k < v.n; k += 1) {
        const x = 50 + (k % per) * 58;
        const y = 78 + Math.floor(k / per) * 58;
        net += `<rect x="${x}" y="${y}" width="52" height="52" rx="6" fill="#eef3ff" stroke="${BLUE}" stroke-width="2"${faces[k] ? '' : ' stroke-dasharray="5 4"'}/>`;
        if (faces[k]) net += stickerSvg(faces[k], x + 26, y + 26, 21);
      }
      const extra = Math.max(0, faces.length - v.n);
      if (extra) net += textSvg(50, 340, `${extra} de trop`, { size: 16, anchor: 'start', cls: 'is-no' });
      const top = Math.max(1, ...counts);
      const u = Math.min(34, 220 / top);
      let cols = '';
      AN.forEach((a, i) => {
        const x = 420 + i * 72;
        for (let j = 0; j < counts[i]; j += 1)
          cols += `<rect x="${x}" y="${(300 - (j + 1) * u).toFixed(1)}" width="56" height="${(u - 3).toFixed(1)}" rx="5" fill="#fff" stroke="${BLUE}" stroke-width="2"/>`;
        cols += stickerSvg(a, x + 28, 330, 15);
        cols += `<g data-press="add:${KEYS[i]}" style="cursor:pointer"><circle cx="${x + 46}" cy="352" r="11" fill="${BLUE}"/>${textSvg(x + 46, 357, '+', { size: 16, cls: 'is-white' })}</g>`;
        cols += `<g data-press="del:${KEYS[i]}" style="cursor:pointer"><circle cx="${x + 10}" cy="352" r="11" fill="#eef3ff" stroke="${BLUE}"/>${textSvg(x + 10, 357, '−', { size: 16 })}</g>`;
        cols += textSvg(x + 28, (300 - counts[i] * u - 8).toFixed(1), counts[i], { size: 16 });
      });
      const sum = sumOf(counts);
      const k = counts.filter((c) => c > 0);
      return {
        formula: `$${counts.join(' + ')} = ${sum}$`,
        tone: sum === v.n && k.every((c) => c === k[0]) ? 'ok' : sum === v.n ? 'no' : '',
        svg: `${tabs}${net}<path d="M410 300H710" stroke="#16203d" stroke-width="2"/>${cols}`,
        lines: etabliLines(v.n, counts),
      };
    },
  };
}

// ───────────────────────── le chevalet: favourable over possible ─────────────────────────

/** What the rack says of k tiles laid on n (PURE). */
export function rackLines(n, k) {
  const g = gcd(k, n) || 1;
  const p = `$p = ${frac(k, n)}${g > 1 && k ? ` = ${frac(k / g, n / g)}` : ''}$`;
  if (k === 0) return [`Aucune tuile ne fait rejouer : ${p}, c’est impossible.`];
  if (k === n) return [`Toutes les tuiles font rejouer : ${p}, c’est certain.`];
  return [`$${k}$ issues favorables sur $${n}$ issues possibles.`, p];
}

function chevaletBench() {
  const X0 = 20;
  const LEN = 680;
  return {
    tag: 'Pose les tuiles qui font rejouer',
    first: { n: 11, k: 5, trap: false },
    vars: [
      { id: 'n', before: 'tuiles du sac', min: 2, max: 30, size: 2, hook: 'data-sj-lab-x' },
      { id: 'k', before: 'qui font rejouer', min: 0, max: (v) => v.n, size: 2 },
    ],
    cases: [
      { label: 'MEDIATHEQUE : 5 consonnes', set: { n: 11, k: 5, trap: false } },
      { label: 'toutes les tuiles', set: (v) => ({ k: v.n, trap: false }) },
      { label: 'aucune tuile', set: { k: 0, trap: false } },
      { label: 'le piège : 5 sur 6', set: { n: 6, k: 5, trap: true } },
    ],
    quests: [
      { ask: 'Fais $p = \\dfrac{1}{2}$ avec un sac de $14$ tuiles.', ok: (v) => v.n === 14 && v.k === 7 },
      { ask: 'Fais $p = \\dfrac{3}{4}$ avec moins de $10$ tuiles.', ok: (v) => v.n < 10 && 4 * v.k === 3 * v.n },
    ],
    settle: (v) => ({ k: Math.min(v.k, v.n), trap: v.trap && v.n === 6 && v.k === 5 }),
    view: VIEW,
    drag: { mark: ([x], v) => ({ k: clamp(Math.round(((x - X0) / LEN) * v.n), 0, v.n), trap: false }) },
    press: { slot: (v, arg) => ({ k: Number(arg) + 1 === v.k ? Number(arg) : Number(arg) + 1, trap: false }) },
    draw: (v) => {
      const u = LEN / v.n;
      let rack = `<rect x="${X0 - 8}" y="120" width="${LEN + 16}" height="80" rx="10" fill="#d9b98a"/>`;
      for (let i = 0; i < v.n; i += 1) {
        const on = i < v.k;
        rack += `<g data-press="slot:${i}" style="cursor:pointer"><rect x="${(X0 + i * u + 1).toFixed(1)}" y="128" width="${(u - 2).toFixed(1)}" height="64" rx="4" class="sj-lab-slot${on ? ' is-on' : ''}"/>${on && u >= 22 ? textSvg((X0 + (i + 0.5) * u).toFixed(1), 168, 'BCDFGLMNPRST'[i % 12], { size: Math.max(13, Math.min(22, u * 0.5)) }) : ''}</g>`;
      }
      const mx = X0 + u * v.k;
      const edge = `<path d="M${X0} 222H${X0 + LEN}" stroke="#16203d" stroke-width="2"/>${[0, 0.5, 1]
        .map(
          (p) =>
            `<path d="M${X0 + LEN * p} 222v12" stroke="#16203d" stroke-width="2"/>${textSvg(X0 + LEN * p, 256, p === 0.5 ? '0,5' : p, { size: 16 })}`,
        )
        .join('')}`;
      const mark = `<path d="M${mx.toFixed(1)} 104V232" stroke="${BLUE}" stroke-width="4"/>${gripSvg('mark', mx.toFixed(1), 296, 'x')}`;
      const trap = v.trap
        ? `<rect x="${X0}" y="74" width="${LEN}" height="22" rx="5" fill="#ffe0d8" stroke="${ORANGE}"/>${textSvg(X0 + LEN / 2, 91, 'le sac a 11 tuiles : 6 voyelles et 5 consonnes', { size: 15 })}`
        : '';
      return {
        formula: `$p = ${frac(v.k, v.n)} \\approx ${tdec(v.k / v.n)}$`,
        tone: v.trap ? 'no' : '',
        svg: `${trap}${rack}${edge}${mark}`,
        lines: v.trap
          ? [
              'Le piège : ce $6$ compte les voyelles, pas toutes les tuiles du sac.',
              'Avec les $11$ tuiles : $p = \\dfrac{5}{11}$.',
            ]
          : rackLines(v.n, v.k),
      };
    },
  };
}

// ───────────────────────── l’anneau: an event and its contrary ─────────────────────────

/** What the ring says of A, the k last faces of n (PURE). */
export function ringLines(n, k) {
  return [
    `$p(A) = ${frac(k, n)}$ et $p(\\text{non } A) = ${frac(n - k, n)}$.`,
    `$${frac(k, n)} + ${frac(n - k, n)} = ${frac(n, n)} = 1$`,
  ];
}

function anneauBench() {
  const C = { cx: 190, cy: 190, r: 140 };
  const pol = (a, r = C.r) => [C.cx + r * Math.sin((a * Math.PI) / 180), C.cy - r * Math.cos((a * Math.PI) / 180)];
  const arc = (p0, p1, fill) =>
    p1 - p0 > 0.0001
      ? `<path d="${arcPath(360 * p0, 360 * p1, C.r - 24, C.r + 24, C)}" fill="${fill}" fill-opacity=".35" stroke="${fill}" stroke-width="2"/>`
      : '';
  return {
    tag: 'Partage l’anneau entre A et son contraire',
    first: { n: 20, k: 14, mode: 'n', p: 0.3, trap: false },
    vars: [
      { id: 'n', before: 'faces', min: 4, max: 30, size: 2, hook: 'data-sj-lab-x' },
      { id: 'k', before: 'dans $A$', min: 0, max: (v) => v.n, size: 2 },
    ],
    cases: [
      { label: 'au moins 7 sur 20', set: { n: 20, k: 14, mode: 'n', trap: false } },
      { label: 'le piège : plus de 10', set: { n: 20, k: 10, mode: 'n', trap: true } },
      { label: 'le dragon : 0,3', set: { mode: 'dec', p: 0.3, trap: false } },
      { label: 'au moins 1', set: { n: 20, k: 20, mode: 'n', trap: false } },
    ],
    quests: [
      {
        ask: 'Fais $p(\\text{non } A) = \\dfrac{1}{4}$ avec un dé à $20$ faces.',
        ok: (v) => v.mode === 'n' && v.n === 20 && v.k === 15,
      },
      {
        ask: 'Fais $p(A) = p(\\text{non } A)$ avec un dé à $20$ faces.',
        ok: (v) => v.mode === 'n' && v.n === 20 && v.k === 10,
      },
    ],
    settle: (v) => ({
      k: Math.min(v.k, v.n),
      trap: v.trap && v.n === 20 && v.k === 10,
    }),
    view: VIEW,
    press: { tok: (v, arg) => ({ k: v.n - Number(arg) + 1, mode: 'n', trap: false }) },
    drag: {
      end: ([x, y], v) => {
        const a = ((Math.atan2(x - C.cx, C.cy - y) * 180) / Math.PI + 360) % 360;
        return v.mode === 'dec'
          ? { p: clamp(Math.round(a / 3.6) / 100, 0, 1) }
          : { k: clamp(v.n - Math.round((a / 360) * v.n), 0, v.n), trap: false };
      },
    },
    draw: (v) => {
      if (v.mode === 'dec') {
        let ticks = '';
        for (let t = 0; t < 100; t += 1) {
          const [x0, y0] = pol(3.6 * t, C.r - (t % 10 ? 8 : 16));
          const [x1, y1] = pol(3.6 * t, C.r + (t % 10 ? 8 : 16));
          ticks += `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}" stroke="${t % 10 ? '#9aa6c4' : '#16203d'}" stroke-width="${t % 10 ? 1.5 : 2.5}"/>`;
        }
        const [gx, gy] = pol(360 * v.p, C.r + 44);
        return {
          formula: `$1 - ${tdec(v.p)} = ${tdec(1 - v.p)}$`,
          tone: '',
          svg: `${arc(0, v.p, BLUE)}${arc(v.p, 1, GREY)}${ticks}${gripSvg('end', gx.toFixed(1), gy.toFixed(1), 'xy')}
            ${textSvg(420, 120, `A : ${fr(v.p)}`, { size: 20, anchor: 'start', cls: 'is-blue' })}
            ${textSvg(420, 160, `non A : ${fr(Math.round((1 - v.p) * 100) / 100)}`, { size: 20, anchor: 'start', cls: 'is-soft' })}`,
          lines: [
            `$p(A) = ${tdec(v.p)}$ : on ne compte pas, on retire à $1$.`,
            `$p(\\text{non } A) = 1 - ${tdec(v.p)} = ${tdec(1 - v.p)}$`,
          ],
        };
      }
      const s = Math.min(34, (2 * Math.PI * C.r * 0.8) / v.n);
      let ring = `${arc(1 - v.k / v.n, 1, BLUE)}${arc(0, 1 - v.k / v.n, GREY)}`;
      for (let i = 0; i < v.n; i += 1) {
        const f = i + 1;
        const inA = f > v.n - v.k;
        const [x, y] = pol((360 * (i + 0.5)) / v.n);
        const hole = v.trap && f === 10;
        ring += `<g data-press="tok:${f}" style="cursor:pointer"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(s / 2).toFixed(1)}" fill="${hole ? '#ffe9a8' : inA ? '#dfe9ff' : '#c9ced9'}" stroke="${hole ? ORANGE : inA ? BLUE : GREY}" stroke-width="2"/>${textSvg(x.toFixed(1), (y + 5).toFixed(1), f, { size: 16 })}</g>`;
      }
      const [gx, gy] = pol(360 * (1 - v.k / v.n), C.r + 44);
      return {
        formula: `$${frac(v.k, v.n)} + ${frac(v.n - v.k, v.n)} = 1$`,
        tone: v.trap ? 'no' : '',
        svg: `${ring}${gripSvg('end', gx.toFixed(1), gy.toFixed(1), 'xy')}
          ${textSvg(420, 110, `A : les ${v.k} dernières faces`, { size: 18, anchor: 'start', cls: 'is-blue' })}
          ${textSvg(420, 146, `non A : les ${v.n - v.k} autres`, { size: 18, anchor: 'start', cls: 'is-soft' })}`,
        lines: v.trap
          ? [
              'Le piège : le contraire de « plus de $10$ » est « $10$ ou moins », la face $10$ comprise.',
              ...ringLines(v.n, v.k).slice(0, 1),
            ]
          : ringLines(v.n, v.k),
      };
    },
  };
}

const nb = (s) =>
  typeof s === 'string'
    ? s
        .split(/(\$[^$]*\$)/)
        .map((p, i) => (i % 2 ? p : p.replace(/ ([:;!?»])/g, ' $1').replace(/« /g, '« ')))
        .join('')
    : s;
/** A bench whose every sentence (tag, cases, challenges, fields, lines) is written with French typography (PURE). */
const french = (spec) => ({
  ...spec,
  tag: nb(spec.tag),
  cases: spec.cases?.map((c) => ({ ...c, label: nb(c.label) })),
  quests: spec.quests?.map((q) => ({ ...q, ask: nb(q.ask) })),
  vars: spec.vars?.map((f) => ({
    ...f,
    before: nb(f.before),
    after: typeof f.after === 'function' ? (v) => nb(f.after(v)) : nb(f.after),
  })),
  draw: (v) => {
    const d = spec.draw(v);
    return { ...d, lines: d.lines?.map(nb) };
  },
});

const BENCHES = { etabli: etabliBench, chevalet: chevaletBench, anneau: anneauBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = (lab = {}) => french({ prefix: 'sj', kind: lab.kind, ...BENCHES[lab.kind](lab) });
/** kit2d's `spec.labOf`: the window's `lab` (its kind) mounted into the fiche's column. */
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
