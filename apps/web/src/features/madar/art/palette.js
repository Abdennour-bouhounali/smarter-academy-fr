/**
 * THE COLOURS OF « ESPACE JEUX » — the lesson's title-screen palette, the student hub's own (owner, 2026-12-09;
 * docs/architecture/STUDENT_HUB.md). One table for the canvases and the SVG drawings; `madar.css` carries the same
 * values as custom properties for the DOM. No dusk, no dark panel, no neon: pale decor, white cards, a thick blue line.
 */
export const C = Object.freeze({
  ink: '#16203d', // text, and Zéro's own outline
  line: '#3b6cf6', // every other outline
  lineD: '#2a50c8',
  cream: '#ffffff',
  sun: '#ffd25e',
  sunD: '#f2b84b',
  coral: '#e86fa3',
  rose: '#ff8fb1',
  turq: '#19a3a8',
  leaf: '#2fbf71',
  plum: '#7a6ff0',
  mut: '#5c6689',
  tint: '#eef2ff',
  pale: '#dfe6ff',
  rock: '#c3cdf0',
  rockD: '#aebdf3',
  sky0: '#cfd9ff',
  sky1: '#e6e3fd',
  sky2: '#ffe3d3',
  peach: '#ffd0bd',
  sand: '#fbeed2',
  mint: '#cdeeee',
  grass: '#9ad5b0',
  lilac: '#e6e3fd',
  blush: '#fde4ee',
  butter: '#fff3c4',
});

/** The lesson's own stack (kit2d/city.css), for canvas text too. */
export const FONT = "'Nunito','Ubuntu','Segoe UI',system-ui,sans-serif";

/** `#rrggbb` + alpha → `rgba(…)`. */
export function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
