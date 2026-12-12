/**
 * « Le club d'agility » — what the four places share: kit2d's place kit (`kit2d/place.js`: the scene and its layers,
 * THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's prefix
 * `ag`, and the gestures of its own: a handle SLID (the wedge's top corner tipped about its right angle, a prop along the
 * ground's ruler, the saw's stop), a thing TAPPED (a side of a triangle, a key of the phone), a row of buttons dealt anew
 * (a prediction's choice), a value that glides.
 */
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, askEstimate, showGesture } = placeKit({
  prefix: 'ag',
  w: W,
  h: H,
});

/**
 * A HANDLE SLID: a pointer down on `[data-ag-handle="<id>"]` — or anywhere `o.zone(at)` names a handle — then every move
 * calls `o.move(id, at)` with the pointer in the scene's units; `o.end(id, at)` once released. `o.live(id)`: does that
 * handle answer now?
 */
export function slide(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  let last = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d || e.target.closest?.('[data-ag-piece]')) return;
    const at = sh.toSvg(e);
    const id = e.target.closest?.('[data-ag-handle]')?.dataset.agHandle ?? o.zone?.(at) ?? null;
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

/**
 * A THING TAPPED: a click on `[data-ag-<name>="<value>"]` of the scene calls `fn(value)` — named by its node, never by
 * the pointer (the resume tape replays a click on its node, without coordinates).
 */
export function tap(ctx, sc, name, fn) {
  const key = `ag${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-ag-${name}]`);
    if (g) fn(g.dataset[key]);
  });
}

/** A gliding number: `from` to `to` in `n` steps of `ms`, each painted by `step(v)`, then `done()`. */
export function glideValue(ctx, from, to, step, done, { n = 12, ms = 40 } = {}) {
  for (let i = 1; i <= n; i += 1)
    ctx.later(() => {
      step(from + ((to - from) * i) / n);
      if (i === n) done?.();
    }, i * ms);
}

/**
 * A ROW OF CHOICES that are RUN, not judged at once (a prediction: the quotient chosen before the tarp is laid): the
 * question card, then the buttons dealt anew; → `pick(id)`. `list`: [[id, label]].
 */
export function askRun(ctx, sh, { q, small = '', id, list }, pick) {
  const card = ctx.el(
    `<div class="ag-q k2-q" data-ag-q><p>${ctx.tex(q)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`,
  );
  const row = ctx.el(`<div class="ag-run" data-ag-run="${id}"></div>`);
  let done = false;
  for (const [key, text] of ctx.shuffle(list)) {
    const b = ctx.button(text, `${id}-${key}`, 'ag-run__b');
    b.onclick = () => {
      if (done) return;
      done = true;
      ctx.touch?.();
      b.classList.add('is-picked');
      for (const o of row.querySelectorAll('button')) o.disabled = true;
      pick(key);
    };
    row.appendChild(b);
  }
  sh.setDock(card, row);
  return row;
}

/** « C'est prêt » / « Coucher la cale »: a button under the question that calls `fn` (each click). */
export function dockButton(ctx, sh, q, small, buttons) {
  const card = ctx.el(
    `<div class="ag-q k2-q" data-ag-q><p>${ctx.tex(q)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`,
  );
  const nodes = buttons.map(([label, id, fn, cls = '']) => {
    const b = ctx.button(label, id, cls);
    b.onclick = () => {
      ctx.touch?.();
      fn(b);
    };
    return b;
  });
  sh.setDock(card, ...nodes);
  return nodes;
}
