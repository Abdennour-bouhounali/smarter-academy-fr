/**
 * « La base nautique » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its layers, THE
 * CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's prefix `bn`,
 * and the gestures of its own: a handle SLID (the kite about its stake, the set square up the meridian, the dividers'
 * tip, the compass needle), a thing TAPPED (a calculator key, a fraction's name, a corner of the gangway), and THE
 * FRACTION — measure tags carried into its two slots (or clicked: the first empty slot), a full slot clicked empties it.
 */
import { placeKit } from '../../kit2d/place';
import { H, W, heldTagSvg } from '../field';

const KIT = placeKit({ prefix: 'bn', w: W, h: H });
export const { beats, clearVerdict, scene, askNumber, askChoice, askEstimate, showGesture } = KIT;
const { carry } = KIT;

/**
 * A HANDLE SLID: a pointer down on `[data-bn-handle="<id>"]` — or anywhere `o.zone(at)` names a handle, so a click sets
 * it for a mouse-only student — then every move calls `o.move(id, at)` with the pointer in the scene's units;
 * `o.end(id, at)` once released. `o.live(id)`: does that handle answer now?
 */
export function slide(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  let last = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d || e.target.closest?.('[data-bn-piece]')) return;
    const at = sh.toSvg(e);
    const id = e.target.closest?.('[data-bn-handle]')?.dataset.bnHandle ?? o.zone?.(at) ?? null;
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

/** A THING TAPPED: a click on `[data-bn-<name>="<value>"]` of the scene calls `fn(value)` (each its own target). */
export function tap(ctx, sc, name, fn) {
  const key = `bn${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-bn-${name}]`);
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
 * THE FRACTION: `F` = { tags: [{ id, cap, value (null: « ? »), at: [x, y] }], num, den (a tag's id or null), live,
 * unit }; `o.centre(s)` the slot's centre ('num' | 'den'); `o.attr` the slots' data name ('slot' on the calculator,
 * 'fslot' on a panel); `o.paint()`; `o.unknown()` when a « ? » tag is brought (it never stays); `o.change()` after a
 * slot changed. A tag already in a slot moves; a full slot clicked empties.
 */
export function fraction(ctx, sc, F, o) {
  const tag = (id) => F.tags.find((t) => t.id === id);
  const put = (id, s) => {
    const t = tag(id);
    if (!t) return false;
    if (t.value === null) {
      o.unknown();
      return false;
    }
    for (const k of ['num', 'den']) if (F[k] === id) F[k] = null;
    F[s] = id;
    o.paint();
    o.change?.();
    return true;
  };
  carry(ctx, sc, {
    radius: 80,
    piece: (id) => {
      const t = F.live ? tag(id) : null;
      return t ? { at: t.at, svg: (x, y) => heldTagSvg(x, y, t.value, F.unit ?? 'm') } : null;
    },
    targets: () => ['num', 'den'].map((s) => ({ c: o.centre(s), s })),
    drop: (id, slot) => {
      ctx.touch?.();
      clearVerdict(ctx);
      return put(id, slot.s);
    },
    click: (id) => {
      ctx.touch?.();
      clearVerdict(ctx);
      const free = ['num', 'den'].find((s) => F[s] === null);
      put(id, free ?? 'den');
    },
  });
  tap(ctx, sc, o.attr, (s) => {
    if (!F.live || F[s] === null) return;
    ctx.touch?.();
    F[s] = null;
    o.paint();
    o.change?.();
  });
  return {
    value: (s) => (F[s] === null ? null : tag(F[s]).value),
    full: () => F.num !== null && F.den !== null,
    clear: () => {
      F.num = null;
      F.den = null;
    },
  };
}
