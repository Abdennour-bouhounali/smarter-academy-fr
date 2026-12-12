/**
 * « Le totem au trempé » — what the four places share: kit2d's place kit (`kit2d/place.js`: the scene and its layers,
 * THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's prefix
 * `dy`, and the gestures of its own: a handle SLID (the clamp on its rack, the solid tipped about its hinge, the point M
 * on the ball's circle, M and N along the poster's edges), a dip played step by step, and the place's ACTION button
 * (« Tremper », « Émailler ») set by the choice it commits.
 */
import { KIT_SAY } from '../../kit2d/feedback';
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, askEstimate, showGesture } = placeKit({
  prefix: 'dy',
  w: W,
  h: H,
});

/**
 * A HANDLE SLID: a pointer down on `[data-dy-handle="<id>"]` — or anywhere `o.zone(at)` names a handle — then every
 * move calls `o.move(id, at)` with the pointer in the scene's units; `o.end(id, at)` once released. `o.live(id)`:
 * does that handle answer now?
 */
export function slide(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  let last = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d || e.target.closest?.('[data-dy-piece]')) return;
    const at = sh.toSvg(e);
    const id = e.target.closest?.('[data-dy-handle]')?.dataset.dyHandle ?? o.zone?.(at) ?? null;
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

/** A value gliding from `from` to `to` in `n` steps of `ms`, each painted by `step(v)`, then `done()`. */
export function glide(ctx, from, to, step, done, { n = 14, ms = 40 } = {}) {
  for (let i = 1; i <= n; i += 1)
    ctx.later(() => {
      step(from + ((to - from) * i) / n);
      if (i === n) done?.();
    }, i * ms);
}

/** THE ACTION of a place in the console: a big button (« Tremper ») with the question above it. */
export function action(ctx, sh, { q, small = '', label, id }, go) {
  const b = ctx.button(label, id, 'k2-btn--go');
  b.onclick = () => {
    if (b.disabled) return;
    ctx.touch?.();
    b.disabled = true;
    go();
  };
  const box = ctx.el(
    `<div class="dy-q k2-q" data-dy-q><p>${ctx.tex(q)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`,
  );
  sh.setDock(box, b);
  return { again: () => (b.disabled = false), button: b };
}

/** Close to a number (a typed decimal against a computed one, to the hundredth of a tape). */
export const same = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;

/**
 * A PREDICTION TYPED, not judged yet: the field and « Valider », then `done(v)` — the world runs the case and says
 * what HIS number gives beside the paint's (a typed answer is never told right or wrong before the dip shows it).
 */
export function typed(ctx, sh, { q, small = '', id, unit = 'cm' }, done) {
  const f = ctx.field('', unit, id);
  const go = ctx.button('Valider ✓', `${id}-ok`, 'k2-btn--go');
  const box = ctx.el(
    `<div class="dy-q k2-q" data-dy-q><p>${ctx.tex(q)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`,
  );
  sh.setDock(box, f.node, go);
  f.focus();
  const check = () => {
    if (go.disabled) return;
    ctx.touch?.();
    const v = f.value();
    if (v === null) {
      ctx.sfx.bad();
      ctx.say(KIT_SAY.typeNumber, 'bad');
      return;
    }
    f.lock?.(true);
    go.disabled = true;
    ctx.sfx.tap?.();
    done(v);
  };
  go.onclick = check;
  ctx.on(f.input, 'keydown', (e) => e.key === 'Enter' && check());
}
