/**
 * « Le fablab du collège » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its layers,
 * THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's prefix
 * `fb`, and the gestures of its own: a handle SLID (a bracket, the threshold marker, the flag, the band), a thing
 * PRESSED or HELD (F9, the lever, the bag), a thing TAPPED (a part of a wheel, a token), a number TWINNED with a handle.
 */
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, askEstimate, showGesture } = placeKit({
  prefix: 'fb',
  w: W,
  h: H,
});

/**
 * A HANDLE SLID: a pointer down on `[data-fb-handle="<id>"]` — or anywhere `o.zone(at)` names a handle (the nearer one
 * is taken) — then every move calls `o.move(id, at)` with the pointer in the scene's units; `o.end(id)` once released.
 * `o.live(id)`: does that handle answer now?
 */
/**
 * A gesture on the scene first lets go of a typed field (its pointerdown is prevented, so the field keeps the focus):
 * its `change` then fires NOW, inside the gesture, while the field is there — never later, inside a planned step that
 * removes the dock, where the tape of `kit2d/resume.js` could not play it back.
 */
const letGoOfField = () => {
  const a = document.activeElement;
  if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName)) a.blur();
};

export function slide(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d || e.target.closest?.('[data-fb-piece]')) return;
    const at = sh.toSvg(e);
    const id = e.target.closest?.('[data-fb-handle]')?.dataset.fbHandle ?? o.zone?.(at) ?? null;
    if (!id || !o.live(id)) return;
    letGoOfField();
    d = id;
    sh.svg.setPointerCapture?.(e.pointerId);
    e.preventDefault();
    ctx.touch?.();
    o.move(id, at);
  });
  ctx.on(sh.svg, 'pointermove', (e) => {
    if (d) o.move(d, sh.toSvg(e));
  });
  const up = () => {
    if (!d) return;
    const id = d;
    d = null;
    o.end?.(id);
  };
  ctx.on(sh.svg, 'pointerup', up);
  ctx.on(sh.svg, 'pointercancel', up);
}

/**
 * A THING PRESSED, and maybe HELD: a pointer down on `[data-fb-<name>]` calls `o.down(value)`; still down after `hold`
 * ms (planned through `ctx.later`, so the tape replays it), `o.held(value)`; released, `o.up?.()`.
 */
export function press(ctx, sc, name, o) {
  const key = `fb${name[0].toUpperCase()}${name.slice(1)}`;
  let down = 0;
  ctx.on(sc.sh.svg, 'pointerdown', (e) => {
    const g = e.target.closest?.(`[data-fb-${name}]`);
    if (!g) return;
    e.preventDefault();
    letGoOfField();
    ctx.touch?.();
    down += 1;
    const mine = down;
    const v = g.dataset[key];
    o.down(v);
    if (o.held)
      ctx.later(() => {
        if (down === mine && held) o.held(v);
      }, o.hold ?? 380);
    held = true;
  });
  let held = false;
  const up = () => {
    if (!held) return;
    held = false;
    down += 1;
    o.up?.();
  };
  ctx.on(sc.sh.svg, 'pointerup', up);
  ctx.on(sc.sh.svg, 'pointercancel', up);
}

/** A THING TAPPED: a click on `[data-fb-<name>="<value>"]` of the scene calls `fn(value)`. */
export function tap(ctx, sc, name, fn) {
  const key = `fb${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-fb-${name}]`);
    if (g) {
      ctx.touch?.();
      fn(g.dataset[key]);
    }
  });
}

/**
 * A FIELD AND A HANDLE ARE ONE NUMBER: typing calls `set(v)` (when `ok(v)`), and the function returned writes a value
 * the hand set back into the field.
 */
export function twin(ctx, field, ok, set) {
  ctx.on(field.input, 'input', () => {
    const v = field.value();
    if (v === null || !ok(v)) return;
    set(v);
  });
  return (v) => {
    field.input.value = String(v).replace('.', ',');
    field.node.classList.add('has-value');
  };
}

/** The question card of the console (kit2d's look), for a dock built by hand. */
export const questionCard = (ctx, html, small = '') =>
  ctx.el(
    `<div class="fb-q k2-q" data-fb-q><p>${ctx.tex(html)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`,
  );
