/**
 * « LIGNE EXPRESS » — A PLACE'S LAYOUT (GAME_WORLD.md « Ligne Express »): the place fills the whole frame (owner,
 * 2026-12-04: never a box); its scene (960 × 768, the SVG and what sits on it) in the middle of the space left of the
 * side column; the side column on the right: the goals he is playing for, the controls (`dock`), and Zéro's card
 * (`data-lx-say-slot`) under them — so Zéro never covers a control (owner, 2026-12-06).
 */
import { skyline } from '../art';
import { EVENING } from '../city';

const SW = 960;
const SH = 768;

/**
 * A PLACE STANDS IN THE SAME EVENING AS THE ROAD (2026-12-07): `skyOf` is the sky of its hour (the stop's index in the
 * evening, `city.js › EVENING`) down to its ground line, as the CSS background of the whole place — it runs to both
 * edges of a wide screen; `rest` paints what is under the line. `townOf` is the faint town standing on that line.
 */
export const skyOf = (hour, groundY, rest) => {
  const [a, b, c] = EVENING[hour].sky;
  return `linear-gradient(${a} 56px, ${b} ${Math.round(groundY * 0.6)}px, ${c} ${groundY}px, ${rest})`;
};
export const townOf = (hour, groundY, seed, { minH = 70, maxH = 200, opacity = 0.55 } = {}) =>
  `<g transform="translate(-960 0)" fill="${EVENING[hour].far}" opacity="${opacity}">${skyline(960, groundY, seed, { win: '#fff3bf', minH, maxH, minW: 70, maxW: 150 })}</g>`;

export function placeShell(ctx, { id, ground = '#f3f5fc', bg = '', art = '', over = '' }) {
  // `bg`: the place's floor, road or counter carried to both edges of a wide screen (the scene is 960 wide)
  const view =
    ctx.el(`<div class="lx-place" data-lx-place="${id}" style="--ground:${ground};${bg ? `background:${bg}` : ''}">
    <div class="lx-scenebox"><div class="lx-scene" data-lx-scene-box>
      <svg class="lx-place__art" viewBox="0 0 ${SW} ${SH}" data-lx-svg>${art}</svg>
      ${over}
    </div></div>
    <aside class="lx-side">
      <div class="lx-goals" data-lx-goals hidden></div>
      <div class="lx-dock" data-lx-dock></div>
      <div class="lx-say-slot" data-lx-say-slot></div>
    </aside>
  </div>`);
  const svg = view.querySelector('[data-lx-svg]');
  const scene = view.querySelector('[data-lx-scene-box]');
  const dock = view.querySelector('[data-lx-dock]');
  const goalsBox = view.querySelector('[data-lx-goals]');
  /** A point of the pointer in the scene's units. */
  const toSvg = (e) => {
    const r = svg.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * SW, ((e.clientY - r.top) / r.height) * SH];
  };
  /** The goals of the free play: [{ text, done }] — ticked as he reaches them. */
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
  /** The dock's content, replaced. */
  const setDock = (...nodes) => {
    dock.innerHTML = '';
    dock.append(...nodes);
  };
  /** The brevet copy over the scene (the experiment is done): `ctx.brevetCopy` → then `done`. */
  const copy = (spec, done) => {
    const card = ctx.brevetCopy(spec, (firstTry) => {
      card.remove();
      view.classList.remove('is-copying');
      done(firstTry);
    });
    card.classList.add('lx-copy--scene');
    card.insertAdjacentHTML('afterbegin', '<div class="lx-grip" data-lx-grip title="Déplacer">⠿</div>');
    // owner, 2026-12-08: « bigger and centered in the middle » — over the whole place, the scene veiled behind it
    view.classList.add('is-copying');
    view.appendChild(card);
    ctx.draggable(card);
    const first = card.querySelector('input');
    // the first hole takes the caret — unless he is already typing in the copy (never steal his focus)
    if (first) ctx.later(() => !card.contains(document.activeElement) && first.focus(), 80);
    return card;
  };
  /**
   * A CHOICE BETWEEN REASONS (the plan of 2026-12-07: « parce que », « linéaire ou pas », « qu’a fait l’équipier »):
   * `list` of { text, right?, why?, family? }, dealt in a new order. A wrong one is refused, stays wrong on the screen
   * and says what is wrong with IT (`why`); its mistake family is counted (`ctx.learn.miss`, on `nums()` — the second
   * of a family opens its repair). The right one calls `onRight(firstTry)`. Never a hint of the right one.
   */
  const reasons = (list, id, onRight, nums) => reasonsBox(ctx, list, id, onRight, nums);
  /**
   * AN ESTIMATE before a calculation (the plan, point 8): a sentence and two answers `[id, label]` — nothing is judged
   * here: the world shows which one was right once HIS number has run. `pick(id)` when he chooses.
   */
  const estimate = (text, options, data, pick) => {
    const box = ctx.el(`<div class="lx-estimate" data-lx-estimate><p>${ctx.tex(text)}</p></div>`);
    options.forEach(([id, label]) => {
      const b = ctx.button(label, `${data}-${id}`);
      b.onclick = () => {
        ctx.sfx.tap();
        pick(id);
      };
      box.appendChild(b);
    });
    return box;
  };
  return { view, svg, scene, dock, toSvg, goals, setDock, copy, reasons, estimate };
}

/** The choice between reasons (see `placeShell › reasons`), usable outside a place. */
export function reasonsBox(ctx, list, id, onRight, nums = () => ({})) {
  const box = ctx.el(`<div class="lx-reasons" data-lx-reasons="${id}"></div>`);
  let tries = 0;
  ctx.shuffle(list).forEach((o) => {
    const b = ctx.el(`<button class="lx-reason">${ctx.tex(o.text)}</button>`);
    if (o.right) box.lxRight = b; // a test's handle, never in the page's markup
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

/** Enter a place: the bike stops, the place shows, its own steps start. */
export function enterPlace(ctx, id, view) {
  ctx.route(id);
  ctx.world.target = 0;
  ctx.stage.appendChild(view);
}

/** A hold button (Space too): `onHold(true)` when pressed, `onHold(false)` when let go. */
export function holdButton(ctx, label, data, onHold) {
  const b = ctx.el(`<button class="lx-hold" data-lx-btn="${data}">${label}</button>`);
  let down = false;
  const start = (e) => {
    e?.preventDefault?.();
    if (down || b.disabled) return;
    down = true;
    b.classList.add('is-down');
    ctx.audio();
    onHold(true);
  };
  const stop = () => {
    if (!down) return;
    down = false;
    b.classList.remove('is-down');
    onHold(false);
  };
  ctx.on(b, 'pointerdown', start);
  ctx.on(b, 'pointerup', stop);
  ctx.on(b, 'pointerleave', stop);
  ctx.on(b, 'pointercancel', stop);
  return {
    node: b,
    key: (e) => e.code === 'Space' && (e.preventDefault(), start(e)),
    keyUp: (e) => e.code === 'Space' && stop(),
    stop,
  };
}

/** A grip on a panel of the scene: he drags it aside to see what is under (owner, 2026-12-06). */
export const grip = '<div class="lx-grip" data-lx-grip title="Déplacer">⠿</div>';
