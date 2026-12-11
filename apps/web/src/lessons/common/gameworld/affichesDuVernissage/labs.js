/**
 * « Les affiches du vernissage » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the window's own objects, large, moved by hand (owner, 2026-12-11: « the manipulation
 * must have more space and be more powerful »). One bench per `lab.kind`:
 *   line   the copy room's photo and its bands of 10 % (the window's `t` > 0), or the stationer's price laid as ten
 *          pieces (`t` < 0): he pulls the evolution, the copy or the price follows; beside them the line x ↦ kx on ONE
 *          orthonormal frame (GAME_WORLD.md §0 A19);
 *   chain  the print shop's zoom cards, two in a row: the second one is measured on what the first has made;
 *   read   a multiplier on a ruler around 1, and the hundred squares of the start: what stays, what leaves, what is added.
 * Pure helpers (`lineRead`, `chainRead`, `coefRead`, `coverOf`) are tested; a bench only shows.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { fr } from '../kit2d/num';
import { chainOf, coefOf, dec, decTex, DECK, signedTex } from './maths';
import { BLUE, GREEN, RED } from './places/common';

/** An evolution of t % (whole, −90 … 100): its multiplier in hundredths and its sentence. PURE. */
export function lineRead(t) {
  const k = coefOf(t);
  return {
    k,
    tex:
      t === 0
        ? '0\\,\\% : \\times 1 \\text{ — rien ne change}'
        : `${signedTex(t)} : \\times \\left(1 ${t < 0 ? '-' : '+'} \\dfrac{${Math.abs(t)}}{100}\\right) = \\times ${decTex(k, 2)}`,
    f: `x \\mapsto ${decTex(k, 2)}x`,
  };
}

/** Two evolutions in a row (whole percents): the product in ten-thousandths, the evolution in hundredths of %. PURE. */
export function chainRead(a, b) {
  const c = chainOf(a, b);
  const rate = c - 10000; // hundredths of a percent, signed
  return {
    c,
    rate,
    tex: `${decTex(coefOf(a), 2)} \\times ${decTex(coefOf(b), 2)} = ${decTex(c, 4)}`,
    end:
      rate === 0
        ? 'retour pile au départ'
        : `${rate < 0 ? 'une diminution' : 'une augmentation'} de ${dec(Math.abs(rate), 2)} %`,
  };
}

/** A multiplier in ten-thousandths: the evolution read against 1. PURE. */
export function coefRead(c) {
  const rate = c - 10000;
  return {
    rate,
    tex:
      rate === 0
        ? '\\times 1 : \\text{rien ne change}'
        : `${decTex(c, 4)} ${rate < 0 ? '<' : '>'} 1 \\quad ${rate < 0 ? `1 - ${decTex(c, 4)}` : `${decTex(c, 4)} - 1`} = ${decTex(Math.abs(rate), 4)}`,
    end:
      rate === 0
        ? 'aucune évolution'
        : `${rate < 0 ? 'une diminution' : 'une augmentation'} de ${dec(Math.abs(rate), 2)} %`,
  };
}

// ───────────────────────── the benches ─────────────────────────

const VIEW = [720, 370];
const ORANGE = '#d9730d';
const PALE = '#e3e9f6';
const SOFT = '#cdd9fb';
/** « +20 % », « −30 % » in a sentence. */
const pct = (t) => `${t < 0 ? '−' : '+'}${fr(Math.abs(t))} %`;
/** « 1 + 0{,}2 » or « 1 - 0{,}3 » (PURE). */
const oneTex = (t) => `1 ${t < 0 ? '-' : '+'} ${decTex(Math.abs(t), 2)}`;

/**
 * THE ORTHONORMAL FRAME of the line bench (PURE): the same `unit` px per cm (or €) on both axes, `xMax` × `yMax`
 * units from the corner (`ox`, `oy`). → { px, py, svg }.
 */
export function frameOf({ ox, oy, unit, xMax, yMax, step, name }) {
  const px = (x) => ox + x * unit;
  const py = (y) => oy - y * unit;
  let svg = '';
  for (let x = 0; x <= xMax; x += step)
    svg += `<line x1="${px(x)}" y1="${py(0)}" x2="${px(x)}" y2="${py(yMax)}" stroke="${PALE}" stroke-width="1.5"/>${x && x % (2 * step) === 0 ? textSvg(px(x), py(0) + 19, x, { size: 13, cls: 'is-soft' }) : ''}`;
  for (let y = 0; y <= yMax; y += step)
    svg += `<line x1="${px(0)}" y1="${py(y)}" x2="${px(xMax)}" y2="${py(y)}" stroke="${PALE}" stroke-width="1.5"/>${y && y % (2 * step) === 0 ? textSvg(px(0) - 6, py(y) + 5, y, { size: 13, anchor: 'end', cls: 'is-soft' }) : ''}`;
  svg += `<path d="M ${px(0)} ${py(yMax) - 6} V ${py(0)} H ${px(xMax) + 6}" fill="none" stroke="#16203d" stroke-width="2.5"/>
    ${textSvg(px(0) - 6, py(0) + 19, 0, { size: 13, anchor: 'end', cls: 'is-soft' })}
    ${textSvg(px(0) + 6, py(yMax) + 4, `après (${name})`, { size: 13, anchor: 'start', cls: 'is-soft' })}
    ${textSvg(px(xMax), py(0) - 8, `avant (${name})`, { size: 13, anchor: 'end', cls: 'is-soft' })}`;
  return { px, py, svg };
}

/** The two worlds of the line bench: the copy room (cm) and the stationer's (€). */
const THEMES = {
  photo: {
    name: 'cm',
    x: { before: 'une photo de', after: 'cm,' },
    first: { x: 40 },
    what: (x) => `la photo de ${fr(x)} cm`,
    after: 'la copie',
    quests: [
      { ask: 'Copie la photo de 40 cm en une affiche de 50 cm.', ok: (v) => v.x === 40 && v.t === 25 },
      { ask: 'Trouve l’évolution qui double la photo.', ok: (v) => v.t === 100 },
    ],
    trap: {
      label: 'le piège : $\\times 1{,}5$',
      t: 5,
      ghost: 150,
      says: '$\\times 1{,}5$ ajouterait la moitié : $+50\\,\\%$.',
    },
  },
  price: {
    name: '€',
    x: { before: 'un prix de', after: '€,' },
    first: { x: 20 },
    what: (x) => `le prix de ${fr(x)} €`,
    after: 'le nouveau prix',
    quests: [
      { ask: 'Le cadre de 50 € doit coûter 40 € : règle la remise.', ok: (v) => v.x === 50 && v.t === -20 },
      { ask: 'Ne laisse qu’un quart du prix.', ok: (v) => v.t === -75 },
    ],
    trap: {
      label: 'le piège : $\\times 0{,}3$',
      t: -30,
      ghost: 30,
      says: '$\\times 0{,}3$ donne ce qui part, pas ce qui reste.',
    },
  },
};

/** The ten pieces of 10 % of the start, and the pieces added or taken back: { kept, added, gone } in % (PURE). */
export const coverOf = (t) => ({ kept: Math.min(100, 100 + t), added: Math.max(0, t), gone: Math.max(0, -t) });

function lineBench({ t = 20 } = {}) {
  const T = THEMES[t < 0 ? 'price' : 'photo'];
  const [X0, PER] = [22, 1.95]; // px per % of the start: 200 % fills 390 px
  const G = frameOf({ ox: 468, oy: 332, unit: 2.3, xMax: 100, yMax: 130, step: 10, name: T.name });
  const ghostOn = (v) => v.trap && v.t === T.trap.t;
  return {
    tag: t < 0 ? 'Tire la remise : les pièces repartent' : 'Tire l’agrandissement : les bandes s’ajoutent',
    first: { ...T.first, t, trap: false },
    vars: [
      {
        id: 'x',
        ...(T.x.before && { before: T.x.before }),
        after: T.x.after,
        min: 1,
        max: 100,
        size: 3,
        hook: 'data-av-lab-x',
      },
      { id: 't', before: 'évolution', after: '%', min: -90, max: 100, size: 3, hook: 'data-av-lab-t' },
    ],
    cases: [
      { label: t < 0 ? '$-15\\,\\%$' : '$+35\\,\\%$', set: { t: t < 0 ? -15 : 35, trap: false } },
      { label: T.trap.label, set: { t: T.trap.t, trap: true } },
    ],
    quests: T.quests,
    settle: (v) => ({ trap: ghostOn(v) }),
    view: VIEW,
    drag: {
      t: ([x]) => ({ t: clamp(Math.round((x - X0) / PER / 5) * 5 - 100, -90, 100), trap: false }),
      x: ([x]) => ({ x: clamp(Math.round((x - G.px(0)) / 2.3), 1, 100) }),
    },
    draw: (v) => {
      const k = coefOf(v.t) / 100;
      const y = (v.x * coefOf(v.t)) / 100;
      const c = coverOf(v.t);
      const bar = (top, pct0, n) =>
        `${Array.from({ length: Math.ceil(pct0 / 10) }, (_, i) => `<rect x="${X0 + i * 10 * PER}" y="${top}" width="${Math.min(10, pct0 - i * 10) * PER}" height="58" fill="${i % 2 ? SOFT : '#e7eeff'}" stroke="${BLUE}" stroke-width="2"/>`).join('')}${n}`;
      const end = X0 + (100 + v.t) * PER;
      const tone = v.t < 0 ? RED : v.t > 0 ? GREEN : BLUE;
      const label = (x0, x1, top, text, cls) =>
        x1 - x0 > 40 ? textSvg((x0 + x1) / 2, top + 36, text, { size: 16, cls }) : '';
      const ghost = ghostOn(v)
        ? `<rect x="${X0}" y="186" width="${T.trap.ghost * PER}" height="58" fill="none" stroke="${ORANGE}" stroke-width="3" stroke-dasharray="8 6"/>${textSvg(X0 + T.trap.ghost * PER - 6, 268, `× ${dec(T.trap.ghost, 2)}`, { size: 16, anchor: 'end', cls: 'is-no' })}`
        : '';
      const inFrame = y <= 130;
      const lineEnd = k * 100 > 130 ? [130 / k, 130] : [100, k * 100];
      return {
        formula: `$${fr(v.x).replace(',', '{,}')} \\times (${oneTex(v.t)}) = ${fr(v.x).replace(',', '{,}')} \\times ${decTex(coefOf(v.t), 2)} = ${fr(y).replace(',', '{,}').replace(/\s/g, '\\,')}$`,
        tone: v.t > 0 ? 'ok' : v.t < 0 ? 'no' : '',
        svg: `${textSvg(X0, 30, `avant : ${T.what(v.x)}`, { size: 16, anchor: 'start' })}
          ${bar(40, 100, '')}${label(X0, X0 + 100 * PER, 40, '100 %', 'is-blue')}
          ${textSvg(X0, 176, `après : ${T.after}, ${fr(y)} ${T.name}`, { size: 16, anchor: 'start', cls: v.t ? (v.t > 0 ? 'is-ok' : 'is-no') : '' })}
          ${Array.from({ length: Math.ceil(c.kept / 10) }, (_, i) => `<rect x="${X0 + i * 10 * PER}" y="186" width="${Math.min(10, c.kept - i * 10) * PER}" height="58" fill="${i % 2 ? SOFT : '#e7eeff'}" stroke="${BLUE}" stroke-width="2"/>`).join('')}
          ${Array.from({ length: Math.ceil(c.added / 10) }, (_, i) => `<rect x="${X0 + (100 + i * 10) * PER}" y="186" width="${Math.min(10, c.added - i * 10) * PER}" height="58" fill="#c9f0d8" stroke="${GREEN}" stroke-width="2"/>`).join('')}
          ${c.gone ? `<rect x="${end}" y="186" width="${c.gone * PER}" height="58" fill="#fff" stroke="${RED}" stroke-width="2" stroke-dasharray="7 5"/>${label(end, X0 + 100 * PER, 186, `${pct(v.t)}`, 'is-no')}` : ''}
          ${label(X0, Math.min(end, X0 + 100 * PER), 186, `${fr(c.kept)} %`, 'is-blue')}${c.added ? label(X0 + 100 * PER, end, 186, pct(v.t), 'is-ok') : ''}
          <path d="M ${X0 + 100 * PER} 36 V 100 M ${X0 + 100 * PER} 184 V 250" stroke="#16203d" stroke-width="2" stroke-dasharray="4 5"/>
          ${ghost}
          <line x1="${X0}" y1="300" x2="${X0 + 200 * PER}" y2="300" stroke="${PALE}" stroke-width="8" stroke-linecap="round"/>
          ${[10, 50, 100, 150, 200].map((p) => textSvg(X0 + p * PER, 326, `${p} %`, { size: 13, cls: 'is-soft' })).join('')}
          <line x1="${end}" y1="248" x2="${end}" y2="300" stroke="${tone}" stroke-width="3"/>${gripSvg('t', end, 300)}
          ${G.svg}
          <line x1="${G.px(0)}" y1="${G.py(0)}" x2="${G.px(100)}" y2="${G.py(100)}" stroke="#b9c3d6" stroke-width="2.5" stroke-dasharray="7 6"/>
          <line x1="${G.px(0)}" y1="${G.py(0)}" x2="${G.px(lineEnd[0])}" y2="${G.py(lineEnd[1])}" stroke="${tone}" stroke-width="4" stroke-linecap="round"/>
          ${inFrame ? `<line x1="${G.px(v.x)}" y1="${G.py(0)}" x2="${G.px(v.x)}" y2="${G.py(y)}" stroke="${tone}" stroke-width="2" stroke-dasharray="4 4"/>${gripSvg('x', G.px(v.x), G.py(y), 'x')}${textSvg(G.px(v.x) + (v.x > 60 ? -22 : 22), G.py(y) + (v.x > 60 || y < 14 ? -22 : 30), `(${fr(v.x)} ; ${fr(y)})`, { size: 15, anchor: v.x > 60 ? 'end' : 'start', cls: v.t > 0 ? 'is-ok' : v.t < 0 ? 'is-no' : '' })}` : `${gripSvg('x', G.px(v.x), G.py(0), 'x')}${textSvg(G.px(v.x), 20, `↑ ${fr(y)}`, { size: 15, cls: 'is-soft' })}`}`,
        lines: [
          v.t === 0
            ? '$0\\,\\%$ : on multiplie par 1, rien ne change.'
            : `${pct(v.t)} : on ${v.t > 0 ? `garde le tout et on ajoute ${fr(v.t)} % de lui-même` : `retire ${fr(-v.t)} % : il reste ${fr(100 + v.t)} %`}, on multiplie par $${decTex(coefOf(v.t), 2)}$.`,
          ghostOn(v)
            ? T.trap.says
            : `L’évolution est la fonction linéaire $${v.t ? lineRead(v.t).f : 'x \\mapsto x'}$ : sa droite passe par l’origine.`,
        ],
      };
    },
  };
}

function chainBench() {
  const [X0, TOP] = [22, 70];
  const scale = (v) => Math.min(3, 660 / Math.max(100, 100 + v.a, chainOf(v.a, v.b) / 100));
  const card = (t, i, on) =>
    `<g data-press="card:${t}" transform="translate(${X0 + i * 86} 8)"><rect width="78" height="46" rx="10" fill="${on ? BLUE : '#fff'}" stroke="${t < 0 ? RED : GREEN}" stroke-width="3"/>${textSvg(39, 30, pct(t), { size: 18, cls: on ? 'is-white' : t < 0 ? 'is-no' : 'is-ok' })}</g>`;
  return {
    tag: 'Pose deux cartes de zoom, l’une après l’autre',
    first: { a: 50, b: -20, slot: 0 },
    vars: [
      { id: 'a', before: 'd’abord', after: '%', min: -90, max: 100, size: 3, hook: 'data-av-lab-a' },
      { id: 'b', before: 'puis', after: '%', min: -90, max: 100, size: 3, hook: 'data-av-lab-b' },
    ],
    cases: [
      { label: 'le piège : $+20\\,\\%$ puis $-20\\,\\%$', set: { a: 20, b: -20 } },
      { label: '⇄ l’autre ordre', set: (v) => ({ a: v.b, b: v.a }) },
    ],
    quests: [
      {
        ask: 'Avec deux cartes, ramène l’affiche à sa taille de départ.',
        ok: (v) => chainOf(v.a, v.b) === 10000 && v.a !== 0,
      },
      { ask: 'Avec deux cartes, fais exactement $+21\\,\\%$.', ok: (v) => chainOf(v.a, v.b) === 12100 },
    ],
    view: VIEW,
    press: { card: (v, t) => (v.slot ? { b: Number(t), slot: 0 } : { a: Number(t), slot: 1 }) },
    draw: (v) => {
      const k = scale(v);
      const r = chainRead(v.a, v.b);
      const [p1, p2] = [100 + v.a, r.c / 100];
      const bar = (row, p, label, cls) => {
        const y = TOP + row * 96;
        return `${textSvg(X0, y + 16, label, { size: 16, anchor: 'start', cls })}<rect x="${X0}" y="${y + 24}" width="${p * k}" height="40" rx="5" fill="${row ? '#e7eeff' : SOFT}" stroke="${BLUE}" stroke-width="2"/>`;
      };
      const change = (row, from, to, t) => {
        const y = TOP + row * 96 + 24;
        const [x0, x1] = [X0 + Math.min(from, to) * k, X0 + Math.max(from, to) * k];
        const up = to > from;
        return `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="40" rx="4" fill="${up ? '#c9f0d8' : '#fff'}" stroke="${up ? GREEN : RED}" stroke-width="2.5" ${up ? '' : 'stroke-dasharray="7 5"'}/>
          <path d="M ${x0} ${y + 44} v 6 H ${x1} v -6" fill="none" stroke="${up ? GREEN : RED}" stroke-width="2"/>
          ${textSvg(Math.min(Math.max((x0 + x1) / 2, X0 + 150), 600), y + 64, `${fr(Math.abs(t))} % de ${fr(from)} = ${fr(Math.abs(to - from))}`, { size: 15, cls: up ? 'is-ok' : 'is-no' })}`;
      };
      const back = r.c === 10000;
      return {
        formula: `$\\times ${decTex(coefOf(v.a), 2)} \\text{ puis } \\times ${decTex(coefOf(v.b), 2)} = \\times ${decTex(r.c, 4)}$`,
        tone: back ? 'ok' : '',
        svg: `${DECK.map((t, i) => card(t, i, (v.slot ? v.a : v.b) === t)).join('')}
          ${textSvg(700, 38, v.slot ? '→ 2e carte' : '→ 1re carte', { size: 15, anchor: 'end', cls: 'is-blue' })}
          ${bar(0, 100, 'départ : 100 %', 'is-blue')}
          ${bar(1, p1, `après ${pct(v.a)} : ${fr(p1)} %`, '')}${v.a ? change(1, 100, p1, v.a) : ''}
          ${bar(2, p2, `après ${pct(v.b)} : ${dec(r.c, 2)} %`, '')}${v.b ? change(2, p1, p2, v.b) : ''}
          <line x1="${X0 + 100 * k}" y1="${TOP + 22}" x2="${X0 + 100 * k}" y2="${TOP + 280}" stroke="#16203d" stroke-width="2" stroke-dasharray="4 5"/>
          ${textSvg(X0 + 100 * k + 8, TOP + 16, '← la taille de départ', { size: 14, anchor: 'start', cls: 'is-soft' })}`,
        lines: [
          `Les coefficients se multiplient : $${r.tex}$, ${r.end}.`,
          v.b
            ? `La 2e évolution porte sur ${fr(p1)} %, pas sur 100 % : elle ${v.b < 0 ? 'retire' : 'ajoute'} ${fr((Math.abs(v.b) * p1) / 100)} %, pas ${fr(Math.abs(v.b))} %.`
            : 'Une carte de $0\\,\\%$ ne change rien.',
        ],
      };
    },
  };
}

function readBench() {
  const [R0, U, RY] = [40, 320, 74]; // the ruler: 0 at 40, 1 at 360, 2 at 680
  const cells = (c) => {
    const filled = c / 100; // hundredths of the start
    let out = '';
    for (let g = 0; g < 2; g += 1)
      for (let i = 0; i < 100; i += 1) {
        const n = g * 100 + i;
        const [x, y] = [R0 + g * 170 + (i % 10) * 15, 132 + Math.floor(i / 10) * 15];
        const part = clamp(filled - n, 0, 1);
        if (g === 1 && n >= Math.ceil(filled)) continue;
        out += `<rect x="${x}" y="${y}" width="13" height="13" rx="2" fill="#fff" stroke="${g ? GREEN : n < filled ? BLUE : RED}" stroke-width="${n < filled ? 1 : 1.5}" ${n < filled || g ? '' : 'stroke-dasharray="3 2"'}/>`;
        if (part > 0)
          out += `<rect x="${x}" y="${y}" width="${13 * part}" height="13" rx="2" fill="${g ? GREEN : BLUE}"/>`;
      }
    return out;
  };
  return {
    tag: 'Déplace le coefficient : compare-le à 1',
    first: { c: 13500, k: 1.35, k0: 1.35, trap: false },
    vars: [{ id: 'k', before: 'coefficient $\\times$', min: 0.05, max: 2, digits: 4, size: 6, hook: 'data-av-lab-c' }],
    cases: [
      { label: 'de 200 à 230 cm', set: { c: 11500, trap: false } },
      { label: 'le piège : $0{,}96$', set: { c: 9600, trap: true } },
    ],
    quests: [
      { ask: 'Règle le coefficient d’une baisse de $4\\,\\%$.', ok: (v) => v.c === 9600 },
      { ask: 'Règle le coefficient qui double.', ok: (v) => v.c === 20000 },
    ],
    // the field shows k, the bench keeps it in ten-thousandths: no float decides
    settle: (v) => {
      const c = v.k === undefined || v.k === v.k0 ? v.c : Math.round(v.k * 10000);
      return { c, k: c / 10000, k0: c / 10000, trap: v.trap && c === 9600 };
    },
    view: VIEW,
    drag: { k: ([x]) => ({ c: clamp(Math.round((x - R0) / U / 0.01) * 100, 500, 20000), k: undefined, trap: false }) },
    draw: (v) => {
      const r = coefRead(v.c);
      const x = R0 + (v.c / 10000) * U;
      const one = R0 + U;
      const tone = r.rate < 0 ? RED : r.rate > 0 ? GREEN : BLUE;
      const kept = Math.min(v.c, 10000);
      return {
        formula: `$${r.tex}$`,
        tone: r.rate ? (r.rate > 0 ? 'ok' : 'no') : '',
        svg: `<line x1="${R0}" y1="${RY}" x2="${R0 + 2 * U}" y2="${RY}" stroke="#16203d" stroke-width="3"/>
          ${Array.from({ length: 21 }, (_, i) => `<line x1="${R0 + i * 0.1 * U}" y1="${RY - (i % 5 ? 6 : 12)}" x2="${R0 + i * 0.1 * U}" y2="${RY + (i % 5 ? 6 : 12)}" stroke="#16203d" stroke-width="2"/>`).join('')}
          ${[0, 0.5, 1, 1.5, 2].map((n) => textSvg(R0 + n * U, RY + 34, fr(n), { size: 15, cls: n === 1 ? '' : 'is-soft' })).join('')}
          <rect x="${Math.min(x, one)}" y="${RY - 9}" width="${Math.abs(x - one)}" height="18" fill="${tone}" opacity=".35"/>
          ${r.rate ? textSvg((x + one) / 2, RY - 20, `${r.rate < 0 ? '−' : '+'} ${dec(Math.abs(r.rate), 4)}`, { size: 16, cls: r.rate < 0 ? 'is-no' : 'is-ok' }) : ''}
          ${gripSvg('k', x, RY)}
          ${cells(v.c)}
          ${textSvg(R0, 312, 'les 100 cases du départ', { size: 14, anchor: 'start', cls: 'is-soft' })}${v.c > 10000 ? textSvg(R0 + 170, 312, 'ajoutées', { size: 14, anchor: 'start', cls: 'is-ok' }) : ''}
          ${textSvg(560, 170, `${dec(kept, 2)} %`, { size: 26, cls: 'is-blue' })}${textSvg(560, 194, v.c > 10000 ? 'gardés' : 'restent', { size: 15, cls: 'is-soft' })}
          ${r.rate ? `${textSvg(560, 244, `${dec(Math.abs(r.rate), 2)} %`, { size: 26, cls: r.rate < 0 ? 'is-no' : 'is-ok' })}${textSvg(560, 268, r.rate < 0 ? 'partent' : 'ajoutés', { size: 15, cls: 'is-soft' })}` : ''}
          ${v.trap ? `<rect x="440" y="290" width="270" height="40" rx="10" fill="#fff0e0" stroke="${ORANGE}" stroke-width="2"/>${textSvg(575, 316, `${dec(v.c, 2)} %, c’est ce qui reste`, { size: 15, cls: 'is-no' })}` : ''}`,
        lines: [
          r.rate
            ? `$${decTex(v.c, 4)}$ est ${r.rate < 0 ? 'sous' : 'au-dessus de'} 1 : ${r.end}.`
            : '$\\times 1$ : la grandeur ne change pas.',
          v.trap
            ? 'Lire $-96\\,\\%$ ici, ce serait prendre ce qui reste pour la baisse.'
            : `Sur 100 cases, ${r.rate < 0 ? `il en reste ${dec(v.c, 2)}` : `on en a ${dec(v.c, 2)}`} : l’écart avec 1 donne le pourcentage.`,
        ],
      };
    },
  };
}

/** French typography outside the formulas: a no-break space before « : ; ! ? » and inside « » (PURE). */
const nb = (s) =>
  typeof s === 'string'
    ? s
        .split(/(\$[^$]*\$)/)
        .map((p, i) => (i % 2 ? p : p.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')))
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

const BENCHES = { line: lineBench, chain: chainBench, read: readBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = (lab = {}) => french({ prefix: 'av', kind: lab.kind, ...BENCHES[lab.kind](lab) });
/** kit2d's `labOf`: mounts the bench of a window (`lab` is the window's data, `{ kind, … }`). */
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
