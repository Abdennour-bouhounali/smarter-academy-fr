/**
 * KIT2D GESTURES — core/session.js: ONE POINTER SESSION PER SCENE (GESTURE_LIBRARY_DESIGN.md §5.2, §3.2 C1–C10). It owns
 * the pointer of the scene's svg: which gesture a press takes, the grab offset, the dead zone that tells a tap from a
 * drag, the tape's points (C3), the release, the cancel, the glides back, the lock. Verbs (value/, pieces/, …) register
 * GESTURES on it; the world forwards keys, motion and disposal to it.
 *
 *   const h = createHand(env, { deadZone = 6, live = () => true, freeze = () => {}, label = 'Scène', sfx })
 *
 * The Hand:
 *   register(gesture) → Reg { id, remove(), lock(on), locked(), focus(), busy() }   a verb's gesture (below)
 *   gesture(id) · gestures()                       the registered gestures, in registration order
 *   key(e) · keyUp(e) → bool                       the place forwards them; true = consumed (it calls preventDefault)
 *   update(dt)                                     the place forwards it: every gesture's and hook's motion
 *   busy()                                         a piece is held, a glide runs, or a gesture says it is busy
 *   held() → { id, arg, at, down, moved } | null   what is in his hand (for the overlay)
 *   cancel()                                       the held gesture is cancelled (its piece glides back)
 *   lockAll(on) · lockedAll()                      freeze every gesture while the world runs or judges
 *   focus(id) · focused()                          internal keyboard focus (an id in library state, never DOM focus)
 *   attrs(id, arg?) → string                       `data-<P>-hand="id[:arg]"` + role / aria for the world to paste
 *   flush()                                        commits pending typed twins (P2); before every press, key or step
 *   glide(key, from, to, onStep, onDone, o)        a session-owned glide (timing.glideTo); a press finishes it first
 *   announce(text) · paint() · dispose()
 *   hook(name, fn) → remover                       the extension points of the later core modules:
 *                                                  'flush' () · 'key' (e) → bool · 'keyUp' (e) → bool · 'update' (dt)
 *                                                  · 'paint' () · 'attrs' (id, arg, gesture) → { name: value } extra
 *   sound · env · prefix · deadZone
 *
 * A gesture (what a verb registers):
 *   { id, label?, role?, priority = 0, tapOn: 'up' | 'down' = 'up',
 *     zone?(at) → false | true | arg          a press anywhere in its zone takes it (when no `[data-<P>-hand]` was hit)
 *     start(at, info) → grip | false          grip { offset: 'keep' | 'centre' | 'jump' | 'relative', at?: the piece's
 *                                             point (for 'keep' / 'relative': the grab offset is at − hand) }; false
 *                                             refuses the press (nothing is captured)
 *     move(p, info) · end(p, info) · tap(at, info) · cancel(info)
 *     key?(e) → bool · keyUp?(e) → bool · update?(dt) · busy?() · aria?(arg) → { role, valuemin, … } · flush?() }
 *   info = { id, arg, source: 'drag', down, hand, delta, last, moved, jump?, up? }   (p = hand + grab offset)
 *
 * The algorithm (§5.2):
 *   1. pointerdown on env.svg — refused when: the svg is gone, !live(), all locked, button ≠ 0, not primary, or a piece
 *      already held. Else: flush(); every running glide lands at once; hit test (the closest `[data-<P>-hand]` outside
 *      the drag layer, else each gesture's zone by priority); grip = start(); capture on the svg (looked up now, C6);
 *      preventDefault, touch, the `pick` sound, `is-held`, freeze(true). `tapOn: 'down'` taps at once instead.
 *   2. pointermove of the same pointerId — live: the tape's rule (quant.thinner) delivers it or holds it as the tail;
 *      at replay: every point as it comes. The point is quant.q; the dead zone is decided on these points only.
 *   3. pointerup of the same pointerId — live: the held tail first, as a move (the tape writes it, resume.js:219);
 *      then tap(down) without motion (or end() after a 'jump' press), else end(p).
 *   4. pointercancel — the tail first (as on a release, so live and replay agree), then cancel(info) on the last
 *      delivered point: the event's coordinates are NEVER read.
 *   5. glides belong to the session (timing.glideTo through env.later); their step count never depends on the screen.
 *   6. no `click` listener exists (P6, C7): taps are decided on pointerup or pointerdown.
 *
 * Choices (spec silent):
 * - Every press (before the hit test, so a piece is picked where it lands) lands EVERY running glide at once (not only
 *   its piece's): simpler, and no race between two pieces; a press that then hits nothing has still landed them.
 * - A verb that cancels its glide (handle.cancel()) frees the hand: busy() no longer counts it.
 * - The release is heard on the svg AND on window (guarded by the held pointerId): a capture the browser refused still
 *   ends the drag. Moves are heard on the svg only (captured there).
 * - lockAll(true) while a piece is held cancels it (it glides back); what he set before stays.
 * - keyUp is routed even while locked or not live (a held key's repeat must always stop); keydown is not.
 * - Keys: the 'key' hooks (core/keys.js, S4b) speak first; without one, the focused gesture's key(e), else the only
 *   gesture's (« one gesture only: the arrows act at once », §5.5).
 * - A gesture's `update` and the 'update' hooks run on every update(dt); the place records the motion (`w`).
 * - Sounds: one `frame()` per pointer event and per key, so at most one tick per event (§5.9).
 */
import { add, dist, sub } from '../geom/vec';
import { q, thinner } from './quant';
import { soundHooks } from './sound';
import { glideTo } from './timing';

const NAMES = ['flush', 'key', 'keyUp', 'update', 'paint', 'attrs'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function createHand(env, opts = {}) {
  const { deadZone = 6, live = () => true, freeze = () => {}, label = 'Scène', sfx } = opts;
  const P = env.prefix ?? 'k2';
  const camelHand = `${P.replace(/-([a-z])/g, (_, c) => c.toUpperCase())}Hand`;
  const sound = soundHooks(env, sfx);
  const registry = new Map();
  const hooks = Object.fromEntries(NAMES.map((n) => [n, new Set()]));
  const locks = new Set();
  const glides = new Map();
  let allLocked = false;
  let focusId = null;
  let held = null;
  let disposed = false;
  let glideNo = 0;

  // ───────────────────────── points ─────────────────────────
  const unitsOf = (e) => (env.tape ? env.units(e) : null);
  const pointOf = (u, e) => (env.tape ? q(u, env.tape.view, { aspect: env.tape.aspect }) : env.toSvg(e));

  const infoOf = (at, extra = {}) => ({
    id: held.g.id,
    arg: held.arg,
    source: 'drag',
    down: held.down,
    hand: at,
    delta: sub(at, held.down),
    last: held.last,
    moved: held.moved,
    ...extra,
  });
  const withOffset = (at) => add(at, held.off);

  /** A point reaches the held gesture (already thinned live). */
  const deliver = (at) => {
    if (!held.moved && dist(at, held.down) < deadZone) return;
    held.moved = true;
    held.last = at;
    held.g.move?.(withOffset(at), infoOf(at));
  };

  // ───────────────────────── hit test ─────────────────────────
  const free = (g) => g && !locks.has(g.id) && !allLocked;
  function hit(e, at) {
    const node = e.target?.closest?.(`[data-${P}-hand]`);
    if (node && !node.closest?.(`[data-${P}-layer="drag"]`)) {
      const raw = node.getAttribute?.(`data-${P}-hand`) ?? node.dataset?.[camelHand] ?? '';
      const cut = raw.indexOf(':');
      const id = cut < 0 ? raw : raw.slice(0, cut);
      const g = registry.get(id);
      if (free(g)) return { g, arg: cut < 0 ? undefined : raw.slice(cut + 1) };
    }
    const zoned = [...registry.values()]
      .map((g, i) => ({ g, i }))
      .filter(({ g }) => g.zone && free(g))
      .sort((a, b) => (b.g.priority ?? 0) - (a.g.priority ?? 0) || a.i - b.i);
    for (const { g } of zoned) {
      const z = g.zone(at);
      if (z !== false && z !== null && z !== undefined) return { g, arg: z === true ? undefined : z };
    }
    return null;
  }

  // ───────────────────────── the pointer ─────────────────────────
  const release = (e) => {
    try {
      env.svg.releasePointerCapture?.(e.pointerId);
    } catch {
      // a pointer the browser no longer knows: nothing to release
    }
  };
  const endHold = (e) => {
    const was = held;
    held = null;
    if (e) release(e);
    env.svg.classList?.remove('is-held');
    freeze(false);
    return was;
  };

  function down(e) {
    if (disposed || held || allLocked || !live()) return;
    if (e.button !== 0 || e.isPrimary === false) return;
    const u = unitsOf(e);
    const at = pointOf(u, e);
    flush();
    landGlides();
    const found = hit(e, at);
    if (!found) return;
    const { g, arg } = found;
    sound.frame();
    if (g.tapOn === 'down') {
      e.preventDefault?.();
      env.touch?.();
      sound.pick();
      focusId = g.id;
      g.tap?.(at, { id: g.id, arg, source: 'drag', down: at, hand: at, delta: [0, 0], moved: false });
      return;
    }
    const grip = g.start ? g.start(at, { id: g.id, arg, source: 'drag', down: at }) : {};
    if (grip === false || grip === null) return;
    const mode = grip?.offset ?? 'keep';
    const off = (mode === 'keep' || mode === 'relative') && grip?.at ? sub(grip.at, at) : [0, 0];
    held = {
      g,
      arg,
      pointerId: e.pointerId,
      down: at,
      last: at,
      moved: false,
      off,
      mode,
      replay: env.replaying(e),
      th: u ? thinner(u, env.tape.step) : null,
    };
    focusId = g.id;
    try {
      env.svg.setPointerCapture?.(e.pointerId);
    } catch {
      // a made-up pointer (a test, a replay outside the tape) cannot be captured: the release is heard on window too
    }
    e.preventDefault?.();
    env.touch?.();
    sound.pick();
    env.svg.classList?.add('is-held');
    freeze(true);
    if (mode === 'jump') g.move?.(at, infoOf(at, { jump: true }));
  }

  function move(e) {
    if (!held || e.pointerId !== held.pointerId) return;
    sound.frame();
    const u = unitsOf(e);
    const replay = held.replay || env.replaying(e);
    if (u && held.th && !replay) {
      if (!held.th.move(u)) return;
    }
    deliver(pointOf(u, e));
  }

  /** Live: the tail the tape will write before the release is delivered first. */
  const tail = (e) => {
    if (!held.th || held.replay || env.replaying(e)) return;
    const t = held.th.release();
    if (t) deliver(pointOf(t, e));
  };

  function up(e) {
    if (!held || e.pointerId !== held.pointerId) return;
    sound.frame();
    tail(e);
    if (!held) return;
    const at = pointOf(unitsOf(e), e);
    const h = endHold(e);
    if (!h.moved && h.mode !== 'jump') {
      h.g.tap?.(h.down, { id: h.g.id, arg: h.arg, source: 'drag', down: h.down, hand: h.down, delta: [0, 0], up: at });
      return;
    }
    const p = h.moved ? add(at, h.off) : h.down;
    h.g.end?.(p, {
      id: h.g.id,
      arg: h.arg,
      source: 'drag',
      down: h.down,
      hand: at,
      delta: sub(at, h.down),
      last: h.last,
      moved: h.moved,
      jump: h.mode === 'jump',
    });
  }

  function cancelEvent(e) {
    if (!held || e.pointerId !== held.pointerId) return;
    sound.frame();
    tail(e);
    if (!held) return;
    cancel(e);
  }

  /** The held gesture is cancelled on its last delivered point (never an event's coordinates). */
  function cancel(e = null) {
    if (!held) return false;
    const h = held;
    const info = {
      id: h.g.id,
      arg: h.arg,
      source: 'drag',
      down: h.down,
      hand: h.last,
      delta: sub(h.last, h.down),
      last: h.last,
      moved: h.moved,
      p: add(h.last, h.off),
    };
    endHold(e);
    h.g.cancel?.(info);
    return true;
  }

  env.on(env.svg, 'pointerdown', down);
  env.on(env.svg, 'pointermove', move);
  env.on(env.svg, 'pointerup', up);
  env.on(env.svg, 'pointercancel', cancelEvent);
  if (typeof window !== 'undefined') {
    env.on(window, 'pointerup', up);
    env.on(window, 'pointercancel', cancelEvent);
  }

  // ───────────────────────── glides ─────────────────────────
  function landGlides() {
    for (const g of [...glides.values()]) g.finish();
  }
  function glide(key, from, to, onStep, onDone = () => {}, o) {
    const k = key ?? `glide-${(glideNo += 1)}`;
    glides.get(k)?.finish();
    // `own` is filled after glideTo returns: a glide of ≤ 1 step ends INSIDE that call, before `handle` exists
    const own = { h: null, ended: false };
    const handle = glideTo(
      env,
      from,
      to,
      onStep,
      () => {
        own.ended = true;
        if (own.h && glides.get(k) === own.h) glides.delete(k);
        onDone();
      },
      o,
    );
    // a verb that cancels its glide frees the hand too (else busy() stays true for ever)
    own.h = {
      ...handle,
      cancel() {
        handle.cancel();
        if (glides.get(k) === own.h) glides.delete(k);
      },
    };
    if (!own.ended && handle.busy()) glides.set(k, own.h);
    return own.h;
  }

  // ───────────────────────── the rest of the hand ─────────────────────────
  function flush() {
    for (const g of registry.values()) g.flush?.();
    for (const fn of hooks.flush) fn();
  }

  const only = () => (registry.size === 1 ? [...registry.values()][0] : null);
  function routeKey(kind, e) {
    if (disposed) return false;
    // a RELEASE is always heard: a key held before the lock (or before the world ran) must stop its repeat
    if (kind === 'key' && (!live() || allLocked)) return false;
    sound.frame();
    if (kind === 'key') flush();
    for (const fn of hooks[kind]) if (fn(e) === true) return true;
    const g = registry.get(focusId) ?? only();
    if (!g || (kind === 'key' && locks.has(g.id))) return false;
    return g[kind]?.(e) === true;
  }

  function attrs(id, arg) {
    const g = registry.get(id);
    const a = { [`data-${P}-hand`]: arg === undefined ? id : `${id}:${arg}` };
    if (g?.role) a.role = g.role;
    if (g?.label) a['aria-label'] = g.label;
    const aria = g?.aria?.(arg) ?? {};
    for (const [k, v] of Object.entries(aria)) if (v !== undefined && v !== null) a[`aria-${k}`] = v;
    for (const fn of hooks.attrs) Object.assign(a, fn(id, arg, g) ?? {});
    if (locks.has(id) || allLocked) a['aria-disabled'] = 'true';
    return Object.entries(a)
      .map(([k, v]) => `${k}="${esc(v)}"`)
      .join(' ');
  }

  const hand = {
    env,
    prefix: P,
    sound,
    deadZone,
    label,
    register(g) {
      if (!g?.id || registry.has(g.id)) throw new Error(`gestures: un id unique est attendu (${g?.id})`);
      registry.set(g.id, g);
      return {
        id: g.id,
        remove() {
          if (held?.g === g) cancel();
          registry.delete(g.id);
          locks.delete(g.id);
          if (focusId === g.id) focusId = null;
        },
        lock(on = true) {
          if (on) {
            locks.add(g.id);
            if (held?.g === g) cancel();
          } else locks.delete(g.id);
        },
        locked: () => locks.has(g.id) || allLocked,
        focus: () => hand.focus(g.id),
        busy: () => held?.g === g || Boolean(g.busy?.()),
      };
    },
    gesture: (id) => registry.get(id) ?? null,
    gestures: () => [...registry.values()],
    key: (e) => routeKey('key', e),
    keyUp: (e) => routeKey('keyUp', e),
    update(dt) {
      if (disposed) return;
      for (const g of registry.values()) g.update?.(dt);
      for (const fn of hooks.update) fn(dt);
    },
    busy: () => Boolean(held) || glides.size > 0 || [...registry.values()].some((g) => g.busy?.()),
    held: () =>
      held ? { id: held.g.id, arg: held.arg, at: add(held.last, held.off), down: held.down, moved: held.moved } : null,
    cancel: () => cancel(),
    lockAll(on = true) {
      allLocked = Boolean(on);
      if (allLocked) cancel();
    },
    lockedAll: () => allLocked,
    focus(id) {
      focusId = id === null || registry.has(id) ? id : focusId;
      return focusId;
    },
    focused: () => focusId,
    attrs,
    flush,
    glide,
    announce: (text) => env.announce?.(text),
    paint() {
      for (const fn of hooks.paint) fn();
    },
    hook(name, fn) {
      if (!hooks[name]) throw new Error(`gestures: pas de crochet « ${name} »`);
      hooks[name].add(fn);
      return () => hooks[name].delete(fn);
    },
    dispose() {
      if (disposed) return;
      if (held) endHold(null);
      for (const g of glides.values()) g.cancel();
      glides.clear();
      disposed = true;
      registry.clear();
      for (const set of Object.values(hooks)) set.clear();
      env.dispose();
    },
  };
  return hand;
}
