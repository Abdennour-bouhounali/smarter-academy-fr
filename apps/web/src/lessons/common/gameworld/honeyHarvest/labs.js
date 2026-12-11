/**
 * « La récolte du rucher » — the LIVE LAB of the fiche's windows (kit2d/fiche.js › `labOf(box, lab, key)`): HIS number
 * through the window's method. The window's `lab` carries its kind (`{ kind, first }`, the story's): 'decompose' — the
 * divisions by 2, 3, 5, 7… in order; 'powers' — the same, written with powers; 'stop' — the primes to try up to the
 * square, and the verdict; 'sheet' — the first row of the spreadsheet whose remainder is 0. Never a wrong answer here:
 * a lab only shows.
 */
import { typed } from '../kit2d/num';
import { tex } from '../slabYard/engine/tex';
import { lastToTry, powTex, powersOf, primeFactors, primesTo, productTex, texN, txtN } from './field';

/** What each lab may be given: whole numbers from 2 to 9 999. */
export const LAB_RANGE = [2, 9999];

/** What the lab writes for the number typed (PURE). */
export function labLines(lab, n) {
  const fs = primeFactors(n);
  const N = texN(n);
  if (lab.kind === 'stop') {
    const last = lastToTry(n);
    const tried = last ? primesTo(last) : [];
    const d = tried.find((p) => n % p === 0);
    const head = tried.length ? `J’essaie ${tried.join(', ')}.` : 'Aucun nombre premier à essayer.';
    if (d) return [head, `$${N} = ${texN(d)} \\times ${texN(n / d)}$\u00a0: il n’est pas premier.`];
    const next = primesTo(last ? last * 2 + 2 : 2).find((p) => p > (last ?? 1));
    return [head, `$${texN(next)} \\times ${texN(next)} = ${texN(next * next)} > ${N}$\u00a0: ${txtN(n)} est premier.`];
  }
  if (lab.kind === 'sheet') {
    const d = fs[0];
    if (d === n) return [`Aucun reste 0 avant le carré\u00a0: ${txtN(n)} est premier.`];
    return [`Premier reste 0 à la ligne du ${d}.`, `$${N} = ${texN(d)} \\times ${texN(n / d)}$`];
  }
  if (fs.length === 1) return [`${txtN(n)} est premier\u00a0: il est sa propre décomposition.`];
  if (lab.kind === 'powers') return [`$${N} = ${productTex(fs)}$`, `$${N} = ${powTex(powersOf(fs))}$`];
  return [`Je divise par ${fs.join(', puis ')}.`, `$${N} = ${productTex(fs)}$`];
}

export function labOf(box, lab) {
  const [min, max] = LAB_RANGE;
  const first = lab?.first ?? 60;
  box.innerHTML = `<div class="k2-fiche__labtag">🧪 À toi d’essayer</div>
    <div class="hh-lab" data-hh-lab="${lab?.kind ?? 'decompose'}">
      <label>un lot de <input data-hh-lab-x inputmode="numeric" maxlength="4" value="${first}"/> pots</label>
      <small>⌨ tape un nombre entier de ${min} à ${txtN(max)}</small>
      <div class="hh-lab__out" data-hh-lab-out></div>
    </div>`;
  const out = box.querySelector('[data-hh-lab-out]');
  const input = box.querySelector('[data-hh-lab-x]');
  const paint = (v) => {
    out.innerHTML = labLines(lab ?? { kind: 'decompose' }, v)
      .map((l) => `<p>${tex(l)}</p>`)
      .join('');
  };
  input.addEventListener('input', () => {
    input.value = input.value.replace(/[^0-9]/g, '');
    const v = typed(input.value);
    if (v === null || !Number.isInteger(v) || v < min || v > max) return;
    paint(v);
  });
  paint(first);
}
