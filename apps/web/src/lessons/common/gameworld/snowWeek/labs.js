/**
 * « Une semaine à la neige » — the LIVE LAB of the fiche's windows (kit2d/fiche.js › `labOf(box, lab, key)`): the week's
 * situations with his own number. He TYPES a whole number; the lab writes what the window names: 'rent' — a receipt of
 * that many euros sent back through the till f(x) = 7x + 4 (a whole number of days, or none); 'zero' — the snowball's
 * two factors at x metres, x and 6 − x, and their product; 'check' — a time read on the snow's curve, given back to
 * d(x) = 0,5x + 3. Never a wrong answer here: a lab only shows.
 */
import { typed } from '../kit2d/num';
import { tex } from '../slabYard/engine/tex';
import { ballAt, fr, priceOf, snowAt } from './field';

const RENT = { a: 7, b: 4 };
const BALL = { k: 0.5, r: 6 };
const SNOW = { a: 0.5, b: 3 };
const t = (n) => fr(n).replace(',', '{,}');

/** What the lab writes for the number typed (PURE). */
export function labLines(n, kind) {
  if (kind === 'zero') {
    const a = n;
    const b = BALL.r - n;
    const h = ballAt(BALL, n);
    return [
      `À ${fr(n)} m : $x = ${t(a)}$ et $6 - x = ${t(b)}$.`,
      `$h(${t(n)}) = 0{,}5 \\times ${t(a)} \\times ${b < 0 ? `(${t(b)})` : t(b)} = ${t(h)}$`,
      a === 0 || b === 0 ? 'Un facteur est nul : le produit aussi. 0 a cet antécédent.' : 'Aucun facteur n’est nul.',
    ];
  }
  if (kind === 'check') {
    const d = snowAt(SNOW, n);
    return [
      `On lit ${fr(n)} h. On calcule : $d(${t(n)}) = 0{,}5 \\times ${t(n)} + 3 = ${t(d)}$`,
      `La lecture « ${fr(d)} cm au bout de ${fr(n)} h » est exacte.`,
    ];
  }
  const x = (n - RENT.b) / RENT.a;
  const whole = Number.isInteger(x) && x >= 0;
  return [
    `$7x + 4 = ${n}$, donc $7x = ${n - RENT.b}$, donc $x = ${whole ? x : `\\frac{${n - RENT.b}}{7}`}$.`,
    whole
      ? `Vérification : $f(${x}) = ${priceOf(RENT, x)}$. Le ticket compte ${x} jour${x > 1 ? 's' : ''}.`
      : 'Pas un nombre entier de jours : ce ticket ne vient pas de la caisse.',
  ];
}

export function labOf(box, lab) {
  const kind = lab?.kind ?? 'rent';
  const max = kind === 'rent' ? 99 : kind === 'zero' ? 9 : 12;
  const first = kind === 'rent' ? 46 : kind === 'zero' ? 2 : 8;
  const name = kind === 'rent' ? 'ticket (€)' : kind === 'zero' ? 'distance (m)' : 'temps lu (h)';
  box.innerHTML = `<div class="k2-fiche__labtag">🧪 À toi d’essayer</div>
    <div class="sw-lab" data-sw-lab="${kind}">
      <label>${name} <input data-sw-lab-x inputmode="numeric" maxlength="2" value="${first}"/></label>
      <small>⌨ tape un nombre entier de 0 à ${max}</small>
      <div class="sw-lab__out" data-sw-lab-out></div>
    </div>`;
  const out = box.querySelector('[data-sw-lab-out]');
  const input = box.querySelector('[data-sw-lab-x]');
  const paint = (n) => {
    out.innerHTML = labLines(n, kind)
      .map((l) => `<p>${tex(l)}</p>`)
      .join('');
  };
  input.addEventListener('input', () => {
    input.value = input.value.replace(/[^0-9]/g, '');
    const v = typed(input.value);
    if (v === null || !Number.isInteger(v) || v < 0 || v > max) return;
    paint(v);
  });
  paint(first);
}
