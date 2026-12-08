/**
 * « La tour panoramique » — what the tower's places share: the scene (a shaft that IS the axis of ordinates, the
 * cabin with Zéro in it, the square grid, its layers), the cabin's trips in time, the console's question and its typed
 * number (a « − » is typed too: levels go under the ground), the beats run one after the other. No gesture: each
 * place owns its own (GAME_WORLD.md §0 A4).
 */
import { fr, typed } from '../../kit2d/num';
import { BLUE, H, W, cabinSvg, clipSvg, gridSvg, shaftSvg } from '../tower';

/** A number as the screen writes it: a true minus sign, a comma. */
export const num = (v) => fr(v).replace('-', '−');
/** « ax + b » as LaTeX (2x + 3, x − 4, −x + 8, −2x). PURE. */
export function affineTex(a, b, x = 'x') {
  const ax = a === 1 ? x : a === -1 ? `-${x}` : `${a}${x}`;
  if (a === 0) return String(b);
  return b === 0 ? ax : `${ax} ${b > 0 ? '+' : '-'} ${Math.abs(b)}`;
}

/**
 * A verdict about an answer he has since replaced leaves Zéro's card: called when a new case is dealt or when his next
 * answer is right (after the sentence's end, or on his own gesture — never a cut of the voice).
 */
export function clearVerdict(ctx) {
  const box = document.querySelector(`[data-${ctx.prefix ?? 'k2'}-say]`);
  if (box?.classList.contains('is-bad') && box.classList.contains('is-on')) ctx.say('');
}

/** The beats of a place, one after the other: each beat calls `next()` once. */
export function beats(list) {
  let k = -1;
  const next = () => {
    k += 1;
    if (k < list.length) list[k](next);
  };
  return { start: next, at: () => k };
}

/** The question of the console (a light card of the tower's control desk); `small`: what it gives. */
export const question = (ctx, html, small = '') =>
  ctx.el(`<div class="pt-q" data-pt-q><p>${ctx.tex(html)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`);

/**
 * A NUMBER HE TYPES, the minus sign too (kit2d's field keeps digits only; a level under the ground needs « − »):
 * the same look and hooks as kit2d's field (`k2-field`, `data-k2-input`). → { node, input, value(), focus(), lock(b) }
 */
export function signedField(ctx, label, unit, id, { before = '' } = {}) {
  const node =
    ctx.el(`<label class="k2-field" data-k2-field="${id}"><span class="k2-field__label">${ctx.tex(label)}</span>
    <span class="k2-field__row">${before ? `<span class="k2-field__before">${ctx.tex(before)}</span>` : ''}<input inputmode="decimal" autocomplete="off" spellcheck="false" maxlength="6" data-k2-input="${id}"/>
    <span class="k2-field__unit">${ctx.tex(unit)}</span></span><span class="k2-field__hint">⌨ tape le nombre</span></label>`);
  const input = node.querySelector('input');
  ctx.on(input, 'input', () => {
    input.value = input.value
      .replace(/−/g, '-')
      .replace(/[^\d,.-]/g, '')
      .replace(/(?!^)-/g, '');
    node.classList.toggle('has-value', input.value.trim() !== '');
    node.classList.remove('is-no', 'is-ok');
  });
  return {
    node,
    input,
    value: () => typed(input.value),
    focus: () => ctx.later(() => input.focus(), 60),
    lock: (b) => {
      input.disabled = b;
    },
  };
}

/**
 * A NUMBER (or several: `fields`) typed in the console and judged by the place: `judge(values, tries)` →
 * true (right: the fields lock, `done(values, first)`), or { say, family } (wrong: HIS values stay, marked, and Zéro
 * says what is wrong with THEM — the right value is never written), or { hold: true } (the place runs the world on
 * his number itself and calls `api.retry()` or `api.done()`). `ev`: [key, expected…] — his first try is evidence.
 */
export function askNumber(ctx, sh, o, done) {
  const specs = o.fields ?? [{ label: o.label ?? '', unit: o.unit ?? '', id: o.id, before: o.before ?? '' }];
  const fs = specs.map((s) => signedField(ctx, s.label ?? '', s.unit ?? '', s.id, { before: s.before ?? '' }));
  const go = ctx.button(o.go ?? 'Valider ✓', `${o.id}-ok`, 'k2-btn--go');
  const row = ctx.el(`<div class="pt-fields${fs.length > 1 ? ' pt-fields--pair' : ''}"></div>`);
  row.append(...fs.map((f) => f.node));
  sh.setDock(question(ctx, o.q, o.small ?? ''), ...(o.above ? [o.above] : []), row, go);
  fs[0].focus();
  let tries = 0;
  const lockAll = (b) => {
    fs.forEach((f) => f.lock(b));
    go.disabled = b;
  };
  const api = {
    fields: fs,
    retry: () => {
      lockAll(false);
      fs[0].input.select();
    },
    done: (vals) => done(vals ?? fs.map((f) => f.value()), false),
  };
  const check = () => {
    if (go.disabled) return;
    ctx.touch?.();
    const vals = fs.map((f) => f.value());
    if (vals.some((v) => v === null)) {
      ctx.sfx.bad();
      ctx.say(
        fs.length > 1
          ? 'Remplis toutes les cases : le clavier écrit dans la case.'
          : 'Tape un nombre : le clavier écrit dans la case.',
        'bad',
      );
      return;
    }
    tries += 1;
    clearVerdict(ctx); // the verdict on his LAST number does not stay over the world running his new one
    const verdict = o.judge(vals, tries, api);
    if (tries === 1 && o.ev)
      vals.forEach(
        (v, k) => Number.isInteger(v) && o.ev[k + 1] !== undefined && ctx.evidence(true, o.ev[0], o.ev[k + 1], v),
      );
    const ok = verdict === true;
    fs.forEach((f) => {
      f.node.classList.toggle('is-no', !ok);
      f.node.classList.toggle('is-ok', ok);
    });
    if (ok) {
      lockAll(true);
      ctx.sfx.good();
      if (tries === 1 && o.key && o.form) ctx.learn.ok(o.key, o.form);
      done(vals, tries === 1);
      return;
    }
    ctx.sfx.bad();
    if (verdict?.family) ctx.learn.miss(verdict.family, {});
    if (verdict?.hold) {
      lockAll(true);
      return;
    }
    ctx.say(verdict?.say ?? 'La tour ne colle pas avec ce nombre. Regarde la cabine, puis corrige ta case.', 'bad');
    fs[0].input.select();
  };
  go.onclick = check;
  fs.forEach((f) => ctx.on(f.input, 'keydown', (e) => e.key === 'Enter' && check()));
  return api;
}

/** A CHOICE BETWEEN REASONS in the console (kit2d's `reasons`, dealt anew) → `done(first)`. */
export function askChoice(ctx, sh, { q, small = '', id, list, key = null, form = null }, done) {
  const box = sh.reasons(list, id, (first) => {
    if (first && key && form) ctx.learn.ok(key, form);
    done(first);
  });
  sh.setDock(question(ctx, q, small), box);
  return box;
}

/** A button alone in the console under a question (« Démarrer ▸ ») → the button. */
export function askGo(ctx, sh, { q, small = '', label, id, extra = [] }, press) {
  const b = ctx.button(label, id, 'k2-btn--go');
  sh.setDock(question(ctx, q, small), ...extra, b);
  b.onclick = () => press(b);
  return b;
}

/**
 * THE TOWER'S SCENE in a place: kit2d's shell, the decor, the square grid, the shaft against its axis of ordinates, the
 * cabin with Zéro in it, and named layers painted by the place (`set(name, svg)`), from the back to the front:
 * back (ghosts), line, marks, pieces, cabin, front (handles). `plate(html, x, y)`: a KaTeX label laid over the scene
 * at a point of its viewBox. `trip({ a, b, from, to, onSecond, done })`: the cabin rides y = ax + b in time (a second
 * of the story lasts `pace` s of his), called from the place's `update(dt)`.
 */
export function towerScene(ctx, F, { id, decor = '', label = '', ground = '#eef2f8', level = 0 }) {
  const sh = ctx.shell({
    id,
    ground,
    w: W,
    h: H,
    art: `${decor}<defs>${clipSvg(F, `-${id}`)}</defs><g data-pt-layer="grid">${gridSvg(F, { id: `-${id}` })}</g><g data-pt-layer="back"></g><g data-pt-layer="shaft">${shaftSvg(F, { label })}</g>
      <g data-pt-layer="line" clip-path="url(#pt-clip-${id})"></g><g data-pt-layer="marks"></g><g data-pt-layer="pieces"></g><g data-pt-layer="cabin"></g><g data-pt-layer="front"></g>`,
  });
  ctx.stage.appendChild(sh.view);
  const $ = (s) => sh.svg.querySelector(s);
  const layers = Object.fromEntries(
    ['grid', 'back', 'shaft', 'line', 'marks', 'pieces', 'cabin', 'front'].map((n) => [n, $(`[data-pt-layer="${n}"]`)]),
  );
  const set = (name, svg) => {
    layers[name].innerHTML = svg;
  };
  const st = { level, screen: level, t: 0, who: true };
  const paintCabin = () =>
    set('cabin', cabinSvg(F, st.level, { screen: st.screen === null ? null : Math.round(st.screen), who: st.who }));
  const cabin = (lv, screen = lv) => {
    st.level = lv;
    st.screen = screen;
    paintCabin();
  };
  paintCabin();
  const plates = ctx.el('<div class="pt-plates" data-pt-plates></div>');
  sh.scene.appendChild(plates);
  /** A KaTeX label over the scene at (x, y) of the viewBox; `cls` its look; returns its node (replace: same `key`). */
  const plate = (key, html, x, y, cls = '') => {
    plates.querySelector(`[data-pt-plate="${key}"]`)?.remove();
    if (!html) return null;
    const n = ctx.el(
      `<div class="pt-plate ${cls}" data-pt-plate="${key}" style="left:${(x / W) * 100}%;top:${(y / H) * 100}%">${ctx.tex(html)}</div>`,
    );
    plates.appendChild(n);
    return n;
  };
  let trip = null;
  const PACE = 0.55;
  const run = (o) => {
    trip = { pace: PACE, said: Math.floor(o.from) - (o.from === Math.floor(o.from) ? 1 : 0), ...o };
    st.t = o.from;
  };
  const update = (dt) => {
    if (!trip) return;
    const dir = trip.to >= trip.from ? 1 : -1;
    st.t += (dir * dt) / trip.pace;
    const end = dir > 0 ? st.t >= trip.to : st.t <= trip.to;
    if (end) st.t = trip.to;
    cabin(trip.a * st.t + trip.b);
    if (dir > 0)
      while (trip.said + 1 <= st.t + 1e-9) {
        trip.said += 1;
        trip.onSecond?.(trip.said, trip.a * trip.said + trip.b);
      }
    trip.onMove?.(st.t, trip.a * st.t + trip.b);
    if (end) {
      const d = trip.done;
      trip = null;
      d?.();
    }
  };
  return {
    sh,
    $,
    F,
    set,
    layers,
    cabin,
    plate,
    run,
    update,
    st,
    stop: () => {
      trip = null;
    },
    riding: () => Boolean(trip),
  };
}

/** The pointer in the scene's viewBox, and a drag on the svg: `start(p)` → true when it takes the gesture. */
export function dragOn(ctx, sh, { start, move, end }) {
  let on = false;
  let moved = false;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    const p = sh.toSvg(e);
    if (!start(p, e)) return;
    on = true;
    moved = false;
    sh.svg.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  });
  ctx.on(sh.svg, 'pointermove', (e) => {
    if (!on) return;
    moved = true;
    move?.(sh.toSvg(e), e);
  });
  const up = (e) => {
    if (!on) return;
    on = false;
    end?.(sh.toSvg(e), moved, e);
  };
  ctx.on(sh.svg, 'pointerup', up);
  ctx.on(sh.svg, 'pointercancel', up);
}

export { BLUE };
