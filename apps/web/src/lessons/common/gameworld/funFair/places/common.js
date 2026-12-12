/**
 * « La fête foraine » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its layers,
 * THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's prefix
 * `ff`, and the gestures of its own: a HANDLE dragged in the scene (the wheel's rim, the rope's end, the jib, the
 * template), a TAP on the scene, a value glided by the world, and a typed angle with its sens.
 */
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, askEstimate } = placeKit({
  prefix: 'ff',
  w: W,
  h: H,
});

/**
 * A HANDLE DRAGGED: a pointer down on `[data-ff-handle="<id>"]` — or where `o.zone(at)` names one — then every move
 * calls `o.move(id, at)` with the pointer in the scene's units; `o.end(id, at, moved)` once released (`moved`: false
 * for a click). `o.live(id)`: does that handle answer now? `o.tap?.(at, target)`: a click on the scene that took no
 * handle (a replayed click carries no position: read `target`, an element of its own, never `at` alone).
 */
export function handle(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d || e.button > 0) return;
    const at = sh.toSvg(e);
    const id = e.target.closest?.('[data-ff-handle]')?.dataset.ffHandle ?? o.zone?.(at) ?? null;
    if (!id || !o.live(id)) {
      d = { id: null, at, start: at, moved: false };
      return;
    }
    d = { id, at, start: at, moved: false };
    sh.svg.setPointerCapture?.(e.pointerId);
    e.preventDefault();
    ctx.touch?.();
    o.start?.(id, at);
  });
  ctx.on(sh.svg, 'pointermove', (e) => {
    if (!d?.id) return;
    const at = sh.toSvg(e);
    if (!d.moved && Math.hypot(at[0] - d.start[0], at[1] - d.start[1]) < 4) return;
    d.moved = true;
    d.at = at;
    o.move(d.id, at);
  });
  const up = (e) => {
    if (!d) return;
    const was = d;
    d = null;
    if (!was.id) {
      if (e?.type === 'pointerup') o.tap?.(sh.toSvg(e), e.target);
      return;
    }
    o.end?.(was.id, was.at, was.moved);
  };
  ctx.on(sh.svg, 'pointerup', up);
  ctx.on(sh.svg, 'pointercancel', () => {
    if (d?.id) o.end?.(d.id, d.at, d.moved);
    d = null;
  });
}

/** The console's question card (the kit's look) and, under it, the nodes given (a button « Tourner … ▶ »). */
export const dock = (ctx, sh, q, small = '', ...nodes) =>
  sh.setDock(
    ctx.el(
      `<div class="ff-q k2-q" data-ff-q><p>${ctx.tex(q)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`,
    ),
    ...nodes,
  );

/** A gliding number: `from` to `to` in `n` steps of `ms`, each painted by `step(v)`, then `done()`. */
export function glideValue(ctx, from, to, step, done, { n = 12, ms = 40 } = {}) {
  for (let i = 1; i <= n; i += 1)
    ctx.later(() => {
      step(from + ((to - from) * i) / n);
      if (i === n) done?.();
    }, i * ms);
}

/** Close to a number (a typed decimal against a computed one). */
export const same = (a, b) => Math.abs(a - b) < 1e-6;

/**
 * AN ANGLE TYPED WITH ITS SENS: a field for the degrees and two chips ↻ / ↺ (each its own hit target: a replayed click
 * carries no position). `o.noSens`: the story's sentence when no sens is picked yet. `judge(v, sens, tries)` → true /
 * { say, family }; `done(v, sens, first)`.
 */
export function askAngle(ctx, sh, o, done) {
  let sens = null;
  const chips = ctx.el(
    `<div class="ff-sens" data-ff-sens><button type="button" class="k2-btn ff-chip" data-ff-chip="cw" data-k2-btn="${o.id}-cw">↻ <small>sens des aiguilles</small></button><button type="button" class="k2-btn ff-chip" data-ff-chip="ccw" data-k2-btn="${o.id}-ccw">↺ <small>sens inverse</small></button></div>`,
  );
  const pick = (s) => {
    sens = s;
    chips.querySelectorAll('[data-ff-chip]').forEach((b) => b.classList.toggle('is-on', b.dataset.ffChip === s));
  };
  chips.querySelector('[data-ff-chip="cw"]').onclick = () => {
    ctx.touch?.();
    ctx.sfx.tap?.();
    pick('cw');
  };
  chips.querySelector('[data-ff-chip="ccw"]').onclick = () => {
    ctx.touch?.();
    ctx.sfx.tap?.();
    pick('ccw');
  };
  let tries = 0;
  return askNumber(
    ctx,
    sh,
    {
      ...o,
      above: chips,
      judge: (v) => {
        if (!sens) return { say: o.noSens };
        tries += 1;
        return o.judge(v, sens, tries);
      },
    },
    (v, first) => {
      chips.querySelectorAll('button').forEach((b) => {
        b.disabled = true;
      });
      done(v, sens, first);
    },
  );
}
