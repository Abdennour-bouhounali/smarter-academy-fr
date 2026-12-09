/**
 * « Le food-truck de Léa » — the LIVE LAB of the fiche's windows (kit2d/fiche.js › `labOf(box, lab, key)`): Léa's till
 * of his own. He TYPES a number of wraps; the lab shows the number riding through the till's two posts (× 4, then + 3)
 * and what the window names: 'till' — the image; 'note' — the same pair written g(x) = … and g : x ⟼ …; 'words' — the
 * sentence with « l’image » and « un antécédent ». Never a wrong answer here: a lab only shows.
 */
import { typed } from '../kit2d/num';
import { tex } from '../slabYard/engine/tex';

/** What the lab writes for x (PURE): the trail and the sentences of each kind. */
export function labLines(x, kind) {
  const a = 4 * x;
  const y = a + 3;
  const trail = `$${x} \\xrightarrow{\\times 4} ${a} \\xrightarrow{+3} ${y}$`;
  if (kind === 'note') return [trail, `$g(${x}) = ${y}$`, `$g : ${x} \\longmapsto ${y}$`];
  if (kind === 'words') return [trail, `${y} est l’image de ${x} par $g$.`, `${x} est un antécédent de ${y} par $g$.`];
  return [trail, `L’image de ${x} est ${y}.`];
}

export function labOf(box, lab) {
  const kind = lab?.kind ?? 'till';
  box.innerHTML = `<div class="k2-fiche__labtag">🧪 À toi d’essayer</div>
    <div class="ft-lab" data-ft-lab="${kind}">
      <label>nombre de wraps <input data-ft-lab-x inputmode="numeric" maxlength="2" value="6"/></label>
      <small>⌨ tape un nombre entier de 0 à 99</small>
      <div class="ft-lab__out" data-ft-lab-out></div>
    </div>`;
  const out = box.querySelector('[data-ft-lab-out]');
  const input = box.querySelector('[data-ft-lab-x]');
  const paint = (x) => {
    out.innerHTML = labLines(x, kind)
      .map((l) => `<p>${tex(l)}</p>`)
      .join('');
  };
  input.addEventListener('input', () => {
    input.value = input.value.replace(/[^0-9]/g, '');
    const v = typed(input.value);
    if (v === null || !Number.isInteger(v) || v < 0 || v > 99) return;
    paint(v);
  });
  paint(6);
}
