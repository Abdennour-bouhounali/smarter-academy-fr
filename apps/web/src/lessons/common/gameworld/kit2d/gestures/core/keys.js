/**
 * KIT2D GESTURES — core/keys.js: THE KEYBOARD PATH OF EVERY GESTURE (GESTURE_LIBRARY_DESIGN.md §5.5, §3.2 C8, P3). A
 * student who never touches the mouse reaches every piece: Tab between the scene's pieces, arrows along the track (in
 * the direction the track goes ON SCREEN), Shift for a big step, Home / End for the bounds, Space to take or press,
 * Enter to lay, Escape to put back and leave, R / F to turn and flip, digits into the typed twin.
 *
 * Focus is INTERNAL: an id (and an item) in library state, never DOM focus — pieces are redrawn with innerHTML. It changes
 * only through recorded events (a press, Tab, an arrow, Escape), so a replay lands on the same focus. No held-key state
 * exists (C8, P3): one step per keydown, a repeat (`e.repeat`) is one more step, live and at replay alike; keyUp is
 * never needed.
 *
 *   ARROWS                                    { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
 *                                             (screen directions: the svg's y goes down)
 *   arrowDir(key, tangent = [1, 0]) → 1 | -1 | 0   direction-aware arrows: the arrow whose screen direction best matches
 *                                             the track's tangent INCREASES (↑ on a vertical ruler going up, ← and ↓ on
 *                                             a ray pointing down-left); the opposite decreases
 *   keyAction(e, { tangent, big = 10 }) → Action | null   the default keymap (§5.5), PURE:
 *        { act: 'step', dir, mult, arrow }   ← → ↑ ↓ (mult 1, or `big` with Shift) · PageUp / PageDown (mult `big`)
 *        { act: 'bound', to: 'min'|'max' }   Home / End
 *        { act: 'press' }                    Space            { act: 'enter' }   Enter
 *        { act: 'escape' }                   Escape           { act: 'tab', dir } Tab / Shift+Tab
 *        { act: 'turn', dir }                R (+1) / Shift+R (−1)              { act: 'flip' }   F
 *        { act: 'digit', n, ch }             0–9              { act: 'type', ch }  , . − - /
 *        { act: 'remove' }                   Delete / Backspace
 *        null                                any other key, and every key with Ctrl, Alt or Meta (the browser's)
 *   isTyping(e) → bool                        the key comes from an input, a textarea, a select or contenteditable
 *   hopTarget(from, targets, arrow, { skip }) → index | −1   the next target IN THAT DIRECTION for a carried piece
 *                                             (Space → hop → Enter, §6): targets [[x, y]] or [{ centre | c }]
 *   valueKeys(target, o) → key(e) → bool      the default keymap for a value gesture over a dial-like object:
 *        target { nudge(k, source), toBounds('min'|'max', source)?, get?(), tangent?(v) } (tangent read at get())   o { big, onPress, onEnter, onTurn,
 *        onFlip, onRemove, onDigit(n) → bool, keys: { <key>: (e) → bool } (the verb's overrides, read first) }
 *   typeInto(field, ch) → field               writes `ch` at the end of the twin field and gives it the DOM focus
 *   attachKeys(hand) → Keys                   the focus model on a session (hook 'key'):
 *        Keys = { focusables() → [{ id, arg }], item() → { id, arg } | null, focus(id, arg?), next(dir) → bool,
 *                 dispose() }
 *
 * A gesture's side of the contract (all optional): `items?() → [arg]` (the pieces Tab visits inside it, in order; without
 * it the gesture is one stop), `focusable?: false | () → bool`, `twinField?() → input | null` and
 * `twinTyped?(text)` (the twin of S4a: a digit typed outside the field is written into it, then the twin settles it as if
 * he had typed it there), `ownDigits: true` (1–9 are its own: bins, options — then digits go to its `key(e)`).
 *
 * The hook (attachKeys) decides, in order:
 *   1. A key from a field (isTyping) or a key outside the keymap: not ours (false) — world2d already keeps typed keys
 *      from the scene (world2d.js:1455).
 *   2. Tab / Shift+Tab: only while a scene piece is focused, cycles the focusables (wrapping); with nothing focused it is
 *      the page's (false), so Tab is never trapped in the scene.
 *   3. Escape: offered to the focused gesture first (a carried piece glides back: its `key(e)` returns true); else a held
 *      piece is cancelled; else the focus leaves the scene (true), so the next Tab is the page's.
 *   4. Nothing focused and two or more focusables: the first arrow, Space or Enter only ENTERS the scene (focuses the
 *      first focusable) and does nothing else. With one focusable the session's « one gesture only » rule applies: the
 *      arrows act at once (§5.5).
 *   5. A digit or , − / on a gesture with `twinField()` (and without `ownDigits`, and not locked): written into the
 *      twin, true.
 *   6. Nothing focused and ONE focusable gesture among several registered (the others `focusable: false`): its `key(e)`
 *      gets the key here, since the session's « only gesture » counts every registered one (review S4b).
 *   7. Everything else goes on to the session's routing (the focused gesture's `key(e)`, else the only gesture's).
 * A LOCKED gesture (reg.lock) is never offered a key by the hook (Escape, digits, step 6): the session keeps its lock
 * to itself, the hook reads it from the gesture's `aria-disabled` attribute (`lockedIn`).
 *
 * Choices (spec silent):
 * - Tab with nothing focused is the PAGE's (strict reading of « only while a scene piece is focused »); the scene is
 *   entered by a press, or by the first arrow / Space / Enter (step 4). This never traps the dock's fields behind Tab.
 * - Locked gestures stay in the Tab order unless their `focusable` says no: the session refuses their keys, the hook
 *   offers them none (`lockedIn`), and the focus ring still shows where he is.
 * - An arrow perpendicular to the track (↑ on a horizontal ruler, → on a vertical one): ↑ and → increase, ↓ and ←
 *   decrease (the ARIA slider's convention). A diagonal tie is decided by the sign of the dot product, never by a clock.
 * - Shift+R turns by −1 (the other sense); R alone +1, the classroom's counter-clockwise when the verb counts so.
 * - hopTarget scores a target by its distance along the arrow plus TWICE its distance across it; targets behind or
 *   level (along ≤ EPS) are not candidates; a tie goes to the first listed; no candidate → −1 (the piece stays: a hop
 *   never wraps round the scene).
 * - A key from a field is refused by the hook AND by `valueKeys`; the session (S3) still offers a refused key to the
 *   focused gesture's own `key(e)`, so a verb that writes its own key handler checks `isTyping(e)` first (world2d
 *   already keeps such keys from the scene, world2d.js:1455; S5's `hand.place` may filter them before the session).
 * - Digits typed into the twin: `typeInto` APPENDS the character (the field's caret is not known without DOM focus) and
 *   moves the caret to the end. Nothing is dispatched (C7): the twin is told through `twinTyped(text)`.
 */
import { EPS, dot } from '../geom/vec';

export const ARROWS = Object.freeze({
  ArrowRight: [1, 0],
  ArrowLeft: [-1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
});

/** The arrow keys' sense on a track whose screen tangent is `tangent`: +1 increases, −1 decreases. */
export function arrowDir(key, tangent = [1, 0]) {
  const a = ARROWS[key];
  if (!a) return 0;
  const d = dot(a, tangent);
  if (d > EPS) return 1;
  if (d < -EPS) return -1;
  // perpendicular: ↑ and → increase, ↓ and ← decrease
  return key === 'ArrowUp' || key === 'ArrowRight' ? 1 : -1;
}

const TYPE_CHARS = new Set([',', '.', '-', '−', '/']);

/** The default keymap (§5.5) as an action, or null when the key is not the library's. PURE. */
export function keyAction(e, { tangent = [1, 0], big = 10 } = {}) {
  if (!e || e.ctrlKey || e.altKey || e.metaKey) return null;
  const k = e.key;
  if (ARROWS[k]) return { act: 'step', dir: arrowDir(k, tangent), mult: e.shiftKey ? big : 1, arrow: ARROWS[k] };
  switch (k) {
    case 'PageUp':
      return { act: 'step', dir: 1, mult: big, arrow: null };
    case 'PageDown':
      return { act: 'step', dir: -1, mult: big, arrow: null };
    case 'Home':
      return { act: 'bound', to: 'min' };
    case 'End':
      return { act: 'bound', to: 'max' };
    case ' ':
    case 'Spacebar':
      return { act: 'press' };
    case 'Enter':
      return { act: 'enter' };
    case 'Escape':
    case 'Esc':
      return { act: 'escape' };
    case 'Tab':
      return { act: 'tab', dir: e.shiftKey ? -1 : 1 };
    case 'Delete':
    case 'Backspace':
      return { act: 'remove' };
    case 'r':
    case 'R':
      return { act: 'turn', dir: e.shiftKey ? -1 : 1 };
    case 'f':
    case 'F':
      return { act: 'flip' };
    default:
      break;
  }
  if (typeof k === 'string' && k.length === 1) {
    if (k >= '0' && k <= '9') return { act: 'digit', n: k.charCodeAt(0) - 48, ch: k };
    if (TYPE_CHARS.has(k)) return { act: 'type', ch: k };
  }
  return null;
}

/** The key comes from a field he is typing in. */
export function isTyping(e) {
  const t = e?.target;
  if (!t) return false;
  if (t.isContentEditable) return true;
  const tag = String(t.tagName ?? '').toUpperCase();
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

const centreOf = (t) => (Array.isArray(t) ? t : (t?.centre ?? t?.c ?? t?.region?.centre ?? null));

/** The next target in the arrow's direction from `from`: its index, or −1. PURE. */
export function hopTarget(from, targets, arrow, { skip = () => false } = {}) {
  if (!arrow) return -1;
  let best = -1;
  let score = Infinity;
  targets.forEach((t, i) => {
    const c = centreOf(t);
    if (!c || skip(t, i)) return;
    const v = [c[0] - from[0], c[1] - from[1]];
    const along = dot(v, arrow);
    if (along <= EPS) return;
    const across = Math.abs(v[0] * arrow[1] - v[1] * arrow[0]);
    const s = along + 2 * across;
    if (s < score - EPS) {
      score = s;
      best = i;
    }
  });
  return best;
}

/** The default keymap of a value gesture over a dial-like target. */
export function valueKeys(target, o = {}) {
  const { big = 10, keys: own = {} } = o;
  return (e) => {
    if (isTyping(e)) return false;
    if (own[e.key] && own[e.key](e) === true) return true;
    // a track's tangent depends on WHERE the value is (an angle's circle): it is read at the value now
    const a = keyAction(e, { tangent: target.tangent?.(target.get?.()) ?? [1, 0], big });
    if (!a) return false;
    switch (a.act) {
      case 'step':
        target.nudge(a.dir * a.mult, 'key');
        return true;
      case 'bound':
        if (!target.toBounds) return false;
        target.toBounds(a.to, 'key');
        return true;
      case 'press':
        return o.onPress ? o.onPress(e) !== false : false;
      case 'enter':
        return o.onEnter ? o.onEnter(e) !== false : false;
      case 'turn':
        return o.onTurn ? o.onTurn(a.dir, e) !== false : false;
      case 'flip':
        return o.onFlip ? o.onFlip(e) !== false : false;
      case 'remove':
        return o.onRemove ? o.onRemove(e) !== false : false;
      case 'digit':
        return o.onDigit ? o.onDigit(a.n, e) === true : false;
      default:
        return false;
    }
  };
}

/** Writes `ch` at the end of the field and gives it the focus (the place prevents the browser's own insert). */
export function typeInto(field, ch) {
  if (!field) return field;
  const text = `${field.value ?? ''}${ch}`;
  field.value = text;
  try {
    field.focus?.({ preventScroll: true });
    field.setSelectionRange?.(text.length, text.length);
  } catch {
    // a field type without a caret (number inputs): the value is written all the same
  }
  return field;
}

/**
 * A gesture locked by its Reg (`reg.lock`): the session keeps that state to itself, but writes it into the gesture's
 * attributes (`aria-disabled`), which is how the hook reads it (`hand.locked(id)` when a later session offers it).
 */
const lockedIn = (hand, id) =>
  typeof hand.locked === 'function'
    ? hand.locked(id) === true
    : hand.lockedAll?.() === true || /\baria-disabled="true"/.test(hand.attrs?.(id) ?? '');

const canFocus = (g) => (typeof g.focusable === 'function' ? g.focusable() !== false : g.focusable !== false);

/** The focus model of a session: Tab, Escape, the entry into the scene, digits into the twin. */
export function attachKeys(hand) {
  let mine = { id: null, arg: undefined };

  const focusables = () => {
    const out = [];
    for (const g of hand.gestures()) {
      if (!canFocus(g)) continue;
      const items = g.items?.();
      if (Array.isArray(items) && items.length) items.forEach((a) => out.push({ id: g.id, arg: a }));
      else if (!Array.isArray(items)) out.push({ id: g.id, arg: undefined });
    }
    return out;
  };
  const item = () => {
    const id = hand.focused();
    if (id === null || id === undefined) return null;
    // a press (session.js) may have focused another gesture since: its item is then unknown
    return { id, arg: mine.id === id ? mine.arg : undefined };
  };
  const focus = (id, a) => {
    hand.focus(id);
    mine = { id: hand.focused(), arg: hand.focused() === id ? a : undefined };
    hand.paint();
    return item();
  };
  const next = (dir = 1) => {
    const list = focusables();
    if (!list.length) return false;
    const cur = item();
    let i = cur ? list.findIndex((f) => f.id === cur.id && f.arg === cur.arg) : -1;
    if (i < 0 && cur) i = list.findIndex((f) => f.id === cur.id);
    const j = i < 0 ? (dir > 0 ? 0 : list.length - 1) : (i + dir + list.length) % list.length;
    focus(list[j].id, list[j].arg);
    return true;
  };

  const onKey = (e) => {
    if (isTyping(e)) return false;
    const a = keyAction(e);
    if (!a) return false;
    const cur = item();
    const g = cur ? hand.gesture(cur.id) : null;

    if (a.act === 'tab') return cur ? next(a.dir) : false;

    if (a.act === 'escape') {
      if (g && !lockedIn(hand, g.id) && g.key?.(e) === true) return true;
      if (hand.held()) return hand.cancel();
      if (cur) {
        focus(null);
        return true;
      }
      return false;
    }

    const list = focusables();
    if (!cur && list.length >= 2 && (a.act === 'step' || a.act === 'press' || a.act === 'enter')) {
      focus(list[0].id, list[0].arg);
      return true;
    }

    if (a.act === 'digit' || a.act === 'type') {
      const t = g ?? (list.length === 1 ? hand.gesture(list[0].id) : null);
      if (!t || t.ownDigits || lockedIn(hand, t.id)) return false;
      const field = t.twinField?.();
      if (!field) return false;
      typeInto(field, a.ch);
      t.twinTyped?.(field.value);
      return true;
    }

    // « one gesture only: the arrows act at once » counts the FOCUSABLE gestures: beside a non-focusable one the session
    // has no `only()` gesture, so the one focusable gesture is given the key here (the session would drop it)
    if (!cur && list.length === 1 && hand.gestures().length > 1) {
      const t = hand.gesture(list[0].id);
      if (!t || lockedIn(hand, t.id)) return false;
      return t.key?.(e) === true;
    }
    return false;
  };

  const off = hand.hook('key', onKey);
  // a press focuses a gesture (session.js), not an item: a verb that knows the item under the hand calls focus(id, arg)
  return { focusables, item, focus, next, dispose: off };
}
