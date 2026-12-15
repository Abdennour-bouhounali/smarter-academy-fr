/**
 * KIT2D GESTURES — core/twin.js: THE TYPED TWIN (GESTURE_LIBRARY_DESIGN.md §5.6, P2; founder, 2026-12-05: a number he
 * sets is TYPED). A field bound both ways to a dial: what he types moves the piece, what he drags writes the field.
 *
 *   twin(env, dial, field, { parse = 'number' | 'whole' | 'signed' | 'fraction' | 'sci' | 'angle' | 'pair' | fn,
 *                            min, max, digits, unit, settleMs = 700, rule?, preview = true, hand?, onCommit?,
 *                            write = true })
 *     → { flush() → bool, pending() → bool, receive(ch) → bool, write(v), text(), dispose(), field, input }
 *
 *   field      a console field (`ctx.field(…)`: { node, input, … }) or a bare <input>
 *   parse      a kind of geom/parse `typed`, or fn(text) → { ok: true, v } | { ok: false, rule }
 *   min / max  the field's bounds (default: the dial's bounds now), `digits` the decimals allowed
 *   rule       the sentence said when the text is not a value (default: parse's rule of the kind and bounds) — the RULE
 *              of the field, never the expected value (§2)
 *   preview    true: a valid text moves the piece when he pauses (`settleMs`); false: only Enter / leaving the field
 *   hand       the session (createHand): the twin hooks its 'flush', so every press, key or step commits pending text
 *   onCommit   (v, info) after a typed value reached the dial
 *   write      false: an empty field is not filled with the dial's value when the twin is made
 *   unit       not drawn here (the field shows its own unit); kept in the options for the world's field
 *
 * How it goes (§5.6):
 * - Each `input` event (recorded by the tape with the full value, `i` token) bumps a generation and plans a settle
 *   through env.later (taped, replayed in order). The settle runs only if it is still the latest; a valid value goes to
 *   dial.set(v, 'typed').
 * - Invalid text keeps HIS text: the field (its node) gets `is-no`, and the rule is said ONCE per generation (env.say,
 *   neutral tone ''). Never the answer, never `bad`.
 * - The dial writes its value into the field on every change from another source — unless the field holds pending
 *   text: that text is flushed first by the next press (hand flush hook), key, Enter or `change`.
 * - Enter (keydown in the field) and `change` settle at once.
 * - receive(ch): keys.js (« 0–9 , − / go to the twin field », §5.5) hands a character over: it is appended to the
 *   field, the field is focused, and it counts as an input.
 *
 * Choices (spec silent):
 * - A typed value the dial snaps or clamps (152 on a ruler of 5) is NOT written back while the text is his: the field
 *   keeps what he typed until the dial changes again by another source; `twin.text()` tells what the dial holds.
 * - A settle whose text is empty does nothing (no rule said, nothing moved): an empty field is not a mistake yet.
 * - `is-no` leaves on the next valid settle and on a write from the dial.
 * - A locked dial disables the input (watched), and a settle on a locked dial changes nothing.
 * - console's `ctx.field` strips « / ; ( ) » as he types: a fraction, sci or pair twin needs a field of its own
 *   (ask.js makes such boxes).
 * - No `setTimeout`: the settle is a taped `env.later` step; a stale one runs as a no-op (the tape counts it).
 */
import { typed } from '../geom/parse';
import { generation } from './timing';

const KINDS = ['number', 'whole', 'signed', 'fraction', 'sci', 'angle', 'pair'];

/** fn(text) → { ok, v } | { ok: false, rule } for a kind or a function. */
export function parserOf(parse = 'number', o = {}) {
  if (typeof parse === 'function') return parse;
  if (!KINDS.includes(parse)) throw new Error(`twin: genre inconnu (${parse})`);
  return (s) => typed(s, parse, o);
}

export function twin(env, d, field, o = {}) {
  const { parse = 'number', digits, settleMs = 700, preview = true, hand, onCommit } = o;
  const input = field?.input ?? field;
  const node = field?.node ?? input;
  if (!input) throw new Error('twin: un champ est attendu');
  const gen = generation();
  const offs = [];
  let pending = false;
  let saidIn = -1; // the generation whose rule was already said

  const bounds = () => {
    const [lo, hi] = d.bounds();
    return {
      min: o.min ?? (Number.isFinite(lo) ? lo : undefined),
      max: o.max ?? (Number.isFinite(hi) ? hi : undefined),
      digits,
    };
  };
  const read = (s) => parserOf(parse, bounds())(s);
  const mark = (no) => node.classList?.toggle('is-no', Boolean(no));

  /** The text now becomes a value, or its rule is said once for this generation. */
  function settle(mine) {
    pending = false;
    const text = String(input.value ?? '');
    if (!text.trim()) return false;
    const r = read(text);
    if (!r?.ok) {
      mark(true);
      if (saidIn !== mine) {
        saidIn = mine;
        const rule = o.rule ?? r?.rule;
        if (rule) env.say?.(rule, '');
      }
      return false;
    }
    mark(false);
    if (d.locked()) return false;
    d.set(r.v, 'typed');
    const info = { source: 'typed', text, parsed: r };
    onCommit?.(d.get(), info);
    return true;
  }

  const onInput = () => {
    pending = true;
    const mine = gen.bump();
    if (!preview) return;
    env.later(() => {
      if (gen.alive(mine) && pending) settle(mine);
    }, settleMs);
  };
  const flush = () => {
    if (!pending) return false;
    return settle(gen.current());
  };

  offs.push(env.on(input, 'input', onInput));
  offs.push(env.on(input, 'change', flush));
  offs.push(
    env.on(input, 'keydown', (e) => {
      if (e.key === 'Enter') flush();
    }),
  );

  /** The dial's value into the field (not while his text is pending). */
  const write = (v = d.get()) => {
    if (pending) return false;
    input.value = d.text(v);
    node.classList?.toggle('has-value', input.value.trim() !== '');
    mark(false);
    return true;
  };
  const paintLock = () => {
    input.disabled = d.locked();
  };
  offs.push(
    d.watch((v, info) => {
      if (info.source === 'lock') paintLock();
      else if (info.source !== 'typed') write(v);
    }),
  );
  if (hand?.hook) offs.push(hand.hook('flush', flush));
  // the dial's own flush (a stepper bound to it presses through dial.flush, P2)
  if (typeof d.onFlush === 'function') offs.push(d.onFlush(flush));
  paintLock();
  if (o.write !== false && !String(input.value ?? '').trim()) write();

  return {
    field,
    input,
    flush,
    write,
    pending: () => pending,
    text: () => d.text(),
    receive(ch) {
      if (input.disabled) return false;
      input.value = `${input.value ?? ''}${ch}`;
      input.focus?.();
      onInput();
      return true;
    },
    dispose() {
      gen.bump();
      pending = false;
      offs.splice(0).forEach((off) => off?.());
    },
  };
}
