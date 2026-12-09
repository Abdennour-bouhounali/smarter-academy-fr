/**
 * « Le festival de la BD » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its
 * layers, THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's
 * prefix `bd`; A CHAIN: steps one after the other (the van's pieces landing, the pairs leaving); TAPS on the scene's
 * handles (`data-bd-pc`: a piece of the note or of the table); A PICK: a prediction among dealt answers — a miss plays
 * HIS answer and a new case is dealt (kit2d's reasons keep the same question).
 */
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice } = placeKit({
  prefix: 'bd',
  w: W,
  h: H,
});

/** Steps one after the other, `ms` apart (each a function), then `done()`. */
export function chain(ctx, steps, ms, done) {
  let k = 0;
  const next = () => {
    if (k >= steps.length) {
      done?.();
      return;
    }
    steps[k]();
    k += 1;
    ctx.later(next, ms);
  };
  next();
}

/** A tap on a scene handle `[data-bd-<attr>]` → `onTap(value)` (its dataset value). */
export function taps(ctx, sc, attr, onTap) {
  const key = `bd${attr[0].toUpperCase()}${attr.slice(1)}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-bd-${attr}]`);
    if (g) onTap(g.dataset[key]);
  });
}

/**
 * A PREDICTION among dealt answers: `options` [{ text, right?, ... }] become buttons (dealt anew, ids `<id>-<i>` in
 * the order given); `onPick(option)` is called once — the place plays HIS answer, then deals a new case or goes on.
 */
export function pickOne(ctx, sh, { q, small = '', id, options }, onPick) {
  const card = ctx.el(
    `<div class="bd-q k2-q" data-bd-q><p>${ctx.tex(q)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`,
  );
  const box = ctx.el(`<div class="bd-picks" data-bd-picks="${id}"></div>`);
  const buttons = options.map((o, i) => {
    const b = ctx.button(o.text, `${id}-${i}`, 'bd-pick');
    b.onclick = () => {
      if (b.disabled) return;
      ctx.touch?.();
      box.querySelectorAll('button').forEach((x) => (x.disabled = true));
      b.classList.add(o.right ? 'is-right' : 'is-wrong');
      onPick(o);
    };
    return b;
  });
  ctx.shuffle(buttons).forEach((b) => box.appendChild(b));
  sh.setDock(card, box);
}
