/**
 * « LIGNE EXPRESS » — A PLACE'S LAYOUT (GAME_WORLD.md « Ligne Express »): the place fills the whole frame (owner,
 * 2026-12-04: never a box); its scene (960 × 768, the SVG and what sits on it) in the middle of the space left of the
 * side column; the side column on the right: the goals he is playing for, the controls (`dock`), and Zéro's card
 * (`data-lx-say-slot`) under them — so Zéro never covers a control (owner, 2026-12-06).
 */
import { placeShell as kitPlaceShell, reasonsBox as kitReasons } from '../../kit2d/console';
import { skyline } from '../../kit2d/rideArt';
import { EVENING } from '../../kit2d/city';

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

/**
 * The place's layout, its console, its copy, its reasons and its estimate are kit2d's (`kit2d/console.js`, 2026-12-08),
 * drawn with this world's prefix `lx` (its CSS, its `data-lx-*` hooks): `{ view, svg, scene, dock, toSvg, goals,
 * setDock, copy, reasons, estimate }`. A CHOICE BETWEEN REASONS (the plan of 2026-12-07): a wrong one is refused, stays
 * wrong and says what is wrong with IT; an ESTIMATE before a calculation judges nothing (the plan, point 8).
 */
export const placeShell = (ctx, o) => kitPlaceShell({ ...ctx, prefix: 'lx' }, o);

/** The choice between reasons (see `placeShell › reasons`), usable outside a place. */
export const reasonsBox = (ctx, list, id, onRight, nums) =>
  kitReasons({ ...ctx, prefix: 'lx' }, list, id, onRight, nums);

/** Enter a place: the bike stops, the place shows, its own steps start. */
export function enterPlace(ctx, id, view) {
  ctx.route(id);
  ctx.world.target = 0;
  ctx.stage.appendChild(view);
}
