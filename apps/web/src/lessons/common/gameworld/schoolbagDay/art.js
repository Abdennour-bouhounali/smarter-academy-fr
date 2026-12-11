/**
 * « La pesée des cartables » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue
 * for shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage
 * start and the parcel run of the tests are kit2d's — Ligne Express's city, road, cargo bike and parcels, exactly
 * (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings: `field.js`.
 */
import { INK, barsSvg, boardOf } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), the strap of his schoolbag over a shoulder. */
export const face =
  () => `<rect x="5" y="18" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="27" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="30" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="30" width="8" height="11" rx="4" fill="#6ff0ff"/>
  <path d="M10 50q10 8 14 12" fill="none" stroke="#f4a259" stroke-width="5" stroke-linecap="round"/>
  <circle cx="32" cy="9" r="5" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M32 14v4" stroke="${INK}" stroke-width="2"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card and hands it the story): the weighings of the two
 * collèges the question names, side by side, on the same orthonormal board as every place — one cell is one bag.
 * Nothing of the answer: no group lit, no total, no percentage. What is drawn is the story's own
 * (`story.hook.surveys`: the axis and each collège's counts).
 */
export const hookBox = '0 0 560 282';
export const hook = (story) =>
  `<rect width="560" height="282" rx="14" fill="#f4f6fc"/>${story.hook.surveys.series
    .map(({ name, counts }, k) => {
      const gx = 40 + 280 * k;
      const G = boardOf({ gx, gy: 226, unit: 22, yMax: 9, id: `hook${k}` });
      return `${G.svg}${barsSvg(G, story.hook.surveys.axis, counts, 'is-token')}<text x="${gx}" y="270" class="sb-hookname">${name}</text>`;
    })
    .join('')}`;

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene (by the scale, the strip, the board). */
export const placeMode = () => '';
