/**
 * « Le club fusée » — the LIVE LAB of the fiche's windows (kit2d/fiche.js › `labOf(box, lab, key)`): the club's flights
 * of his own. He TYPES a number; the lab writes what the window names: 'table' — a column of the planned flight
 * h(t) = t(6 − t); 'image' — the height of the parachute flight at t, read on its curve; 'level' — every moment the
 * parachute flight is at a height y (its antecedents: two, one or none); 'say' — the reading said with its units.
 * Never a wrong answer here: a lab only shows.
 */
import { typed } from '../kit2d/num';
import { tex } from '../slabYard/engine/tex';
import { heightAt } from './field';

const PLAN = { kind: 'plain', a: 6 };
const CHUTE = { kind: 'chute', a: 6, top: 3, rate: 1 };
const fr = (n) => String(Number(n.toFixed(2))).replace('.', ',');

/** The moments the parachute flight is at height y (PURE): its antecedents, rounded to the hundredth. */
export function momentsAt(y) {
  if (y < 0 || y > 9) return [];
  if (y === 9) return [3];
  if (y === 0) return [0, 12];
  return [3 - Math.sqrt(9 - y), 12 - y];
}

/** What the lab writes for the number typed (PURE). */
export function labLines(n, kind) {
  if (kind === 'level') {
    const m = momentsAt(n);
    if (!m.length) return [`La ligne à ${fr(n)} m ne touche pas la courbe.`, `${fr(n)} n’a aucun antécédent par $h$.`];
    const list = m.map((t) => (Number.isInteger(t) ? fr(t) : `environ ${fr(Math.round(t * 10) / 10)}`));
    return [
      `La ligne à ${fr(n)} m touche la courbe ${m.length === 1 ? 'une seule fois' : `${m.length} fois`}.`,
      `${m.length === 1 ? 'Son antécédent' : 'Ses antécédents'} : ${list.join(' et ')}.`,
    ];
  }
  if (kind === 'table') {
    const h = heightAt(PLAN, n);
    return [
      `$h(${fr(n)}) = ${fr(n)} \\times (6 - ${fr(n)}) = ${fr(h)}$`,
      `Le point $(${fr(n)}\\,;\\,${fr(h)})$ est sur la courbe.`,
    ];
  }
  const h = heightAt(CHUTE, n);
  if (kind === 'say') return [`$h(${fr(n)}) = ${fr(h)}$`, `Au bout de ${fr(n)} s, la fusée est à ${fr(h)} m de haut.`];
  return [`De ${fr(n)} s, on monte à la courbe, puis on lit le mât :`, `$h(${fr(n)}) = ${fr(h)}$`];
}

export function labOf(box, lab) {
  const kind = lab?.kind ?? 'table';
  const max = kind === 'table' ? 6 : kind === 'level' ? 10 : 12;
  const name = kind === 'level' ? 'hauteur (m)' : 'temps (s)';
  box.innerHTML = `<div class="k2-fiche__labtag">🧪 À toi d’essayer</div>
    <div class="rc-lab" data-rc-lab="${kind}">
      <label>${name} <input data-rc-lab-x inputmode="numeric" maxlength="2" value="2"/></label>
      <small>⌨ tape un nombre entier de 0 à ${max}</small>
      <div class="rc-lab__out" data-rc-lab-out></div>
    </div>`;
  const out = box.querySelector('[data-rc-lab-out]');
  const input = box.querySelector('[data-rc-lab-x]');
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
  paint(2);
}
