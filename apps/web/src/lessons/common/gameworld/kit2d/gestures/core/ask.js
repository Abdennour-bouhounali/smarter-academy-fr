/**
 * KIT2D GESTURES — core/ask.js: A TYPED ANSWER OF ONE OR SEVERAL BOXES (GESTURE_LIBRARY_DESIGN.md §5.6 « ask »). It
 * replaces the hand-rolled askNumber / signedField / askNumbers / askFraction / askDivision / panneau q-r of the worlds;
 * `placeKit.askNumber` is re-based on it in S5 with its signature kept (`askNumber` below).
 *
 *   ask(env, { fields: [{ id, label?, before?, after?, unit?, parse = 'number', min?, max?, digits?, size? }],
 *              layout = 'row' | 'fraction' | 'div' | 'pair' | 'between', middle?,   // 'between': the text between
 *              judge(values, tries, parsed) → true | { say, family, wrong: [fieldIds], reset: bool | [fieldIds], next },
 *              ev?: [key, expected], key?, form?, record?, go = 'Valider ✓', id, tex?, sounds?, invalidSay?,
 *              invalidTone = '', wrongSay?, beforeJudge?(), autofocus = true }, done)
 *     → { node, go, fields: [{ id, node, input }], check() → verdict | null, values() → parsed | null, lock(on),
 *         focus(i = 0), dispose() }
 *   done(values, firstTry)   when judge says true; `values` is { [id]: v } (one field: its value alone)
 *   askNumber(env, sh, o, done)   placeKit.askNumber's options and contract on `ask`, one field (S5's re-base): the
 *                                 dock gets the question card, `o.above`, the field and the button
 *
 * How it goes:
 * - Enter in a box goes to the next box; Enter in the last box (or the button) judges (scienceStand's Enter in box 1
 *   did nothing: fixed here).
 * - Before judging, every box is read with geom/parse `typed` (its kind, bounds, decimals): a box he cannot be judged
 *   on gets `is-no`, the RULE of the first such box is said (env.say, neutral tone), the `invalid` sound plays, and
 *   the try is not counted.
 * - judge(values, tries): `true` → every box `is-ok`, all locked, the `ok` sound, done(). A refusal → the boxes named
 *   in `wrong` (all of them when absent) get `is-no`, the others `is-ok` — each box is marked on its own; the world's
 *   sentence `say` is said (tone 'bad': the world's words, never the library's); HIS text stays unless `reset` names
 *   the boxes to empty; `next: true` locks the ask (a prediction: the world deals a new case).
 * - Evidence and learning (the place's ctx, passed as `record` or found on env): on the FIRST try,
 *   record.evidence(true, ev[0], ev[1], value); a first-try success with key and form → record.learn.ok(key, form);
 *   a refusal with a family → record.learn.miss(family, {}).
 *
 * Choices (spec silent):
 * - The boxes are made here (not by ctx.field): console's field strips « / ; ( ) » and the kinds fraction, sci and
 *   pair need them. Each box keeps console's look and names: `<P>-field`, `data-<P>-input="<id>"`, the hint
 *   « ⌨ tape le nombre ». Each box filters what can be typed by its kind (digits, comma, minus… and the kind's own
 *   signs), never more.
 * - Sounds: `sounds = { ok: 'good', wrong: 'bump', invalid: 'bump' }` from env.sfx; askNumber keeps `bad` for a wrong
 *   answer and a non-number as place.js does today (§12, §13 decision 7: the founder decides).
 * - The layouts only place the boxes and their signs: 'row' side by side; 'fraction' numerator over a bar over
 *   denominator; 'div' « a ÷ b »; 'pair' « ( a ; b ) »; 'between' « a < middle < b ». A layout of two boxes refuses
 *   another count.
 * - The first box is focused through env.later(…, 60), as console's field does (a taped step).
 * - Nothing here uses a clock or chance; the button is heard on `click` (a `k` token the tape replays) — the library
 *   never calls `.click()` itself (C7).
 */
import { KIT_SAY } from '../../feedback';
import { typed } from '../geom/parse';

const TWO = new Set(['fraction', 'div', 'pair', 'between']);
const LAYOUTS = new Set(['row', ...TWO]);

/** What may be typed in a box of this kind (everything else is dropped as he types). */
const ALLOWED = {
  number: /[^\d,.\s\-−]/g,
  whole: /[^\d\s]/g,
  signed: /[^\d\s\-−+]/g,
  fraction: /[^\d\s\-−/]/g,
  sci: /[^\d,.\s\-−+×xX*·^()eE⁰¹²³⁴⁵⁶⁷⁸⁹⁻]/g,
  angle: /[^\d,.\s°\-−]/g,
  pair: /[^\d,.\s\-−;()]/g,
};
const INPUTMODE = {
  number: 'decimal',
  whole: 'numeric',
  signed: 'text',
  fraction: 'text',
  sci: 'text',
  angle: 'decimal',
  pair: 'text',
};

/** The value of a box, read by its kind. */
export function readBox(text, f) {
  const kind = typeof f.parse === 'function' ? null : (f.parse ?? 'number');
  if (!kind) return f.parse(text);
  return typed(text, kind, { min: f.min, max: f.max, digits: f.digits });
}

export function ask(env, o, done = () => {}) {
  const P = env.prefix ?? 'k2';
  const doc = env.svg?.ownerDocument ?? globalThis.document;
  const tex = o.tex ?? env.tex ?? ((s) => s);
  const layout = o.layout ?? 'row';
  const specs = o.fields ?? [];
  if (!LAYOUTS.has(layout)) throw new Error(`ask: disposition inconnue (${layout})`);
  if (!specs.length) throw new Error('ask: une case au moins');
  if (TWO.has(layout) && specs.length !== 2) throw new Error(`ask: la disposition ${layout} prend deux cases`);
  const record = o.record ?? env;
  const sounds = { ok: 'good', wrong: 'bump', invalid: 'bump', ...(o.sounds ?? {}) };
  const play = (k) => {
    const name = sounds[k];
    const fn = typeof name === 'function' ? name : env.sfx?.[name];
    fn?.();
  };
  const offs = [];
  const on = (t, type, fn) => offs.push(env.on(t, type, fn));

  const make = (tag, cls, attrs = {}) => {
    const n = doc.createElement(tag);
    if (cls) n.setAttribute('class', cls);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    return n;
  };
  const texSpan = (cls, s) => {
    const n = make('span', cls);
    n.innerHTML = tex(s);
    return n;
  };
  const sign = (s) => texSpan(`${P}-ask__sign`, s);

  // ───────────────────────── the boxes ─────────────────────────
  const boxes = specs.map((f) => {
    const kind = typeof f.parse === 'function' ? 'text' : (f.parse ?? 'number');
    const node = make('label', `${P}-field k2-field ${P}-ask__box`, { [`data-${P}-field`]: f.id });
    if (f.label) node.appendChild(texSpan(`${P}-field__label`, f.label));
    const row = make('span', `${P}-field__row`);
    if (f.before) row.appendChild(texSpan(`${P}-field__before`, f.before));
    const input = make('input', '', {
      inputmode: INPUTMODE[kind] ?? 'text',
      autocomplete: 'off',
      spellcheck: 'false',
      maxlength: String(f.size ?? (kind === 'sci' || kind === 'pair' ? 16 : 9)),
      [`data-${P}-input`]: f.id,
    });
    row.appendChild(input);
    if (f.after) row.appendChild(texSpan(`${P}-field__after`, f.after));
    if (f.unit) row.appendChild(texSpan(`${P}-field__unit`, f.unit));
    node.appendChild(row);
    const hint = make('span', `${P}-field__hint`);
    hint.textContent = '⌨ tape le nombre';
    node.appendChild(hint);
    const drop = ALLOWED[kind];
    on(input, 'input', () => {
      if (drop) {
        const clean = String(input.value ?? '').replace(drop, '');
        if (clean !== input.value) input.value = clean;
      }
      node.classList?.toggle('has-value', String(input.value ?? '').trim() !== '');
    });
    return { id: f.id, f, node, input };
  });

  // ───────────────────────── the layout ─────────────────────────
  const node = make('div', `${P}-ask k2-ask ${P}-ask--${layout}`, { [`data-${P}-ask`]: o.id ?? specs[0].id });
  const [a, b] = boxes;
  if (layout === 'row') boxes.forEach((x) => node.appendChild(x.node));
  else if (layout === 'fraction') {
    const fr = make('span', `${P}-ask__frac`);
    fr.appendChild(a.node);
    fr.appendChild(make('span', `${P}-ask__bar`));
    fr.appendChild(b.node);
    node.appendChild(fr);
  } else if (layout === 'div') node.append(a.node, sign('$\\div$'), b.node);
  else if (layout === 'pair') node.append(sign('('), a.node, sign(';'), b.node, sign(')'));
  else node.append(a.node, sign('$<$'), texSpan(`${P}-ask__middle`, o.middle ?? '$x$'), sign('$<$'), b.node);

  const go =
    typeof env.button === 'function'
      ? env.button(o.go ?? 'Valider ✓', `${o.id ?? specs[0].id}-ok`, 'k2-btn--go')
      : (() => {
          const btn = make('button', `${P}-btn k2-btn--go`, {
            type: 'button',
            [`data-${P}-btn`]: `${o.id ?? specs[0].id}-ok`,
          });
          btn.innerHTML = tex(o.go ?? 'Valider ✓');
          return btn;
        })();

  // ───────────────────────── judging ─────────────────────────
  let tries = 0;
  let locked = false;
  const mark = (x, ok) => {
    x.node.classList?.toggle('is-ok', ok === true);
    x.node.classList?.toggle('is-no', ok === false);
  };
  const lock = (on = true) => {
    locked = Boolean(on);
    for (const x of boxes) x.input.disabled = locked;
    go.disabled = locked;
  };
  const values = () => {
    const out = {};
    for (const x of boxes) {
      const r = readBox(String(x.input.value ?? ''), x.f);
      if (!r?.ok) return null;
      out[x.id] = r.v;
    }
    return out;
  };
  const shape = (vals) => (boxes.length === 1 ? vals[boxes[0].id] : vals);

  function check() {
    if (locked || go.disabled) return null;
    env.touch?.();
    const parsed = {};
    let firstBad = null;
    for (const x of boxes) {
      const r = readBox(String(x.input.value ?? ''), x.f);
      if (r?.ok) {
        parsed[x.id] = r;
        x.node.classList?.remove('is-no');
      } else {
        mark(x, false);
        firstBad ??= { x, rule: r?.rule };
      }
    }
    if (firstBad) {
      play('invalid');
      const said = o.invalidSay ?? firstBad.rule;
      if (said) env.say?.(said, o.invalidTone ?? '');
      focus(boxes.indexOf(firstBad.x));
      return null;
    }
    tries += 1;
    o.beforeJudge?.();
    const vals = Object.fromEntries(Object.entries(parsed).map(([k, r]) => [k, r.v]));
    const verdict = o.judge(shape(vals), tries, parsed);
    if (tries === 1 && o.ev) record.evidence?.(true, o.ev[0], o.ev[1], shape(vals));
    if (verdict === true) {
      boxes.forEach((x) => mark(x, true));
      lock(true);
      play('ok');
      if (tries === 1 && o.key && o.form) record.learn?.ok?.(o.key, o.form);
      done(shape(vals), tries === 1);
      return true;
    }
    const v = verdict ?? {};
    const wrong = Array.isArray(v.wrong) ? new Set(v.wrong) : null;
    for (const x of boxes) mark(x, wrong ? !wrong.has(x.id) : false);
    play('wrong');
    if (v.family) record.learn?.miss?.(v.family, {});
    const reset = v.reset === true ? boxes.map((x) => x.id) : Array.isArray(v.reset) ? v.reset : [];
    for (const x of boxes)
      if (reset.includes(x.id)) {
        x.input.value = '';
        x.node.classList?.remove('has-value', 'is-ok', 'is-no');
      }
    if (v.next) {
      lock(true);
      if (v.say) env.say?.(v.say, 'bad');
      return v;
    }
    env.say?.(v.say ?? o.wrongSay ?? KIT_SAY.numberOff, 'bad');
    const first = boxes.findIndex((x) => (wrong ? wrong.has(x.id) : true));
    focus(first < 0 ? 0 : first, true);
    return v;
  }

  function focus(i = 0, select = false) {
    const x = boxes[Math.max(0, Math.min(boxes.length - 1, i))];
    x.input.focus?.();
    if (select) x.input.select?.();
  }

  boxes.forEach((x, i) =>
    on(x.input, 'keydown', (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault?.();
      if (i < boxes.length - 1) focus(i + 1);
      else check();
    }),
  );
  on(go, 'click', () => check());
  if (o.autofocus !== false) env.later?.(() => !locked && focus(0), 60);

  return {
    node,
    go,
    fields: boxes.map(({ id, node: n, input }) => ({ id, node: n, input })),
    check,
    values,
    lock,
    focus,
    tries: () => tries,
    dispose: () => offs.splice(0).forEach((off) => off?.()),
  };
}

/**
 * placeKit.askNumber on `ask` (§5.6: « keeps its signature »): o = { q, small, above, label, unit, id, before, go,
 * judge(v, tries), ev, key, form, parse? }. The place's ctx is passed as `o.ctx` (or found on env) for its question card
 * (ctx.el / ctx.tex), its evidence and its learning; its sounds stay `good` / `bad` (§12); `o.beforeJudge` is where
 * S5 passes place.js's clearVerdict(ctx).
 */
export function askNumber(env, sh, o, done = () => {}) {
  const ctx = o.ctx ?? env;
  const tex = ctx.tex ?? ((s) => s);
  const P = env.prefix ?? 'k2';
  const a = ask(
    { ...env, tex },
    {
      id: o.id,
      fields: [
        { id: o.id, label: o.label ?? '', before: o.before ?? '', unit: o.unit ?? '', parse: o.parse ?? 'number' },
      ],
      go: o.go,
      judge: o.judge,
      ev: o.ev,
      key: o.key,
      form: o.form,
      record: ctx,
      beforeJudge: o.beforeJudge,
      sounds: { ok: 'good', wrong: 'bad', invalid: 'bad' },
      invalidSay: KIT_SAY.typeNumber,
      invalidTone: 'bad',
    },
    done,
  );
  if (sh?.setDock) {
    const card =
      typeof ctx.el === 'function'
        ? ctx.el(
            `<div class="${P}-q k2-q" data-${P}-q><p>${tex(o.q ?? '')}</p>${o.small ? `<small>${tex(o.small)}</small>` : ''}</div>`,
          )
        : null;
    sh.setDock(...[card, ...(o.above ? [o.above] : []), a.node, a.go].filter(Boolean));
  }
  const f = a.fields[0];
  return {
    ...a,
    field: { node: f.node, input: f.input, value: () => a.values()?.[o.id] ?? null, focus: () => a.focus(0) },
  };
}
