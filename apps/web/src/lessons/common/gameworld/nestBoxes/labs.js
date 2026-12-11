/**
 * « L’atelier des nichoirs » — the LIVE LAB of the fiche's windows (kit2d/fiche.js › `labOf(box, lab, key)`): HIS two
 * numbers through the window's method. The window's `lab` carries its kind (`{ kind, first: [a, b] }`, the story's):
 * 'common' — the common divisors and the greatest; 'lots' — the most identical lots and what one holds; 'factors' — the
 * two decompositions and the common factors at their smaller exponent; 'euclide' — Euclid's divisions down to the
 * remainder 0. Never a wrong answer here: a lab only shows.
 */
import { typed } from '../kit2d/num';
import { tex } from '../slabYard/engine/tex';
import { commonDivisors, commonPowers, euclid, gcd, lineTex, powTex, powersOf, texN, txtN } from './field';

/** What each lab may be given: whole numbers from 1 to 9 999. */
export const LAB_RANGE = [1, 9999];

const P = (a, b) => `\\text{PGCD}(${texN(a)} ; ${texN(b)})`;

/** What the lab writes for the two numbers typed (PURE). */
export function labLines(lab, a, b) {
  const g = gcd(a, b);
  if (lab.kind === 'lots')
    return [
      `Au plus ${txtN(g)} lot${g > 1 ? 's' : ''} identique${g > 1 ? 's' : ''}.`,
      `$${texN(a)} = ${texN(g)} \\times ${texN(a / g)}$ et $${texN(b)} = ${texN(g)} \\times ${texN(b / g)}$`,
    ];
  if (lab.kind === 'factors') {
    const [xa, xb] = [powersOf(a), powersOf(b)];
    return [
      `$${texN(a)} = ${powTex(xa)}$ et $${texN(b)} = ${powTex(xb)}$`,
      `$${P(a, b)} = ${powTex(commonPowers(xa, xb))}$`,
      `$${P(a, b)} = ${texN(g)}$`,
    ];
  }
  if (lab.kind === 'euclide') {
    const rows = euclid(Math.max(a, b), Math.min(a, b));
    const shown = rows.length > 5 ? [...rows.slice(0, 2), null, ...rows.slice(-2)] : rows;
    // one number divides the other: no remainder but 0, so there is no « dernier reste non nul » to read
    const last =
      rows.length === 1
        ? `Reste 0 dès la première division : le PGCD est le diviseur, ${txtN(g)}.`
        : `Dernier reste non nul : ${txtN(g)}.`;
    return [...shown.map((row) => (row ? `$${lineTex(row)}$` : '…')), last];
  }
  const cd = commonDivisors(a, b);
  const list = cd.length > 12 ? `${cd.slice(0, 10).join(' ; ')} ; … ; ${cd.at(-1)}` : cd.join(' ; ');
  return [`Diviseurs communs : ${list}.`, `$${P(a, b)} = ${texN(g)}$`];
}

export function labOf(box, lab) {
  const [min, max] = LAB_RANGE;
  const [fa, fb] = lab?.first ?? [36, 60];
  box.innerHTML = `<div class="k2-fiche__labtag">🧪 À toi d’essayer</div>
    <div class="nx-lab" data-nx-lab="${lab?.kind ?? 'common'}">
      <label>les nombres <input data-nx-lab-a inputmode="numeric" maxlength="4" value="${fa}"/> et <input data-nx-lab-b inputmode="numeric" maxlength="4" value="${fb}"/></label>
      <small>⌨ tape deux nombres entiers de ${min} à ${txtN(max)}</small>
      <div class="nx-lab__out" data-nx-lab-out></div>
    </div>`;
  const out = box.querySelector('[data-nx-lab-out]');
  const ia = box.querySelector('[data-nx-lab-a]');
  const ib = box.querySelector('[data-nx-lab-b]');
  const paint = (a, b) => {
    out.innerHTML = labLines(lab ?? { kind: 'common' }, a, b)
      .map((l) => `<p>${tex(l)}</p>`)
      .join('');
  };
  const ok = (v) => v !== null && Number.isInteger(v) && v >= min && v <= max;
  const update = () => {
    for (const i of [ia, ib]) i.value = i.value.replace(/[^0-9]/g, '');
    const [a, b] = [typed(ia.value), typed(ib.value)];
    if (ok(a) && ok(b)) paint(a, b);
    else out.innerHTML = `<p>Il faut deux nombres entiers de ${min} à ${txtN(max)}.</p>`; // never the last pair's result
  };
  ia.addEventListener('input', update);
  ib.addEventListener('input', update);
  paint(fa, fb);
}
