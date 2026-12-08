/**
 * « La tour panoramique » — the LIVE LAB of the fiche's windows (kit2d/fiche.js › `labOf(box, lab, key)`): a small lift
 * of his own. He TYPES what the cabin gains each second (a) and the level it leaves from (b); the square grid draws
 * its line carried to the shaft, its start on the axis of ordinates and its first step. `lab.kind`: 'lift' (a ≥ 0,
 * b ≥ 0 — the window « La fonction affine », which has no line yet: the points only), 'line' (the line), 'signs' and
 * 'calc' (negative numbers too). Orthonormal by construction (`frameOf`: one unit).
 */
import { typed } from '../kit2d/num';
import { tex } from '../slabYard/engine/tex';
import { affineTex } from './places/common';
import { clipSvg, dotSvg, frameOf, gridSvg, lastSecond, lineSvg, stepSvg } from './tower';

export const LAB_FRAME = frameOf({ U: 20, ox: 62, oy: 236, xMax: 12, yMin: -4, yMax: 10 });
export const LAB_BOX = { w: 330, h: 330 };
/** What the lab draws for (a, b): the points second by second inside the frame. PURE. */
export const labPoints = (a, b, F = LAB_FRAME) =>
  Array.from({ length: lastSecond(F, a, b) + 1 }, (_, x) => [x, a * x + b]).filter(
    ([, y]) => y >= F.yMin && y <= F.yMax,
  );

export function labOf(box, lab) {
  const F = LAB_FRAME;
  const kind = lab?.kind ?? 'line';
  const st = { a: lab?.a ?? 2, b: lab?.b ?? 1 };
  box.innerHTML = `<div class="k2-fiche__labtag">🧪 À toi d’essayer</div>
    <div class="pt-lab" data-pt-lab="${kind}">
      <div class="pt-lab__set">
        <label>chaque seconde <input data-pt-lab-a inputmode="decimal" maxlength="3" value="${st.a}"/></label>
        <label>départ <input data-pt-lab-b inputmode="decimal" maxlength="3" value="${st.b}"/></label>
        <p data-pt-lab-fx></p><small>⌨ tape deux nombres entiers${kind === 'lift' ? '' : ' (un « − » est permis)'}</small>
      </div>
      <svg viewBox="0 0 ${LAB_BOX.w} ${LAB_BOX.h}" data-pt-lab-svg></svg>
    </div>`;
  const svg = box.querySelector('[data-pt-lab-svg]');
  const fx = box.querySelector('[data-pt-lab-fx]');
  const paint = () => {
    const { a, b } = st;
    const pts = labPoints(a, b);
    fx.innerHTML = tex(`$h(x) = ${affineTex(a, b)}$`);
    svg.innerHTML = `${gridSvg(F, { id: '-lab', xLabel: 's', yLabel: 'niveau' })}<defs>${clipSvg(F, '-lab')}</defs><g clip-path="url(#pt-clip-lab)" data-pt-layer="line">${kind === 'lift' ? '' : lineSvg(F, a, b, 'rod')}</g>
      ${pts.map(([x, y]) => dotSvg(F, x, y, x === 0 ? '' : 'ghost', x === 0 ? 7 : 5)).join('')}
      ${pts.length > 1 ? stepSvg(F, 0, b, a, { cls: 'orig' }) : ''}`;
  };
  const read = (input, key, lo, hi) => {
    input.addEventListener('input', () => {
      input.value = input.value
        .replace(/−/g, '-')
        .replace(/[^\d-]/g, '')
        .replace(/(?!^)-/g, '');
      const v = typed(input.value);
      if (v === null || !Number.isInteger(v) || v < lo || v > hi) return;
      st[key] = v;
      paint();
    });
  };
  read(box.querySelector('[data-pt-lab-a]'), 'a', kind === 'lift' ? 0 : -3, 3);
  read(box.querySelector('[data-pt-lab-b]'), 'b', kind === 'lift' ? 0 : -4, 10);
  paint();
}
