/**
 * « Le jeu géant » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its layers, THE
 * CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's prefix `jg`; a
 * thing TAPPED; the button of the next case after a missed prediction; HIS answer's field with its own buttons (a place
 * that lays the game tile, cuts or pulls strings builds its console itself); and THE LAYING — the game tile enlarged by
 * a number, laid on a tile by the bands he drew (design, « Rules shared by the three places »).
 */
import { placeKit } from '../../kit2d/place';
import { GAME, H, RANK, TILE, W, covers, layOn, ranked, same, sideLen } from '../field';

const kit = placeKit({ prefix: 'jg', w: W, h: H });
export const { beats, clearVerdict, scene, carry, askChoice, askNumber, askEstimate, showGesture } = kit;

/** The console's question card (the kit's look), for a place that builds its own dock: `q`, and `small` under it. */
export const ask = (ctx, q, small = '') =>
  ctx.el(
    `<div class="jg-q k2-q" data-jg-q><p>${ctx.tex(q)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`,
  );

/** A THING TAPPED: a click on `[data-jg-<name>="<value>"]` of the scene calls `fn(value, at)`. */
export function tap(ctx, sc, name, fn) {
  const key = `jg${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-jg-${name}]`);
    if (g) fn(g.dataset[key], sc.sh.toSvg(e));
  });
}

/** A missed prediction has been played: it stays on the scene until HE asks for the next case. */
export function nextButton(ctx, label, id, deal) {
  const b = ctx.button(label, `${id}-next`, 'k2-btn--go');
  b.onclick = () => {
    ctx.touch?.();
    deal();
  };
  return b;
}

/** What he typed cannot be judged here: said, kept in its field and selected, nothing else moves. */
export function refuse(ctx, field, say) {
  ctx.touch?.();
  clearVerdict(ctx);
  field.node.classList.add('is-no');
  ctx.sfx.bad();
  ctx.say(say, 'bad');
  field.input.select();
}

/**
 * THE BANDS → THE LAYING. `bands`: { J, R, B } — for each side of the game tile (by the corner it faces), the side of
 * the tile he banded to it (by the corner IT faces). The game tile × k is laid with its corner B on the tile's corner
 * shared by the sides banded to [RB] and [JB], its side [RB] along the side banded to [RB]. → the laid triangle (cm).
 */
export function layByBands(tile, bands, k) {
  const onto = Object.keys(tile).find((v) => v !== bands.J && v !== bands.R);
  return layOn(GAME, k, { at: 'B', along: 'R' }, tile, { onto, toward: bands.R });
}
/** The bands rank with rank (the shortest with the shortest…). */
export const rankBands = (tile) => {
  const r = ranked(tile);
  return Object.fromEntries(RANK.map((g, i) => [g, r[i].v]));
};
/** Are these bands rank with rank? */
export const isRanked = (tile, bands) =>
  RANK.every((g) => bands[g]) &&
  sideLen(tile, bands.J) <= sideLen(tile, bands.R) + 1e-9 &&
  sideLen(tile, bands.R) <= sideLen(tile, bands.B) + 1e-9;
/** The quotients of the bands, in the game's rank order (null: no band yet). */
export const quotients = (tile, bands) => RANK.map((g) => (bands[g] ? sideLen(tile, bands[g]) / TILE[g] : null));
/** Are the three gauges level? */
export const level = (qs) => qs.every((q) => q !== null && same(q, qs[0]));
/** The tile's similar coefficient to the game tile, or null when it has not its shape. */
export function coefficient(tile) {
  const r = ranked(tile).map((s) => s.len);
  const k = r[0] / TILE.J;
  return same(r[1] / TILE.R, k) && same(r[2] / TILE.B, k) ? k : null;
}
/** Does the game tile × k, laid by the bands, cover the tile? */
export const coversBy = (tile, bands, k) => covers(layByBands(tile, bands, k), tile, 0.05);
