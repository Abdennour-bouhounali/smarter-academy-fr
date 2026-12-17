/**
 * THE QUAY STAIRCASE OF « ESPACE BREVET » (founder, 2026-12-17: the look « Le port ») — one step per level, climbing
 * toward the flag, and the little boat that carries the paper of a whole brevet blanc. Pure SVG strings coloured by the
 * variables of `port.css`, like `portArt.js`.
 */
const QUAY_Y = 574;
const FROM = 372;
const STEP = 154; // a step holds its sheet…
const WIDE = 238; // …and the one he stands on holds Zéro beside it
const LOW = 530;
const RISE = 47;

/** Where the `n` steps stand, Zéro on the step `at`: `[{ x, y, w }]`, `y` the floor of the step. */
export const stairs = (n, at) =>
  Array.from({ length: n }, (_, k) => ({
    x: FROM + k * STEP + (k > at ? WIDE - STEP : 0),
    y: LOW - k * RISE,
    w: k === at ? WIDE : STEP,
  }));

const FACE = { passed: 'var(--c1)', next: 'var(--s6)', open: 'var(--c2)', locked: 'color-mix(in srgb,var(--c2) 35%,var(--card))' };

/** The steps, from their floor down to the quay. `states`: `passed`, `next`, `open` or `locked`. */
export const stairsArt = (steps, states) =>
  steps
    .map(({ x, y, w }, k) => {
      const stone = states[k] === 'locked' ? FACE.locked : 'var(--c2)';
      const joints = [];
      for (let row = 0, top = y + 16; top < QUAY_Y - 8; row++, top += 34) {
        if (row) joints.push(`M${x} ${top}H${x + w}`);
        for (let j = x + (row % 2 ? 38 : 76); j < x + w - 12; j += 76) joints.push(`M${j} ${top}V${Math.min(top + 34, QUAY_Y)}`);
      }
      return (
        `<rect x="${x}" y="${y}" width="${w}" height="${QUAY_Y - y}" fill="${stone}"/>` +
        `<path d="${joints.join('')}" fill="none" stroke-width="2.5" opacity=".22"/>` +
        `<rect x="${x - 4}" y="${y}" width="${w + 8}" height="16" rx="5" fill="${FACE[states[k]]}"/>`
      );
    })
    .join('');

/** The flag at the top of the stairs: green once every step is climbed. `x`, `y`: the foot of its pole. */
export const flagArt = (x, y, word, won) =>
  `<path d="M${x} ${y}V118" fill="none" stroke-width="6"/>` +
  `<path d="M${x} 120H${x - 124}L${x - 110} 140 ${x - 124} 160H${x}Z" fill="${won ? 'var(--acc)' : 'var(--card)'}"/>` +
  `<text class="pt-u" x="${x - 54}" y="147" font-size="21" text-anchor="middle"${won ? ' style="fill:var(--aon)"' : ''}>${word}</text>`;

/** The boat of the brevet blanc, its paper standing in it (a box of 132 × 112). */
export const paperBoat = () =>
  '<g stroke="var(--on)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' +
  '<path d="M38 8H82L98 24V80H38Z" fill="var(--card)"/><path d="M82 8V24H98" fill="none"/>' +
  '<path d="M48 24H70M48 38H86M48 52H78" fill="none" opacity=".45"/>' +
  '<path d="M2 66H130L110 106H22Z" fill="var(--c3)"/><path d="M10 80H122" fill="none"/></g>';
