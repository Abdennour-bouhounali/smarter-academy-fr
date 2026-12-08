/**
 * « Les affiches du vernissage » — the LIVE LABS of the fiche (kit2d's `spec.labOf(box, lab, key)`): beside each
 * window, the window's own object on any number he TYPES (never reached press by press).
 *   line  — an evolution he types (−90 % to +100 %): its multiplier, and the line x ↦ kx on ONE orthonormal lattice
 *           (0–10 both ways, the same 20 px per unit — GAME_WORLD.md §0 A19) beside the diagonal « rien ne change »;
 *   chain — two evolutions in a row: three bars on one ruler of percent, the two multipliers and their product;
 *   read  — a multiplier he types (0,05 to 2): the evolution read in it against 1.
 * Pure helpers (`lineRead`, `chainRead`, `coefRead`) are tested; the DOM part only paints them.
 */
import { graph } from '../kit2d/graph';
import { tex } from '../slabYard/engine/tex';
import { chainOf, coefOf, dec, decTex, signedTex } from './maths';
import { BLUE, GREEN, INK, RED, THIN } from './places/common';

/** A typed number that may carry a sign (« −30 », « 0,96 ») → a number, or null. PURE. */
export function signedTyped(text) {
  const s = String(text).trim().replace(/\s/g, '').replace('−', '-').replace(',', '.');
  if (!/^[+-]?\d+(\.\d+)?$/.test(s)) return null;
  return Number(s);
}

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

/** The line lab's frame: 0–10 both ways, 20 px per unit — orthonormal and square by construction. */
export const labGraph = () =>
  graph({
    gx: 44,
    gy: 236,
    unit: 20,
    xMax: 10,
    yMax: 10,
    step: 1,
    labelEvery: 2,
    xLabel: 'départ',
    yLabel: 'arrivée',
    id: '-avlab',
  });

const node = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};
const fieldOf = (label, value, id) =>
  node(
    `<label class="av-lab__field">${tex(label)}<input data-av-lab="${id}" inputmode="decimal" value="${value}" autocomplete="off" maxlength="6" /></label>`,
  );
const wholeIn = (input, lo, hi) => {
  const v = signedTyped(input.value);
  return v !== null && Number.isInteger(v) && v >= lo && v <= hi ? v : null;
};

function lineLab(box, lab) {
  const f = fieldOf('Évolution (en %)', lab.t ?? 20, 't');
  const svg = node('<svg viewBox="0 0 300 304" class="av-lab__svg av-lab__svg--line"></svg>');
  const out = node('<p class="av-lab__out"></p>');
  box.append(f, svg, out);
  const input = f.querySelector('input');
  const paint = () => {
    const t = wholeIn(input, -90, 100);
    if (t === null) {
      out.innerHTML = 'Tape un pourcentage entier de −90 à 100 (le signe − pour une baisse).';
      return;
    }
    const r = lineRead(t);
    const G = labGraph();
    const k = r.k / 100;
    const color = t < 0 ? RED : t > 0 ? GREEN : BLUE;
    const end = k > 1 ? [10 / k, 10] : [10, 10 * k];
    svg.innerHTML = `${G.svg}
      <line x1="${G.px(0)}" y1="${G.py(0)}" x2="${G.px(10)}" y2="${G.py(10)}" stroke="${THIN}" stroke-width="2.5" stroke-dasharray="7 6"/>
      <line x1="${G.px(0)}" y1="${G.py(0)}" x2="${G.px(end[0])}" y2="${G.py(end[1])}" stroke="${color}" stroke-width="4" stroke-linecap="round" data-av-lab-line="${r.k}"/>
      <circle cx="${G.px(5)}" cy="${G.py(5 * k)}" r="6" fill="${color}"/>
      <line x1="${G.px(5)}" y1="${G.py(0)}" x2="${G.px(5)}" y2="${G.py(5 * k)}" stroke="${color}" stroke-width="2" stroke-dasharray="4 4"/>
      <text x="${G.px(5) + 10}" y="${G.py(5 * k) + (k > 1 ? 18 : -10)}" fill="${INK}" font-size="14" font-weight="800">5 → ${dec(5 * r.k, 2)}</text>
      <text x="${G.px(10)}" y="298" text-anchor="end" fill="${INK}" font-size="13" font-weight="700">en pointillés : rien ne change</text>`;
    out.innerHTML = tex(`$${r.tex}$ — la fonction linéaire $${r.f}$.`);
  };
  input.addEventListener('input', paint);
  paint();
}

const barsSvg = (rows) => {
  const px = 1.4; // px per percent, to 200 %
  let g = `<line x1="14" y1="150" x2="${14 + 200 * px}" y2="150" stroke="${INK}" stroke-width="2"/>`;
  for (let p = 0; p <= 200; p += 50)
    g += `<line x1="${14 + p * px}" y1="150" x2="${14 + p * px}" y2="${p === 100 ? 12 : 158}" stroke="${INK}" stroke-width="${p === 100 ? 2.5 : 2}" ${p === 100 ? 'stroke-dasharray="3 5"' : ''}/><text x="${14 + p * px}" y="174" text-anchor="middle" fill="${INK}" font-size="13" font-weight="700">${p} %</text>`;
  rows.forEach(([p, color, label], i) => {
    const w = Math.min(p, 200) * px;
    g += `<rect x="14" y="${16 + i * 44}" width="${w}" height="30" rx="4" fill="${color}" fill-opacity=".22" stroke="${color}" stroke-width="2.5" data-av-lab-bar="${p}"/>
      <text x="20" y="${37 + i * 44}" fill="${INK}" font-size="14" font-weight="800">${label}</text>`;
  });
  return g;
};

function chainLab(box) {
  const row = node('<div class="av-lab__row"></div>');
  const fa = fieldOf('D’abord (%)', 20, 'a');
  const fb = fieldOf('puis (%)', -20, 'b');
  row.append(fa, fb);
  const svg = node('<svg viewBox="0 0 300 180" class="av-lab__svg av-lab__svg--bars"></svg>');
  const out = node('<p class="av-lab__out"></p>');
  box.append(row, svg, out);
  const ia = fa.querySelector('input');
  const ib = fb.querySelector('input');
  const paint = () => {
    const a = wholeIn(ia, -90, 100);
    const b = wholeIn(ib, -90, 100);
    if (a === null || b === null) {
      out.innerHTML = 'Tape deux pourcentages entiers de −90 à 100 (le signe − pour une baisse).';
      return;
    }
    const r = chainRead(a, b);
    svg.innerHTML = barsSvg([
      [100, BLUE, 'départ : 100 %'],
      [100 + a, a < 0 ? RED : GREEN, `après la 1re : ${100 + a} %`],
      [r.c / 100, b < 0 ? RED : GREEN, `après la 2e : ${dec(r.c, 2)} %`],
    ]);
    out.innerHTML = tex(`$${r.tex}$ : ${r.end}.`);
  };
  ia.addEventListener('input', paint);
  ib.addEventListener('input', paint);
  paint();
}

function readLab(box) {
  const f = fieldOf('Coefficient $\\times$', '0,96', 'c');
  const svg = node('<svg viewBox="0 0 300 180" class="av-lab__svg av-lab__svg--bars"></svg>');
  const out = node('<p class="av-lab__out"></p>');
  box.append(f, svg, out);
  const input = f.querySelector('input');
  const paint = () => {
    const v = signedTyped(input.value);
    const c = v === null ? null : Math.round(v * 10000);
    if (c === null || c < 500 || c > 20000 || Math.abs(v * 10000 - c) > 1e-6) {
      out.innerHTML = 'Tape un coefficient de 0,05 à 2 (quatre décimales au plus).';
      return;
    }
    const r = coefRead(c);
    svg.innerHTML = barsSvg([
      [100, BLUE, 'départ : 100 %'],
      [c / 100, r.rate < 0 ? RED : r.rate > 0 ? GREEN : BLUE, `arrivée : ${dec(c, 2)} %`],
    ]);
    out.innerHTML = tex(`$${r.tex}$ : ${r.end}.`);
  };
  input.addEventListener('input', paint);
  paint();
}

/** kit2d's `labOf`: mounts the lab of a window (`lab` is the window's data, `{ kind, … }`). */
export function labOf(box, lab) {
  box.innerHTML = '<div class="k2-fiche__labtag">🧪 À toi d’essayer : tape un autre nombre</div>';
  if (lab?.kind === 'line') lineLab(box, lab);
  else if (lab?.kind === 'chain') chainLab(box);
  else if (lab?.kind === 'read') readLab(box);
}
