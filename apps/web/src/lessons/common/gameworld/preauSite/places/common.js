/**
 * « Le chantier du préau » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its layers,
 * THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's prefix
 * `ps`, and the gestures of its own: a handle SLID (the chevron's end about A, the laser about P), a thing TAPPED (a
 * corner, a slot of the build sheet, a triangle of the truss), a PICK among buttons whose wrong ones the world PLAYS (a
 * jig laid, a relation tried) before it says anything.
 */
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, showGesture } = placeKit({
  prefix: 'ps',
  w: W,
  h: H,
});

/**
 * A HANDLE SLID: a pointer down on `[data-ps-handle="<id>"]` — or anywhere `o.zone(at)` names a handle, so a click sets
 * it for a mouse-only student — then every move calls `o.move(id, at)` in the scene's units; `o.end(id, at)` once
 * released. `o.live(id)`: does that handle answer now?
 */
export function slide(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  let last = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d || e.target.closest?.('[data-ps-piece]')) return;
    const at = sh.toSvg(e);
    const id = e.target.closest?.('[data-ps-handle]')?.dataset.psHandle ?? o.zone?.(at) ?? null;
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

/** A THING TAPPED: a click on `[data-ps-<name>="<value>"]` of the scene calls `fn(value, at)`. */
export function tap(ctx, sc, name, fn) {
  const key = `ps${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-ps-${name}]`);
    if (g) fn(g.dataset[key], sc.sh.toSvg(e));
  });
}

/**
 * A PICK: buttons dealt anew (`ctx.shuffle`), each its own target (`data-k2-btn="<id>-<value>"`, never a pointer's
 * position). `o.list`: [{ id, label, off? }] — an `off` one is greyed with its fixed reason; `o.pick(value)` plays HIS
 * choice and returns true (it holds: the buttons close) or false (they stay open). → the box.
 */
export function askPick(ctx, sh, o) {
  const q = ctx.el(
    `<div class="ps-q k2-q" data-ps-q><p>${ctx.tex(o.q)}</p>${o.small ? `<small>${ctx.tex(o.small)}</small>` : ''}</div>`,
  );
  const box = ctx.el(`<div class="ps-pick" data-ps-pick="${o.id}"></div>`);
  const buttons = [];
  for (const c of ctx.shuffle(o.list)) {
    const b = ctx.button(c.label, `${o.id}-${c.id}`, `ps-pick__btn ${c.off ? 'is-off' : ''}`);
    if (c.off) b.title = c.off;
    b.onclick = () => {
      if (b.disabled) return;
      ctx.touch?.();
      clearVerdict(ctx);
      if (c.off) {
        ctx.sfx.bad();
        ctx.say(c.off, 'bad');
        return;
      }
      if (o.pick(c.id)) {
        for (const x of buttons) x.disabled = true;
        b.classList.add('is-on');
      }
    };
    buttons.push(b);
    box.appendChild(b);
  }
  sh.setDock(q, box);
  return box;
}

/** A gliding number: `from` to `to` in `n` steps of `ms`, each painted by `step(v)`, then `done()`. */
export function glideValue(ctx, from, to, step, done, { n = 12, ms = 40 } = {}) {
  for (let i = 1; i <= n; i += 1)
    ctx.later(() => {
      step(from + ((to - from) * i) / n);
      if (i === n) done?.();
    }, i * ms);
}

/** HIS typed value at a precision: does it have more decimals than `step` allows? (0,1 → one decimal; 1 → none). */
export const tooFine = (v, step) => Math.abs(Math.round(v / step) * step - v) > 1e-9;
