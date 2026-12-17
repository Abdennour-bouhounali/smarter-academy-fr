/**
 * THE QUAY AROUND THE GAMES (founder, 2026-12-17; docs/architecture/STUDENT_HUB.md §0bis) — the sea behind a sheet
 * (pause, fall, results) and the refuelling station: a pump on the quay, Zéro beside it. PURE: SVG strings, coloured by
 * the port's variables that `.mg` declares (madar.css). Nothing here is drawn on a board.
 */
import { zeroStand } from './zero.js';

const OUT = 'stroke="var(--on)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const wave = (x, y, w = 44) =>
  `<path d="M${x} ${y}q${w / 4}-8 ${w / 2} 0t${w / 2} 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
const boat = (x, y, s = 1, sail = 'var(--c3)') =>
  `<g transform="translate(${x} ${y}) scale(${s})" ${OUT}><path d="M0-70V-10"/><path d="M6-66L44-20H6Z" fill="${sail}"/><path d="M-6-56V-20H-30Z" fill="var(--card)"/><path d="M-46-10H50L36 14H-34Z" fill="var(--c2)"/></g>`;

/** The sea at the top of a sheet: 760 × 172, hung from its right edge (a narrow sheet shows its right part). What goes IN its <svg>. */
export const seaStrip = () =>
  `<path d="M-10 136H770V182H-10Z" fill="var(--c4)" ${OUT}/>${wave(80, 158)}${wave(250, 154)}${wave(400, 160)}${wave(520, 154)}${wave(640, 160)}${boat(690, 140, 0.82)}`;

/** The quay under the station: 2400 × 300 from its left edge, so a wide window shows more sea, never an edge. */
export const stationQuay = () => {
  const waves = Array.from({ length: 22 }, (_, k) => wave(120 + k * 108, 176 + (k % 3) * 14)).join('');
  return `<svg viewBox="0 0 2400 300" aria-hidden="true"><path d="M-10 146H2410V310H-10Z" fill="var(--c4)" ${OUT}/>${waves}<path d="M-10 232H2410V310H-10Z" fill="var(--sand)" ${OUT}/><path d="M-10 250H2410" fill="none" stroke="var(--on)" stroke-width="3" opacity=".25"/></svg>`;
};

const HEART = 'M12 21C4 15 2 11 2 7.6C2 4.6 4.3 2.6 7 2.6c2 0 3.6 1 5 3 1.4-2 3-3 5-3 2.7 0 5 2 5 5C22 11 20 15 12 21Z';

/**
 * The pump and Zéro, its hose in his hand: the pump shows a heart, a right answer gives one. `mood` as `zero.js › zFace`.
 * viewBox 0 0 340 330, the quay's ground at y = 306.
 */
export const stationArt = (mood = 'happy') =>
  `<svg viewBox="0 0 340 330" class="mg-zero" aria-hidden="true"><g ${OUT}>
    <path d="M286 130C330 130 326 250 290 246" fill="none" stroke-width="13"/><path d="M286 130C330 130 326 250 290 246" fill="none" stroke="var(--c3)" stroke-width="7"/>
    <rect x="158" y="290" width="152" height="20" rx="7" fill="var(--c2)"/>
    <rect x="172" y="72" width="124" height="220" rx="20" fill="var(--c1)"/>
    <path d="M186 72V56Q186 34 208 34H260Q282 34 282 56V72Z" fill="var(--card)"/><path d="M204 54H264" stroke-width="5"/>
    <rect x="188" y="90" width="92" height="84" rx="14" fill="var(--card)"/>
    <g transform="translate(203 101) scale(2.6)"><path d="${HEART}" fill="#f2708a" stroke-width="1.5"/></g>
    <rect x="188" y="190" width="92" height="22" rx="9" fill="var(--c2)"/>
    <path d="M196 234H272M196 254H250"/>
  </g>${zeroStand(88, 304, mood)}</svg>`;
