/**
 * « La journée au verger » — the LIVE LAB of the fiche's windows (kit2d/fiche.js › `labOf(box, lab, key)`): the day's
 * stacks with his own number. He TYPES a whole number of crates; the lab writes what the window names: 'range' — a
 * sixth stack of that many crates beside the morning's 5 ; 9 ; 4 ; 11 ; 6, and the new range; 'centre' — the same six
 * stacks, their mean and their median; 'compare' — that number in place of the Reinettes' last stack (10), their
 * range against the Golden's 8. Never a wrong answer here: a lab only shows.
 */
import { typed } from '../kit2d/num';
import { tex } from '../slabYard/engine/tex';
import { fr, meanOf, medianOf, rangeOf, sorted, sumOf } from './field';

const MORNING = [5, 9, 4, 11, 6];
const REINETTES = [6, 9, 8, 7, 10];
const GOLDEN = [12, 4, 8, 11, 5];
const t = (n) => fr(n).replace(',', '{,}');
// a series written in plain text, « 5 ; 9 ; 4 » (a non-breaking space before each semicolon): a list may wrap, a formula never
const list = (s) => s.map((n) => fr(n)).join('\u00a0; ');

/** What the lab writes for the number typed (PURE). */
export function labLines(n, kind) {
  if (kind === 'centre') {
    const s = [...MORNING, n];
    const m = meanOf(s);
    const exact = Math.abs(m * 100 - Math.round(m * 100)) < 1e-9;
    return [
      `Moyenne : $\\frac{${sumOf(s)}}{6} ${exact ? '=' : '\\approx'} ${t(Math.round(m * 100) / 100)}$`,
      `Rangée : ${list(sorted(s))}`,
      `Médiane : $${t(medianOf(s))}$, à égale distance des deux valeurs du milieu.`,
    ];
  }
  if (kind === 'compare') {
    const r = [...REINETTES.slice(0, 4), n];
    const [rr, rg] = [rangeOf(r), rangeOf(GOLDEN)];
    return [
      `Reinettes : ${list(r)}, étendue $${rr}$.`,
      `Golden : ${list(GOLDEN)}, étendue $${rg}$.`,
      rg < rr
        ? 'Les Golden sont maintenant les plus régulières.'
        : rg === rr
          ? 'Les deux équipes sont aussi régulières.'
          : 'Les Reinettes restent les plus régulières.',
    ];
  }
  const s = [...MORNING, n];
  return [`Les piles : ${list(s)}`, `Étendue : $${Math.max(...s)} - ${Math.min(...s)} = ${rangeOf(s)}$`];
}

export function labOf(box, lab) {
  const kind = lab?.kind ?? 'range';
  const max = kind === 'compare' ? 20 : 14;
  const first = kind === 'compare' ? 10 : 2;
  const name = kind === 'compare' ? 'dernière pile des Reinettes' : 'une sixième pile';
  box.innerHTML = `<div class="k2-fiche__labtag">🧪 À toi d’essayer</div>
    <div class="ov-lab" data-ov-lab="${kind}">
      <label>${name} <input data-ov-lab-x inputmode="numeric" maxlength="2" value="${first}"/></label>
      <small>⌨ tape un nombre entier de 0 à ${max}</small>
      <div class="ov-lab__out" data-ov-lab-out></div>
    </div>`;
  const out = box.querySelector('[data-ov-lab-out]');
  const input = box.querySelector('[data-ov-lab-x]');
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
