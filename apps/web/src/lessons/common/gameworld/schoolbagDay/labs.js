/**
 * « La pesée des cartables » — the LIVE LAB of the fiche's windows (kit2d/fiche.js › `labOf(box, lab, key)`): the
 * day's own boards with HIS number. The window's `lab` carries its data (`{ kind, axis, masses | counts }`, the
 * story's): 'classe' — he TYPES a mass, the lab writes its class and the bar that grows; 'tracer' — one more bag on a
 * raw sheet: its class (a new one past the last bound) and the heights' sum; 'groupe' — a bound: the count and the
 * frequency of « au moins … kg ». Never a wrong answer here: a lab only shows.
 */
import { fr, typed } from '../kit2d/num';
import { tex } from '../slabYard/engine/tex';
import { classOf, countIn, countsOf, loOf, percentOf, sumOf } from './field';

const cl = (lo) => `$[${lo}\\,;${lo + 1}[$`;
const dec = (v, digits = 1) => fr(v, digits).replace(',', '{,}');

/** What each lab may be given and what it starts on: [min, max, first]; 'groupe' takes whole bounds only. */
export const LAB_RANGE = { classe: [2, 8.9, 6.3], tracer: [3, 8.9, 6], groupe: [2, 9, 5] };

/** What the lab writes for the number typed (PURE). */
export function labLines(lab, v) {
  const A = lab.axis;
  if (lab.kind === 'groupe') {
    const total = sumOf(lab.counts);
    const n = countIn(A, lab.counts, v, A.start + A.count * A.step);
    return [
      `Au moins $${v}$ kg : $${n}$ cartables sur $${total}$.`,
      `$\\dfrac{${n}}{${total}} = ${dec(n / total, 2)} = ${dec(percentOf(n, total))}\\,\\%$`,
    ];
  }
  const t = Math.round(v * 10);
  const k = classOf(A, t);
  const lo = loOf(A, k);
  const counts = countsOf({ ...A, count: Math.max(A.count, k + 1) }, [...lab.masses, t]);
  const first = `$${lo} \\leqslant ${dec(v)} < ${lo + 1}$ : la classe ${cl(lo)}.`;
  if (lab.kind === 'tracer')
    return [
      k >= A.count ? `${first} Une classe de plus s’ouvre.` : first,
      `Les hauteurs : $${counts.join(' + ')} = ${sumOf(counts)}$.`,
    ];
  return [first, `Sa barre monte de $${counts[k] - 1}$ à $${counts[k]}$.`];
}

export function labOf(box, lab) {
  const kind = lab?.kind ?? 'classe';
  const [min, max, first] = LAB_RANGE[kind];
  const whole = kind === 'groupe';
  box.innerHTML = `<div class="k2-fiche__labtag">🧪 À toi d’essayer</div>
    <div class="sb-lab" data-sb-lab="${kind}">
      <label>${whole ? 'au moins' : kind === 'tracer' ? 'un cartable de plus, de' : 'un cartable de'} <input data-sb-lab-x inputmode="decimal" maxlength="3" value="${fr(first, 1)}"/> kg</label>
      <small>⌨ tape ${whole ? `un nombre entier de ${min} à ${max}` : `une masse de ${fr(min)} à ${fr(max, 1)} kg`}</small>
      <div class="sb-lab__out" data-sb-lab-out></div>
    </div>`;
  const out = box.querySelector('[data-sb-lab-out]');
  const input = box.querySelector('[data-sb-lab-x]');
  const paint = (v) => {
    out.innerHTML = labLines(lab, v)
      .map((l) => `<p>${tex(l)}</p>`)
      .join('');
  };
  input.addEventListener('input', () => {
    input.value = input.value.replace(/[^0-9,.]/g, '');
    const v = typed(input.value);
    if (v === null || v < min || v > max || (whole && !Number.isInteger(v))) return;
    paint(v);
  });
  paint(first);
}
