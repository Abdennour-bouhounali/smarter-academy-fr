/**
 * « Le stand du club sciences » — the people of the story drawn in a place's scene, at their size: Zéro standing (the
 * world's runner, `art.js`), Inès of the club in its teal T-shirt. Their feet on (x, y). SVG strings.
 */
import { runner } from '../art';

const INK = '#16203d';

/** Zéro standing in a place, his feet on (x, y). */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-ss-zero>${runner('stand')}</g>`;

/** Inès, of the science club: her feet on (x, y); her name under her. */
export const inesSvg = (x, y, name = 'Inès') => `<g transform="translate(${x} ${y})" data-ss-ines>
    <path d="M-12 -46v40M12 -46v40" stroke="#3a4a6b" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-4" rx="10" ry="5" fill="${INK}"/><ellipse cx="12" cy="-4" rx="10" ry="5" fill="${INK}"/>
    <path d="M-26 -108q26 -12 52 0l-4 64h-44z" fill="#19a3a8" stroke="${INK}" stroke-width="3"/>
    <text x="0" y="-74" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">CLUB</text>
    <path d="M-26 -104q-14 24 -8 48M26 -104q14 24 8 48" fill="none" stroke="#e7b48f" stroke-width="7" stroke-linecap="round"/>
    <circle cx="0" cy="-128" r="20" fill="#e7b48f" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="#4a2f22"/>
    <path d="M18 -132q10 18 4 34" fill="none" stroke="#4a2f22" stroke-width="7" stroke-linecap="round"/>
    <circle cx="-7" cy="-128" r="2.5" fill="${INK}"/><circle cx="7" cy="-128" r="2.5" fill="${INK}"/>
    <path d="M-6 -119q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <text x="0" y="16" text-anchor="middle" class="ss-name">${name}</text>
  </g>`;
