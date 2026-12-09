/**
 * KIT2D — THE PLACE'S CONSOLE (GAME_WORLD.md §0 A11, A12, A8, « kit2d »): the pieces a place asks with. Born in « Ligne
 * Express » (owner, 2026-12-08: « the questions … and the button need to be enhanced and feel more integrated on the
 * manipulation »; 2026-12-05: no number press by press). Names no lesson, draws no story: the place's scene is the
 * world's, the console's MATERIAL is the world's CSS (`.<prefix>-dock`; kit2d.css gives a neutral one).
 *
 *   const C = createConsole({ el, tex, on, later, sfx, typed, local, prefix: 'k2' });
 *   C.field(label, unit, id, { before, root })   a number he TYPES: caret, « ⌨ tape le nombre » → { node, input, value(),
 *                                   focus(), clear(), lock(b) }; `before` a formula written before the box (« $SA =$ »),
 *                                   `root`: the box sits UNDER a √ (KaTeX's sign, the box its radicand) — an exact value
 *                                   is a WRITING, never a bare number field (owner, 2026-12-08)
 *   C.button(label, data, cls)      a button `data-<prefix>-btn="<data>"` (the action: cls `<prefix>-btn--go`, the handles' colour)
 *   C.draggable(node)               a panel he drags aside by its grip `[data-<prefix>-grip]`
 *   reasonsBox(ctx, list, id, onRight, nums)   a choice between reasons, dealt anew; a wrong one is refused with what is
 *                                   wrong with IT (`why`), stays wrong, its family counted (`ctx.learn.miss`); never a hint
 *   estimate(ctx, text, options, data, pick)   an estimate by eye before his number: nothing judged here
 *   placeShell(ctx, { id, art, over, bg, ground, w, h })   a place that fills the frame: the scene (SVG `w × h`) left,
 *                                   the side column right — goals, the console (`dock`), Zéro's card slot under them (he
 *                                   never covers a control) → { view, svg, scene, dock, toSvg, goals, setDock, copy, reasons, estimate }
 * `ctx` (a place's context) carries: el, tex, on, later, sfx, say, shuffle, learn, button, draggable, brevetCopy, prefix.
 */
import { copyOver } from './copy';

export function createConsole({ el, tex, on, later, typed, local, prefix = 'k2' }) {
  const P = prefix;
  /** A number he TYPES (owner, 2026-12-05: no number press by press): a caret, the hint « ⌨ tape le nombre ». */
  const field = (label, unit, id, { before = '', root = false } = {}) => {
    const box = `<input inputmode="decimal" autocomplete="off" spellcheck="false" maxlength="7" data-${P}-input="${id}"/>`;
    const node =
      el(`<label class="${P}-field${root ? ` ${P}-field--root` : ''}" data-${P}-field="${id}"><span class="${P}-field__label">${tex(label)}</span>
      <span class="${P}-field__row">${before ? `<span class="${P}-field__before">${tex(before)}</span>` : ''}${
        root
          ? `<span class="${P}-field__root" data-${P}-root><span class="${P}-field__surd">${tex('$\\surd$')}</span>${box}</span>`
          : box
      }
      <span class="${P}-field__unit">${tex(unit)}</span></span><span class="${P}-field__hint">⌨ tape le nombre</span></label>`);
    const input = node.querySelector('input');
    on(input, 'input', () => {
      // digits, a comma, and a minus sign only in front (−3 is typed « -3 »)
      input.value = input.value
        .replace(/[−–]/g, '-')
        .replace(/[^\d,.\s-]/g, '')
        .replace(/(?!^)-/g, '');
      node.classList.toggle('has-value', input.value.trim() !== '');
    });
    return {
      node,
      input,
      value: () => typed(input.value),
      focus: () => later(() => input.focus(), 60),
      clear: () => {
        input.value = '';
        node.classList.remove('has-value');
      },
      lock: (b) => {
        input.disabled = b;
      },
    };
  };
  const button = (label, data, cls = '') =>
    el(`<button class="${P}-btn ${cls}" data-${P}-btn="${data}">${tex(label)}</button>`);
  /** A panel he can drag aside by its grip (owner, 2026-12-06: « move the card to see what is happening »). */
  const draggable = (node) => {
    const grip = node.querySelector(`[data-${P}-grip]`) ?? node;
    let start = null;
    on(grip, 'pointerdown', (e) => {
      if (e.target.closest('button, input')) return;
      const [x, y] = local(e);
      start = { x, y, dx: Number(node.dataset.dx ?? 0), dy: Number(node.dataset.dy ?? 0) };
      grip.setPointerCapture?.(e.pointerId);
      node.classList.add('is-dragging');
      e.preventDefault();
    });
    on(grip, 'pointermove', (e) => {
      if (!start) return;
      const [x, y] = local(e);
      node.dataset.dx = String(Math.round(start.dx + x - start.x));
      node.dataset.dy = String(Math.round(start.dy + y - start.y));
      node.style.translate = `${node.dataset.dx}px ${node.dataset.dy}px`;
    });
    const stop = () => {
      start = null;
      node.classList.remove('is-dragging');
    };
    on(grip, 'pointerup', stop);
    on(grip, 'pointercancel', stop);
    return node;
  };
  return { field, button, draggable };
}

/**
 * A CHOICE BETWEEN REASONS (« parce que », « linéaire ou pas », « qu’a fait l’équipier »): `list` of { text, right?,
 * why?, family? }, dealt in a new order. A wrong one is refused, stays wrong on the screen and says what is wrong with
 * IT (`why`); its mistake family is counted (`ctx.learn.miss`, on `nums()`). The right one calls `onRight(firstTry)`.
 * The right button is a test's handle (`box.<prefix>Right`), never in the markup.
 */
export function reasonsBox(ctx, list, id, onRight, nums = () => ({})) {
  const P = ctx.prefix ?? 'k2';
  const box = ctx.el(`<div class="${P}-reasons" data-${P}-reasons="${id}"></div>`);
  let tries = 0;
  ctx.shuffle(list).forEach((o) => {
    const b = ctx.el(`<button class="${P}-reason">${ctx.tex(o.text)}</button>`);
    if (o.right) box[`${P}Right`] = b;
    b.onclick = () => {
      tries += 1;
      if (o.right) {
        box.querySelectorAll('button').forEach((q) => (q.disabled = true));
        b.classList.add('is-right');
        ctx.sfx.good();
        onRight(tries === 1);
      } else {
        b.disabled = true;
        b.classList.add('is-wrong');
        ctx.sfx.bad();
        ctx.say(o.why, 'bad');
        ctx.learn.miss(o.family, nums());
      }
    };
    box.appendChild(b);
  });
  return box;
}

/** AN ESTIMATE before a calculation: a sentence and answers `[id, label]` — nothing is judged here. */
export function estimate(ctx, text, options, data, pick) {
  const P = ctx.prefix ?? 'k2';
  const box = ctx.el(`<div class="${P}-estimate" data-${P}-estimate><p>${ctx.tex(text)}</p></div>`);
  options.forEach(([id, label]) => {
    const b = ctx.button(label, `${data}-${id}`);
    b.onclick = () => {
      ctx.sfx.tap();
      pick(id);
    };
    box.appendChild(b);
  });
  return box;
}

/**
 * A PLACE'S LAYOUT: the place fills the whole frame (owner, 2026-12-04: never a box); its scene (`w × h`, the SVG and
 * what sits on it) in the middle of the space left of the side column; the side column on the right: the goals, the
 * console (`dock`), and Zéro's card (`data-<prefix>-say-slot`) under them. `bg`: the place's own floor carried to both
 * edges of a wide screen (the world's — kit2d paints no sky).
 */
export function placeShell(ctx, { id, ground = '#f3f5fc', bg = '', art = '', over = '', w = 960, h = 768 }) {
  const P = ctx.prefix ?? 'k2';
  const view =
    ctx.el(`<div class="${P}-place" data-${P}-place="${id}" style="--ground:${ground};${bg ? `background:${bg}` : ''}">
    <div class="${P}-scenebox"><div class="${P}-scene" data-${P}-scene-box>
      <svg class="${P}-place__art" viewBox="0 0 ${w} ${h}" data-${P}-svg>${art}</svg>
      ${over}
    </div></div>
    <aside class="${P}-side">
      <div class="${P}-goals" data-${P}-goals hidden></div>
      <div class="${P}-dock" data-${P}-dock></div>
      <div class="${P}-say-slot" data-${P}-say-slot></div>
    </aside>
  </div>`);
  const svg = view.querySelector(`[data-${P}-svg]`);
  const scene = view.querySelector(`[data-${P}-scene-box]`);
  const dock = view.querySelector(`[data-${P}-dock]`);
  const goalsBox = view.querySelector(`[data-${P}-goals]`);
  /**
   * A point of the pointer in the scene's units. Through the svg's own screen matrix, so the point stays right when the
   * box is not the viewBox's shape (the drawing is centred, « meet »: a wider window, a browser zoom); the linear
   * fallback only where no matrix exists (jsdom).
   */
  const toSvg = (e) => {
    const m = typeof svg.getScreenCTM === 'function' ? svg.getScreenCTM() : null;
    if (m && typeof svg.createSVGPoint === 'function') {
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const q = pt.matrixTransform(m.inverse());
      return [q.x, q.y];
    }
    const r = svg.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * w, ((e.clientY - r.top) / r.height) * h];
  };
  /** The goals of the free play: [{ text, done }] — ticked as he reaches them (said by the PEOPLE of the story). */
  const goals = (list, title = 'Tes essais') => {
    if (!list) {
      goalsBox.hidden = true;
      return;
    }
    goalsBox.hidden = false;
    goalsBox.innerHTML = `<h3>🎯 ${title}</h3>${list
      .map(
        (g) => `<p class="${g.done ? 'is-done' : ''}"><i>${g.done ? '✓' : ''}</i><span>${ctx.tex(g.text)}</span></p>`,
      )
      .join('')}`;
  };
  const setDock = (...nodes) => {
    dock.innerHTML = '';
    dock.append(...nodes);
  };
  /** The brevet copy over the scene (the experiment is done) → then `done(firstTry)`. */
  const copy = (spec, done) => {
    const card = ctx.brevetCopy(spec, (firstTry) => {
      card.remove();
      view.classList.remove('is-copying');
      done(firstTry);
    });
    return copyOver(view, card, { draggable: ctx.draggable, later: ctx.later, prefix: P });
  };
  const reasons = (list, rid, onRight, nums) => reasonsBox(ctx, list, rid, onRight, nums);
  const estimateBox = (text, options, data, pick) => estimate(ctx, text, options, data, pick);
  return { view, svg, scene, dock, toSvg, goals, setDock, copy, reasons, estimate: estimateBox };
}
