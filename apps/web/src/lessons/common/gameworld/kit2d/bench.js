/**
 * KIT2D — THE BENCH of a rule window (`fiche.js`): the live lab beside the rule, where he tries the rule with his hands
 * while he reads it or listens to it (owner, 2026-12-11: « the manipulation must have more space and be more powerful »).
 *
 * From top to bottom: ready-made cases (the trap is one of them), the challenge, his numbers (typed, or a slider), the
 * formula of what is on the bench, the big scene he moves, and what it says. A bench only shows: it never marks him.
 *
 *   bench(box, {
 *     tag, kind, prefix,                 // `data-<prefix>-lab="<kind>"` on the bench, `data-<prefix>-lab-out` on its text
 *     first: { a: 36, b: 60, … },        // its state, plain values
 *     vars: [{ id, before?, after?, min, max, digits?, size?, hook?, slider? }], // min, max, after: a value or (v) => it
 *     cases: [{ label, set: {…} | (v) => ({…}) }],
 *     quests: [{ ask, ok(v) }],          // offered one after the other; never true on the opening state
 *     settle(v) → patch,                 // after a typed number, a case, or the end of a drag: what follows from it
 *     draw(v) → { formula, svg, lines: [], tone?: 'ok' | 'no' }, view: [w, h],
 *     drag: { <id>: ([x, y], v, v0) → patch }, press: { <id>: (v, arg) → patch },
 *   }, { tex, sfx }) → { state(), set(patch) }
 * In the scene, `data-drag="<id>"` is held and moved (x, y in the view's units, where his hand took the piece counted
 * from its centre; v0 = the state when he took it), and `data-press="<id>"` or `data-press="<id>:<arg>"` is pressed.
 * A number he types is shown as he types it, and judged when he stops (a pause, Enter, or leaving the field): a field
 * never rewrites another while he is still writing (review, 2026-12-11).
 */
import { fr, typed } from './num';
import './bench.css';

const at = (bound, v) => (typeof bound === 'function' ? bound(v) : bound);
export const clamp = (x, min, max) => Math.max(min, Math.min(max, x));

/** One field's text → its number, or null when it is not one the bench can take (PURE). */
function fieldValue(text, { min, max, digits = 0 }, v = {}) {
  const n = typed(text);
  if (n === null || n < at(min, v) || n > at(max, v)) return null;
  const cut = Math.round(n * 10 ** digits) / 10 ** digits;
  return cut === n ? n : null;
}

/** What a field accepts, said to him (PURE). */
const fieldRule = ({ min, max, digits = 0 }, v = {}) =>
  `Il faut un nombre ${digits ? '' : 'entier '}de ${fr(at(min, v))} à ${fr(at(max, v))}.`;

/**
 * A line of mathematics that never breaks keeps inside its box: past its width, its letters get smaller, never below
 * `min` of their size (then it may be cut, which a walk sees). → the scale applied.
 */
export function fitWidth(node, min = 0.6) {
  if (!node) return 1;
  node.style.fontSize = '';
  const room = node.clientWidth - 8;
  const need = node.scrollWidth;
  if (!room || need <= room + 1) return 1;
  const k = Math.max(min, room / need);
  node.style.fontSize = `${parseFloat(getComputedStyle(node).fontSize) * k}px`;
  return k;
}

export function bench(box, spec, { tex = (s) => s, sfx = {} } = {}) {
  const P = spec.prefix ?? 'k2';
  const vars = spec.vars ?? [];
  const cases = spec.cases ?? [];
  const quests = spec.quests ?? [];
  const [w, h] = spec.view ?? [720, 380];
  const settled = (s) => ({ ...s, ...(spec.settle?.(s) ?? {}) });
  // a field's room: its digits, and the spaces of thousands the bench writes back in it (« 1 078 »)
  const room = (f) => (f.size ?? 4) + Math.floor(((f.size ?? 4) - 1) / 3) + (f.digits ? 1 : 0);
  let v = settled({ ...spec.first });
  let quest = 0;
  let won = false;

  box.innerHTML = `<div class="kb" data-${P}-lab="${spec.kind ?? ''}" data-k2-bench>
    <div class="kb__top"><b class="kb__tag">🧪 ${spec.tag ?? 'À toi d’essayer'}</b>${cases.length ? `<span class="kb__cases">${cases.map((c, i) => `<button type="button" data-kb-case="${i}">${tex(c.label)}</button>`).join('')}</span>` : ''}</div>
    <div class="kb__quest" data-kb-quest></div>
    <div class="kb__row">${vars
      .map(
        (f) =>
          `<label class="kb__var">${f.before ? `<span>${tex(f.before)}</span>` : ''}${
            f.slider
              ? `<input type="range" tabindex="-1" data-kb-slide="${f.id}" step="${10 ** -(f.digits ?? 0)}"/>`
              : ''
          }<input class="kb__in" data-kb-in="${f.id}" ${f.hook ?? ''} inputmode="${f.digits ? 'decimal' : 'numeric'}" autocomplete="off" maxlength="${room(f)}" style="width:${(f.size ?? 4) + 2.6}ch"/>${
            f.after ? `<span data-kb-after="${f.id}">${tex(at(f.after, v))}</span>` : ''
          }</label>`,
      )
      .join('')}</div>
    <div class="kb__formula" data-kb-formula></div>
    <svg class="kb__scene" data-kb-scene viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"></svg>
    <div class="kb__say" data-kb-say data-${P}-lab-out aria-live="polite"></div>
  </div>`;
  const $ = (sel) => box.querySelector(sel);
  const root = $('.kb');
  const svg = $('[data-kb-scene]');
  const inputs = vars.map((f) => ({ f, box: $(`[data-kb-in="${f.id}"]`), slide: $(`[data-kb-slide="${f.id}"]`) }));

  const paintQuest = () => {
    const q = quests[quest];
    const node = $('[data-kb-quest]');
    node.hidden = !q;
    if (!q) return;
    node.classList.toggle('is-won', won);
    const next = won && quest + 1 < quests.length;
    node.innerHTML = `<span>${won ? '✅' : '🎯'} ${tex(q.ask)}</span>${next ? '<button type="button" data-kb-next>Un autre défi ▶</button>' : ''}`;
    if (next)
      node.querySelector('[data-kb-next]').onclick = () => {
        sfx.tap?.();
        // the next one he has not already won with what is on the bench
        do quest += 1;
        while (quest + 1 < quests.length && quests[quest].ok(v));
        won = false;
        paint();
      };
  };

  /** `from`: the field he is typing in, left as he wrote it. `seen`: what he is writing, shown before it is judged. */
  const paint = (from = null, judge = true, seen = null) => {
    const shown = spec.draw(seen ?? v);
    root.classList.remove('is-off');
    root.dataset.tone = shown.tone ?? '';
    $('[data-kb-formula]').innerHTML = shown.formula ? tex(shown.formula) : '';
    fitWidth($('[data-kb-formula]'));
    svg.innerHTML = shown.svg;
    $('[data-kb-say]').innerHTML = (shown.lines ?? []).map((l) => `<p>${tex(l)}</p>`).join('');
    for (const i of inputs) {
      if (i.box !== from && !seen) i.box.value = fr(v[i.f.id], i.f.digits ?? 0);
      if (typeof i.f.after === 'function') $(`[data-kb-after="${i.f.id}"]`).innerHTML = tex(i.f.after(seen ?? v));
      i.box.classList.remove('is-bad');
      if (i.slide) {
        i.slide.min = at(i.f.min, v);
        i.slide.max = at(i.f.max, v);
        i.slide.value = v[i.f.id];
      }
    }
    if (judge && !won && quests[quest]?.ok(v)) {
      won = true;
      sfx.good?.();
    }
    paintQuest();
  };
  const set = (patch, { settle = true, from = null } = {}) => {
    if (!patch) return;
    v = { ...v, ...patch };
    if (settle) v = settled(v);
    paint(from, settle); // a challenge is won where he lets go, never in passing
  };

  // what he typed, read against the numbers NOW in the fields (a bound may hang on another field). The field he is
  // writing in must fit; another one only has to be a number: what follows from his (`settle`) puts it back in range
  let pending = 0;
  let pendingFrom = null;
  const typedNow = (from, now) => {
    clearTimeout(pending);
    pendingFrom = null;
    const raw = inputs.map((k) => [k, typed(k.box.value)]);
    const cand = { ...v, ...Object.fromEntries(raw.filter(([, n]) => n !== null).map(([k, n]) => [k.f.id, n])) };
    const wrong = inputs.find((k) =>
      k.box === from ? fieldValue(k.box.value, k.f, cand) === null : typed(k.box.value) === null,
    );
    if (wrong) {
      // never the last numbers' result beside numbers the bench cannot take
      root.classList.add('is-off');
      wrong.box.classList.add('is-bad');
      $('[data-kb-formula]').innerHTML = '';
      $('[data-kb-say]').innerHTML = `<p>${tex(fieldRule(wrong.f, cand))}</p>`;
      return;
    }
    if (now) set(cand, { from });
    else {
      paint(from, false, settled(cand));
      pendingFrom = from;
      pending = setTimeout(() => from.isConnected && typedNow(from, true), 900);
    }
  };
  // what he is still typing is taken before his hand acts in the scene: the scene's pointerdown keeps the field from
  // blurring (no `change`), and a drag repaints the fields from the last numbers, which would lose his
  const flush = () => pendingFrom?.isConnected && typedNow(pendingFrom, true);
  for (const i of inputs) {
    i.box.addEventListener('input', () => typedNow(i.box, false));
    i.box.addEventListener('change', () => typedNow(i.box, true));
    // a slider is judged where he lets it go, never in passing
    i.slide?.addEventListener('input', () => set({ [i.f.id]: Number(i.slide.value) }, { settle: false }));
    i.slide?.addEventListener('change', () => set({}));
  }
  box.querySelectorAll('[data-kb-case]').forEach((b) => {
    b.onclick = () => {
      const c = cases[Number(b.dataset.kbCase)];
      sfx.tap?.();
      set(typeof c.set === 'function' ? c.set(v) : c.set);
    };
  });

  let held = null;
  const toView = (x, y) => {
    const m = svg.getScreenCTM();
    if (!m) return [0, 0];
    const p = new DOMPoint(x, y).matrixTransform(m.inverse());
    return [p.x, p.y];
  };
  // where his hand is, as if he had taken the piece by its centre: nothing moves until his hand does
  const point = (e) => {
    const [x, y] = toView(e.clientX, e.clientY);
    return [x - held.dx, y - held.dy];
  };
  svg.addEventListener('pointerdown', (e) => {
    const piece = e.target.closest?.('[data-drag], [data-press]');
    if (!piece || held || e.button !== 0) return;
    flush();
    if (root.classList.contains('is-off')) return;
    e.preventDefault();
    if (piece.dataset.press) {
      const [id, arg] = piece.dataset.press.split(':');
      sfx.tap?.();
      set(spec.press?.[id]?.(v, arg));
      return;
    }
    const [id, arg] = piece.dataset.drag.split(':');
    const r = piece.getBoundingClientRect();
    const [cx, cy] = toView(r.left + r.width / 2, r.top + r.height / 2);
    const [hx, hy] = toView(e.clientX, e.clientY);
    held = { id, arg, v0: v, pointer: e.pointerId, dx: hx - cx, dy: hy - cy };
    // the scene keeps its size while a piece is in his hand: what it says below may grow, his hand's place stays true
    svg.style.height = `${svg.getBoundingClientRect().height}px`;
    svg.setPointerCapture(e.pointerId); // the scene is redrawn under his hand: the svg keeps the pointer, not the piece
    svg.classList.add('is-held');
    sfx.pick?.();
  });
  svg.addEventListener('pointermove', (e) => {
    if (held && e.pointerId === held.pointer)
      set(spec.drag?.[held.id]?.(point(e), v, held.v0, held.arg), { settle: false });
  });
  const drop = (e) => {
    if (!held || e.pointerId !== held.pointer) return;
    held = null;
    svg.style.height = '';
    svg.classList.remove('is-held');
    sfx.drop?.();
    set({});
  };
  svg.addEventListener('pointerup', drop);
  svg.addEventListener('pointercancel', drop);

  paint();
  return { state: () => v, set };
}

// ───────────────────────── small pieces every scene uses ─────────────────────────

/** A round grip he takes, with its arrows (`dir`: 'x', 'y' or 'xy'). */
export const gripSvg = (id, x, y, dir = 'x') => {
  const arrow = (deg) => `<path d="M 21 -5 L 28 0 L 21 5 Z" transform="rotate(${deg})"/>`;
  const turns = dir === 'x' ? [0, 180] : dir === 'y' ? [90, 270] : [0, 90, 180, 270];
  return `<g class="kb-grip" data-drag="${id}" transform="translate(${x} ${y})"><circle r="32" class="kb-hit"/><circle r="15"/>${turns.map(arrow).join('')}</g>`;
};

export const textSvg = (x, y, s, { size = 18, anchor = 'middle', cls = '', weight = 800 } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" class="kb-t ${cls}">${s}</text>`;
