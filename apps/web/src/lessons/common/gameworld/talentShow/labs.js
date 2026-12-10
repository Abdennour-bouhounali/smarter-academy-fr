/**
 * « La soirée des talents » — the LIVE LAB of the fiche's windows (kit2d/fiche.js › `labOf(box, lab, key)`): the
 * trick with his own number. He TYPES a whole number from −9 to 12; the lab writes what the window names:
 * 'machine' — Inès's first trick step by step; 'preuve' — (x + n)(x + 3) developed and reduced; 'contre-exemple' —
 * Léa's two machines at his number; 'entiers' — the seats n, n + 1, n + 2 and their sum 3(n + 1). Never a wrong
 * answer here: a lab only shows.
 */
import { typed } from '../kit2d/num';
import { tex } from '../slabYard/engine/tex';
import { polyTex, productOf, valueAt } from './field';

const n$ = (v) => (v < 0 ? `(${v})` : String(v));

/** What the lab writes for the number typed (PURE). */
export function labLines(n, kind) {
  if (kind === 'preuve') {
    const p = productOf(n, 3);
    return [
      `$(x ${n < 0 ? '-' : '+'} ${Math.abs(n)})(x + 3) = x^2 + 3x ${n < 0 ? '-' : '+'} ${Math.abs(n)}x ${n * 3 < 0 ? '-' : '+'} ${Math.abs(n * 3)}$`,
      `$= ${polyTex(p)}$`,
    ];
  }
  if (kind === 'contre-exemple') {
    const a = valueAt({ a2: 1, a0: 10 }, n);
    const b = valueAt({ a1: 7 }, n);
    return [
      `$${n$(n)}^2 + 10 = ${a}$ et $7 \\times ${n$(n)} = ${b}$`,
      a === b
        ? 'Les deux machines sont d’accord : ce nombre ne prouve rien.'
        : 'Les deux machines diffèrent : un contre-exemple.',
    ];
  }
  if (kind === 'entiers')
    return [`$${n} + ${n + 1} + ${n + 2} = ${3 * n + 3}$`, `$= 3 \\times ${n + 1}$ : trois fois le siège du milieu.`];
  const s1 = n + 5;
  return [
    `$${n} \\to ${s1} \\to ${2 * s1} \\to ${2 * s1 - 10} \\to ${(2 * s1 - 10) / 2}$`,
    `On retrouve ${n} : $2(x + 5) - 10 = 2x$.`,
  ];
}

export function labOf(box, lab) {
  const kind = lab?.kind ?? 'machine';
  const first = 4;
  box.innerHTML = `<div class="k2-fiche__labtag">🧪 À toi d’essayer</div>
    <div class="ts-lab" data-ts-lab="${kind}">
      <label>ton nombre <input data-ts-lab-x inputmode="numeric" maxlength="3" value="${first}"/></label>
      <small>⌨ tape un nombre entier de −9 à 12</small>
      <div class="ts-lab__out" data-ts-lab-out></div>
    </div>`;
  const out = box.querySelector('[data-ts-lab-out]');
  const input = box.querySelector('[data-ts-lab-x]');
  const paint = (n) => {
    out.innerHTML = labLines(n, kind)
      .map((l) => `<p>${tex(l)}</p>`)
      .join('');
  };
  input.addEventListener('input', () => {
    input.value = input.value.replace(/[^0-9−-]/g, '');
    const v = typed(input.value);
    if (v === null || !Number.isInteger(v) || v < -9 || v > 12) return;
    paint(v);
  });
  paint(first);
}
