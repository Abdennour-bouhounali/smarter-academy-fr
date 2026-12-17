/**
 * THE EXAM DESK OF « BREVET BLANC » (founder, 2026-12-17: the look « Le port ») — what lies round the paper, and the
 * calculator of each part. Pure SVG strings coloured by the variables of `port.css`, like `hub/portArt.js`.
 */

/** The sheets under the paper (its box: x, y, w, h). */
export const underPaper = (x, y, w, h) =>
  [
    ['var(--c5)', 2.4],
    ['var(--c4)', -1.6],
  ]
    .map(
      ([fill, turn]) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="${fill}" transform="rotate(${turn} ${x + w / 2} ${y + h / 2})"/>`,
    )
    .join('');

/** A pencil lying on the desk, its point at the left; its middle at (x, y). */
export const pencil = (x, y, turn = -12) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})">` +
  '<path d="M-92-14H78V14H-92L-128 0Z" fill="var(--c2)"/><path d="M-92-14H78V14H-92Z" fill="var(--c3)"/><path d="M-92-5H78M-92 5H78" fill="none" opacity=".35"/>' +
  '<path d="M-118-4-128 0-118 4Z" fill="var(--on)"/>' +
  '<path d="M78-14H94V14H78Z" fill="var(--card)"/><path d="M94-14H110Q118-14 118-6V6Q118 14 110 14H94Z" fill="var(--c6)"/></g>';

/** An eraser beside it. */
export const eraser = (x, y) =>
  `<g transform="translate(${x} ${y}) rotate(8)"><rect x="-38" y="-19" width="76" height="38" rx="9" fill="var(--card)"/><path d="M-6-19H29Q38-19 38-10V10Q38 19 29 19H-6Z" fill="var(--c4)"/></g>`;

/** The calculator of a part (a box of 56 × 64), crossed when it stays in the bag. */
export const calculator = (allowed) =>
  '<g stroke="var(--on)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' +
  `<rect x="8" y="3" width="40" height="58" rx="8" fill="${allowed ? 'var(--c1)' : 'var(--card)'}"/>` +
  '<rect x="15" y="10" width="26" height="12" rx="3" fill="var(--card)"/>' +
  [31, 41, 51]
    .flatMap((y) => [18, 28, 38].map((x) => `<circle cx="${x}" cy="${y}" r="2.6" fill="var(--on)" stroke="none"/>`))
    .join('') +
  (allowed
    ? ''
    : '<path d="M3 58 53 8" stroke="var(--card)" stroke-width="11"/><path d="M3 58 53 8" stroke="#c2452d" stroke-width="5"/>') +
  '</g>';
