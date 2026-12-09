/**
 * « Le festival de la BD » — the LIVE LAB of the fiche's windows (kit2d/fiche.js › `labOf(box, lab, key)`): the
 * stand's pieces with his own number. He TYPES a whole number from −9 to 9 (a minus allowed, not 0); the lab writes
 * what the window names: 'oppose' — the delivery A = nx + 4 and its opposite; 'parenthese' — the stock 7x + 4 minus
 * the order (2x + n), each sign changed, then reduced; 'facteur' — n(2x − 5) developed term by term. Never a wrong
 * answer here: a lab only shows.
 */
import { typed } from '../kit2d/num';
import { tex } from '../slabYard/engine/tex';
import { exprTex } from './field';

/** What the lab writes for the number typed (PURE). */
export function labLines(n, kind) {
  if (kind === 'parenthese') {
    const inner = exprTex({ a: 2, b: n });
    const opened = `7x + 4 - 2x ${n > 0 ? '-' : '+'} ${Math.abs(n)}`;
    return [`$7x + 4 - (${inner}) = ${opened}$`, `$= ${exprTex({ a: 5, b: 4 - n })}$`];
  }
  if (kind === 'facteur') {
    return [
      `$${n} \\times 2x = ${exprTex({ a: 2 * n, b: 0 })}$ et $${n} \\times (-5) = ${-5 * n}$`,
      `$${n}(2x - 5) = ${exprTex({ a: 2 * n, b: -5 * n })}$`,
    ];
  }
  return [`$A = ${exprTex({ a: n, b: 4 })}$`, `$-A = ${exprTex({ a: -n, b: -4 })}$`];
}

export function labOf(box, lab) {
  const kind = lab?.kind ?? 'oppose';
  const name = kind === 'facteur' ? 'le facteur' : kind === 'parenthese' ? 'le nombre de la commande' : 'les cartons';
  const first = kind === 'facteur' ? -3 : 3;
  box.innerHTML = `<div class="k2-fiche__labtag">🧪 À toi d’essayer</div>
    <div class="bd-lab" data-bd-lab="${kind}">
      <label>${name} <input data-bd-lab-x inputmode="numeric" maxlength="2" value="${first}"/></label>
      <small>⌨ tape un nombre entier de −9 à 9, sauf 0</small>
      <div class="bd-lab__out" data-bd-lab-out></div>
    </div>`;
  const out = box.querySelector('[data-bd-lab-out]');
  const input = box.querySelector('[data-bd-lab-x]');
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
