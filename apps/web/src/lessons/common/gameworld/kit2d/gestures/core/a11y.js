/**
 * KIT2D GESTURES — core/a11y.js: WHAT A SCREEN READER HEARS (GESTURE_LIBRARY_DESIGN.md §5.9 « a11y », §3.2 C5). Every
 * piece the world draws gets, through `h.attrs(id)`, a role and aria-value attributes in FRENCH (« 45 degrés, sens
 * inverse des aiguilles »); the scene's ONE live text (world2d's, outside the stage and the modal: in no tape path) is
 * written on COMMIT only, never on every move. The library changes attributes, never the structure of a node.
 *
 *   valueText(v, { kind, unit, digits = 2, format, exact }) → string     the French reading of a value, PURE:
 *        kind 'number' (default)  « 12,5 cm »                     unit: a string, or [singular, plural]
 *        kind 'angle'             « 45 degrés, sens inverse des aiguilles » (v > 0, the classroom's sense),
 *                                 « 30 degrés, sens des aiguilles » (v < 0), « 0 degré »
 *        kind 'percent'           « 25 % »
 *        kind 'fraction'          « 3 sur 4 » (from `exact` { n, d } when given, else the number)
 *        kind 'count'             « 1 cube », « 3 cubes » (unit [singular, plural])
 *        `format(v)` wins over all of them (the world's own words)
 *   plural(v, [one, many]) → string                     French plural: the singular below 2 in size (« 1,5 litre »)
 *   sliderAria({ value, min, max, text }) → { valuenow, valuemin, valuemax, valuetext }   for a gesture's `aria(arg)`
 *   ROLES                                               a verb's family → its default role
 *                                                       { value: 'slider', press: 'button', piece: 'button',
 *                                                         toggle: 'switch', choice: 'radio', cell: 'gridcell' }
 *   attachA11y(hand, { focus }) → A11y                  on a session (hook 'attrs'):
 *        adds, to `h.attrs(id, arg)`: the default role of the gesture's `family` (when it gives no `role`),
 *        `aria-pressed` / `aria-checked` from its `pressed?(arg)` / `checked?(arg)`, `aria-roledescription` from its
 *        `roleText`, and `data-<P>-focus="true"` on the focused piece (the world's CSS draws the focus ring on its own
 *        node, or lets the overlay draw it)
 *        A11y = { commit(text), say(id, v, o), valueText, dispose() }
 *          commit(text)       the live text, written once per commit (the world or a verb calls it on onCommit)
 *          say(id, v, o)      « <label du geste> : <valueText(v, o)> » through commit
 *
 * Choices (spec silent):
 * - The live text is the WORLD's node (`env.announce`, ctx.announce of S0): a11y never creates a node. The same sentence
 *   twice in a row is written again (a student who sets 45° twice hears it twice): no dedupe, no clock.
 * - `aria-valuetext` is the gesture's (its `aria(arg)` through the session); this module supplies the words, it does not
 *   guess a gesture's value.
 * - The angle's sense words follow support.js: a positive angle is counter-clockwise ON SCREEN (« sens inverse des
 *   aiguilles »). A verb that counts the other way passes `format`.
 * - Numbers are written by kit2d's `fr` (comma, narrow space, the true minus « − »), `digits` decimals at most; the
 *   plural and the angle's sense are decided on that WRITTEN value (« 2 degrés » for 1,999; « 0 degré » for −0,001).
 * - `focus` (optional) → { id, arg } | null: the focused piece (attachKeys' `item`); without it, `h.focused()` marks
 *   every piece of the focused gesture.
 */
import { fr } from '../../num';

export const ROLES = Object.freeze({
  value: 'slider',
  press: 'button',
  piece: 'button',
  toggle: 'switch',
  choice: 'radio',
  cell: 'gridcell',
});

/** The French plural: the singular below 2 in size. */
export function plural(v, unit) {
  if (!Array.isArray(unit)) return unit ?? '';
  const [one, many] = unit;
  return Math.abs(v) >= 2 ? (many ?? `${one}s`) : one;
}

const withUnit = (text, unit, v) => {
  const u = plural(v, unit);
  return u ? `${text} ${u}` : text;
};

/** The French reading of a value. PURE. */
export function valueText(v, { kind = 'number', unit, digits = 2, format, exact } = {}) {
  if (format) return String(format(v));
  if (v === null || v === undefined || (typeof v === 'number' && !Number.isFinite(v))) return 'aucune valeur';
  // the words follow the number he HEARS: 1,999 written « 2 » takes the plural, −0,001 written « 0 » has no sense
  const w = Math.round(v * 10 ** digits) / 10 ** digits + 0;
  switch (kind) {
    case 'angle': {
      const a = Math.abs(w);
      const base = `${fr(a, digits)} ${a >= 2 ? 'degrés' : 'degré'}`;
      if (w > 0) return `${base}, sens inverse des aiguilles`;
      if (w < 0) return `${base}, sens des aiguilles`;
      return base;
    }
    case 'percent':
      return `${fr(v, digits)} %`;
    case 'fraction': {
      if (exact && Number.isFinite(exact.n) && Number.isFinite(exact.d)) {
        if (exact.d === 1) return fr(exact.n, 0);
        return `${fr(exact.n, 0)} sur ${fr(exact.d, 0)}`;
      }
      return fr(v, digits);
    }
    case 'count':
      return withUnit(fr(w, digits), unit, w);
    default:
      return withUnit(fr(w, digits), unit, w);
  }
}

/** The aria-value attributes of a slider-like piece (for a gesture's `aria(arg)`). */
export function sliderAria({ value, min, max, text } = {}) {
  const read = (b) => (typeof b === 'function' ? b() : b);
  const lo = read(min);
  const hi = read(max);
  return {
    valuenow: Number.isFinite(value) ? value : undefined,
    valuemin: Number.isFinite(lo) ? lo : undefined,
    valuemax: Number.isFinite(hi) ? hi : undefined,
    valuetext: text,
  };
}

/** The a11y layer of a session: roles, pressed / checked, the focus mark, and the live text on commit. */
export function attachA11y(hand, { focus } = {}) {
  const P = hand.prefix ?? 'k2';
  const focusedHere = (id, arg) => {
    const f = focus ? focus() : hand.focused() !== null ? { id: hand.focused(), arg: undefined } : null;
    if (!f || f.id !== id) return false;
    if (!focus) return true;
    return f.arg === undefined ? arg === undefined : String(f.arg) === String(arg);
  };
  const off = hand.hook('attrs', (id, arg, g) => {
    const out = {};
    if (!g) return out;
    if (!g.role && ROLES[g.family]) out.role = ROLES[g.family];
    if (g.roleText) out['aria-roledescription'] = g.roleText;
    const pressed = g.pressed?.(arg);
    if (pressed !== undefined && pressed !== null) out['aria-pressed'] = pressed ? 'true' : 'false';
    const checked = g.checked?.(arg);
    if (checked !== undefined && checked !== null) out['aria-checked'] = checked ? 'true' : 'false';
    if (focusedHere(id, arg)) out[`data-${P}-focus`] = 'true';
    return out;
  });
  const commit = (text) => {
    if (text === null || text === undefined || text === '') return;
    hand.announce(String(text));
  };
  return {
    commit,
    say(id, v, o = {}) {
      const g = hand.gesture(id);
      const label = o.label ?? g?.label;
      const text = valueText(v, o);
      commit(label ? `${label} : ${text}` : text);
    },
    valueText,
    dispose: off,
  };
}
