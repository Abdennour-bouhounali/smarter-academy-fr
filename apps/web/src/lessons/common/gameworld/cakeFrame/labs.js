/**
 * « Le cadre extensible » — the LIVE LAB of the fiche's windows (kit2d/fiche.js › `labOf(box, lab, key)`): the frame
 * with his own number. He TYPES a whole number from −9 to 9 (a minus allowed, not 0); the lab writes what the window
 * names: 'preuve' — (x + n)(x + 2) cut once, then each strip developed; 'quatre-produits' — its four pieces and their
 * sum; 'signes' — (x + n)(x − 3) developed and reduced; 'controle' — (x + 3)(x − 2) and x² + x − 6 at x = n. Never a
 * wrong answer here: a lab only shows.
 */
import { typed } from '../kit2d/num';
import { tex } from '../slabYard/engine/tex';
import { polyAt, polyTex, productOf, sumTex } from './field';

const times = (n) => (n < 0 ? `(${n})` : String(n));

/** What the lab writes for the number typed (PURE). */
export function labLines(n, kind) {
  if (kind === 'preuve')
    return [
      `$(${sumTex(n)})(x + 2) = x(x + 2) + ${times(n)}(x + 2)$`,
      `$= x^2 + 2x ${n < 0 ? '-' : '+'} ${Math.abs(n)}x ${2 * n < 0 ? '-' : '+'} ${Math.abs(2 * n)}$`,
    ];
  if (kind === 'signes') {
    const e = productOf(n, -3);
    return [
      `$(${sumTex(n)})(x - 3) = x^2 - 3x ${n < 0 ? '-' : '+'} ${Math.abs(n)}x ${-3 * n < 0 ? '-' : '+'} ${Math.abs(3 * n)}$`,
      `$= ${polyTex(e)}$`,
    ];
  }
  if (kind === 'controle') {
    const left = (n + 3) * (n - 2);
    const right = polyAt({ a2: 1, a1: 1, a0: -6 }, n);
    return [
      `$x = ${n}$ : $(${n} + 3)(${n} - 2) = ${left}$`,
      `$${times(n)}^2 + ${times(n)} - 6 = ${right}$ : les deux concordent`,
    ];
  }
  return [
    `$x \\times x = x^2$, $x \\times 2 = 2x$, $${times(n)} \\times x = ${n}x$, $${times(n)} \\times 2 = ${2 * n}$`,
    `$(${sumTex(n)})(x + 2) = ${polyTex(productOf(n, 2))}$`,
  ];
}

export function labOf(box, lab) {
  const kind = lab?.kind ?? 'quatre-produits';
  const name = kind === 'controle' ? 'la valeur de x' : 'le nombre n du côté x + n';
  const first = 3;
  box.innerHTML = `<div class="k2-fiche__labtag">🧪 À toi d’essayer</div>
    <div class="ck-lab" data-ck-lab="${kind}">
      <label>${name} <input data-ck-lab-x inputmode="numeric" maxlength="2" value="${first}"/></label>
      <small>⌨ tape un nombre entier de −9 à 9, sauf 0</small>
      <div class="ck-lab__out" data-ck-lab-out></div>
    </div>`;
  const out = box.querySelector('[data-ck-lab-out]');
  const input = box.querySelector('[data-ck-lab-x]');
  const paint = (n) => {
    out.innerHTML = labLines(n, kind)
      .map((l) => `<p>${tex(l)}</p>`)
      .join('');
  };
  input.addEventListener('input', () => {
    input.value = input.value.replace(/−/g, '-').replace(/[^0-9-]/g, '');
    const v = typed(input.value);
    if (v === null || !Number.isInteger(v) || v < -9 || v > 9 || v === 0) return;
    paint(v);
  });
  paint(first);
}
