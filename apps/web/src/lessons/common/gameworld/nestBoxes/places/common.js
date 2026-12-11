/**
 * « L’atelier des nichoirs » — what the four places share: kit2d's place kit (`kit2d/place.js`: the scene and its
 * layers, THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's
 * prefix `nx`; a typed number that must be whole (`askWhole`); the button of the next case after a missed prediction
 * (`nextCase`); and two gestures of its own: a handle SLID along a line (the saw's stop, the level lines of the stacks),
 * a thing TAPPED (a square of the panel).
 */
import { placeKit } from '../../kit2d/place';
import { H, W, whole } from '../field';

const kit = placeKit({ prefix: 'nx', w: W, h: H });
export const { beats, clearVerdict, scene, carry, askChoice } = kit;

/** What he typed cannot be judged here: said, kept in its field and selected, nothing else moves. */
export function refuse(ctx, field, say) {
  ctx.touch?.();
  clearVerdict(ctx);
  field.node.classList.add('is-no');
  ctx.sfx.bad();
  ctx.say(say, 'bad');
  field.input.select();
}

/**
 * A WHOLE NUMBER typed in the console (the kit's `askNumber`). A value that is not a whole number from `o.min` (1 when
 * not given) is answered by `o.whole` — it is not an answer: no try is spent, nothing is sent, the case stays. `o.onEdit`:
 * called when he changes the field — what his last try left on the scene goes then, by his hand and never by a timer.
 */
export function askWhole(ctx, sh, o, done) {
  const q = kit.askNumber(ctx, sh, o, done);
  const refused = () => {
    const v = q.field.value();
    if (q.go.disabled || v === null || whole(v, o.min)) return false;
    refuse(ctx, q.field, o.whole);
    return true;
  };
  const check = q.go.onclick;
  q.go.onclick = () => refused() || check();
  // before the kit's own « Entrée », which is heard on the field itself
  ctx.on(q.field.node, 'keydown', (e) => e.key === 'Enter' && refused() && e.stopPropagation(), true);
  ctx.on(q.field.input, 'input', () => {
    q.field.node.classList.remove('is-no'); // another number: it has not been judged yet
    o.onEdit?.();
  });
  return q;
}

/** A missed prediction has been played: it stays on the scene until HE asks for the next case (`q`: what `askWhole` gave). */
export function nextCase(ctx, q, label, id, deal) {
  const b = ctx.button(label, `${id}-next`, 'k2-btn--go');
  b.onclick = () => {
    ctx.touch?.();
    deal();
  };
  q.go.replaceWith(b);
}

/** The console's question card (the kit's look), for a place that builds its own dock: `q`, and `small` under it. */
export const ask = (ctx, q, small = '') =>
  ctx.el(
    `<div class="nx-q k2-q" data-nx-q><p>${ctx.tex(q)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`,
  );

/**
 * A HANDLE SLID ALONG A LINE: a pointer down on `[data-nx-handle="<id>"]` — or anywhere `o.zone(at)` names a handle, so
 * a click sets it for a mouse-only student — then every move calls `o.move(id, at)` with the pointer in the scene's
 * units; `o.end(id, at)` once released. `o.live(id)`: does that handle answer now?
 */
export function slide(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  let last = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d || e.target.closest?.('[data-nx-piece]')) return;
    const at = sh.toSvg(e);
    const id = e.target.closest?.('[data-nx-handle]')?.dataset.nxHandle ?? o.zone?.(at) ?? null;
    if (!id || !o.live(id)) return;
    d = id;
    last = at;
    sh.svg.setPointerCapture?.(e.pointerId);
    e.preventDefault();
    ctx.touch?.();
    o.move(id, at);
  });
  ctx.on(sh.svg, 'pointermove', (e) => {
    if (!d) return;
    last = sh.toSvg(e);
    o.move(d, last);
  });
  const up = () => {
    if (!d) return;
    const id = d;
    d = null;
    o.end?.(id, last);
  };
  ctx.on(sh.svg, 'pointerup', up);
  ctx.on(sh.svg, 'pointercancel', up);
}

/** A THING TAPPED: a click on `[data-nx-<name>="<value>"]` of the scene calls `fn(value, at)`. */
export function tap(ctx, sc, name, fn) {
  const key = `nx${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-nx-${name}]`);
    if (g) fn(g.dataset[key], sc.sh.toSvg(e));
  });
}
