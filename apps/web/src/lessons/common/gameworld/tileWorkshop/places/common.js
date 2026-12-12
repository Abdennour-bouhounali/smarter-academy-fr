/**
 * « Les carreaux de ciment » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its
 * layers, the console's question, typed number and choice between reasons) with this world's prefix `tw`, and the
 * gestures of its own: a HANDLE dragged in the scene (the tracing, its turning grip, the rule of a fold, the stamp's
 * pin), a TAP on the scene (a node of the wall), a value glided by the world, and the ROW OF NAMES of a move.
 */
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, askNumber, askChoice, askEstimate } = placeKit({
  prefix: 'tw',
  w: W,
  h: H,
});

/**
 * A HANDLE DRAGGED: a pointer down on `[data-tw-handle="<id>"]` — or where `o.zone(at)` names one — then every move
 * calls `o.move(id, at, start)` with the pointer in the scene's units; `o.end(id, at, moved)` once released (`moved`:
 * false for a click). `o.live(id)`: does that handle answer now? `o.tap?.(target)`: a click on the scene that took no
 * handle (a replayed click carries no position: read `target`, an element of its own, never a position).
 */
export function handle(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d || e.button > 0) return;
    const at = sh.toSvg(e);
    const id = e.target.closest?.('[data-tw-handle]')?.dataset.twHandle ?? o.zone?.(at) ?? null;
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
    o.move(d.id, at, d.start);
  });
  const up = (e) => {
    if (!d) return;
    const was = d;
    d = null;
    if (!was.id) {
      if (e?.type === 'pointerup') o.tap?.(e.target);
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

/** The console's question card (the kit's look) and, under it, the nodes given (buttons, a row). */
export const dock = (ctx, sh, q, small = '', ...nodes) =>
  sh.setDock(
    ctx.el(
      `<div class="tw-q k2-q" data-tw-q><p>${ctx.tex(q)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`,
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

/** A row of buttons in the console, side by side (`[label, id]`): → the row's node. */
export const row = (ctx, buttons, cls = '') => {
  const box = ctx.el(`<div class="tw-row ${cls}"></div>`);
  buttons.forEach((b) => box.appendChild(b));
  return box;
};

/**
 * THE ROW OF NAMES of a move (dealt anew): `names` { id: label }; `right` the ids accepted; a wrong name is disabled
 * and `o.no(id)` said — what that name does, never the right one —; `done(id, first)`.
 */
export function askName(ctx, sh, { q, id, names, right, no, family = () => null, key = null, form = null }, done) {
  const box = ctx.el(`<div class="tw-names" data-tw-names="${id}"></div>`);
  let tries = 0;
  ctx.shuffle(Object.keys(names)).forEach((n) => {
    const b = ctx.button(names[n], `${id}-${n}`, 'tw-name-btn');
    if (right.includes(n)) b.dataset.twRight = '1';
    b.onclick = () => {
      ctx.touch?.();
      tries += 1;
      clearVerdict(ctx);
      if (right.includes(n)) {
        box.querySelectorAll('button').forEach((x) => {
          x.disabled = true;
        });
        b.classList.add('is-right');
        ctx.sfx.good();
        if (tries === 1 && key && form) ctx.learn.ok(key, form);
        done(n, tries === 1);
        return;
      }
      b.disabled = true;
      b.classList.add('is-wrong');
      ctx.sfx.bad();
      ctx.say(no(n), 'bad');
      const f = family(n);
      if (f) ctx.learn.miss(f, {});
    };
    box.appendChild(b);
  });
  dock(ctx, sh, q, '', box);
  return box;
}
