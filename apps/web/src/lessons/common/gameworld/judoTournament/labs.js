/**
 * « Le tournoi de judo » — the LIVE LAB of the fiche's windows (kit2d/fiche.js › `labOf(box, lab, key)`): the
 * tatami with his own number. He TYPES a whole number of metres from 1 to 12; the lab writes what the window names:
 * 'somme-difference' — (x + n)(x − n) developed, the two strips that cancel; 'factoriser' — x² − n² written as a
 * difference of two squares, then as a product; 'carres' — (x + n)² and (x − n)². Never a wrong answer here: a lab
 * only shows.
 */
import { typed } from '../kit2d/num';
import { tex } from '../slabYard/engine/tex';
import { diffOf, polyTex, squareOf } from './field';

/** What the lab writes for the number typed (PURE). */
export function labLines(n, kind) {
  if (kind === 'factoriser') return [`$x^2 - ${n * n} = x^2 - ${n}^2$`, `$= (x + ${n})(x - ${n})$`];
  if (kind === 'carres')
    return [`$(x + ${n})^2 = ${polyTex(squareOf(n))}$`, `$(x - ${n})^2 = ${polyTex(squareOf(-n))}$`];
  return [`$(x + ${n})(x - ${n}) = x^2 - ${n}x + ${n}x - ${n * n}$`, `$= ${polyTex(diffOf(n))}$`];
}

export function labOf(box, lab) {
  const kind = lab?.kind ?? 'somme-difference';
  const name = kind === 'factoriser' ? 'le côté n du poste' : 'le nombre n de mètres';
  const first = 5;
  box.innerHTML = `<div class="k2-fiche__labtag">🧪 À toi d’essayer</div>
    <div class="jd-lab" data-jd-lab="${kind}">
      <label>${name} <input data-jd-lab-x inputmode="numeric" maxlength="2" value="${first}"/></label>
      <small>⌨ tape un nombre entier de 1 à 12</small>
      <div class="jd-lab__out" data-jd-lab-out></div>
    </div>`;
  const out = box.querySelector('[data-jd-lab-out]');
  const input = box.querySelector('[data-jd-lab-x]');
  const paint = (n) => {
    out.innerHTML = labLines(n, kind)
      .map((l) => `<p>${tex(l)}</p>`)
      .join('');
  };
  input.addEventListener('input', () => {
    input.value = input.value.replace(/[^0-9]/g, '');
    const v = typed(input.value);
    if (v === null || !Number.isInteger(v) || v < 1 || v > 12) return;
    paint(v);
  });
  paint(first);
}
