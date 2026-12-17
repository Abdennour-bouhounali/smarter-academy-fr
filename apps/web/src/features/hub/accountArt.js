/**
 * THE STUDENT'S DESK (« Mon compte »; founder, 2026-12-17) — what lies on it beside his card: his parent's phone, the
 * switches of his space. Pure SVG strings coloured by the variables of `port.css`, like `portArt.js`.
 */
const CARD = 'var(--card)';
const bx = (x, y, w, h, r, f, e = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const pa = (d, f = 'none', e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const ci = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;

/** His parent's phone (a box of 120): `on`, the link is alive and the heart is lit. */
export const phone = (on) =>
  `<g transform="rotate(-8 60 60)">${bx(29, 4, 62, 112, 13, 'var(--k1)')}${bx(36, 16, 48, 82, 5, CARD)}${pa('M54 10H66', 'none', 'stroke="#fff"')}${ci(60, 107, 3, CARD, 'stroke="none"')}` +
  `${pa('M60 76C46 65 43 58 43 52C43 46 47 42 52 42C56 42 58 44 60 47C62 44 64 42 68 42C73 42 77 46 77 52C77 58 74 65 60 76Z', on ? 'var(--c3)' : 'none', on ? '' : 'stroke-dasharray="5 6"')}</g>`;

/** The board of switches (a box of 120): the first one follows his sound. */
export const switches = (sound) => {
  const row = (y, right, f) =>
    bx(26, y, 46, 22, 11, right ? f : CARD) + ci(right ? 61 : 37, y + 11, 11, CARD) + pa(`M84 ${y + 11}H94`);
  return (
    bx(10, 10, 100, 100, 18, 'var(--c5)') + row(22, sound, 'var(--s5)') + row(50, true, 'var(--c4)') + row(78, false)
  );
};
