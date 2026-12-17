/**
 * THE SEA OF « BIENVENUE » (PortWelcome.jsx) — one island per class, nothing on it but plants: one more each year. Stage
 * 1258 × 712; plain functions returning svg markup, the colours are port.css's.
 */
import { zeroAt } from './portZero';

const wave = (x, y) => `<path d="M${x} ${y}q14-13 28 0t28 0" fill="none" stroke="#fff" stroke-width="5"/>`;
const coast = (w, h, dy, f) =>
  `<path d="M${-w} ${dy}C${-w * 1.02} ${-h * 0.8 + dy} ${-w * 0.4} ${-h * 1.15 + dy} ${w * 0.1} ${-h + dy}S${w * 1.05} ${-h * 0.5 + dy} ${w} ${h * 0.1 + dy} ${w * 0.3} ${h * 1.1 + dy} ${-w * 0.2} ${h + dy} ${-w * 0.98} ${h * 0.7 + dy} ${-w} ${dy}Z" fill="${f}"/>`;
const tree = ([x, y, r]) =>
  `<ellipse cx="${x}" cy="${y + 1}" rx="${r * 0.75}" ry="${r * 0.2}" fill="var(--on)" stroke="none" opacity=".16"/><path d="M${x} ${y}V${y - r}" fill="none" stroke-width="5"/><circle cx="${x}" cy="${y - r * 1.7}" r="${r}" fill="var(--s5)"/>`;
const SPROUT =
  '<ellipse cx="0" cy="27" rx="17" ry="5" fill="var(--on)" stroke="none" opacity=".16"/><path d="M0 26V8" fill="none"/><path d="M0 10c-18 0-20-14-18-16 15 0 18 9 18 16Zc18 0 20-14 18-16-15 0-18 9-18 16Z" fill="var(--c1)"/>';
const TREES = [[-8, 22, 27], [58, 34, 24], [-68, 32, 23], [26, 50, 20], [-36, 54, 19]]; // prettier-ignore

/** The island of the class `k`, drawn round 0,0 (viewBox -140 -100 280 200). `soon`: sand and one sprout. */
export const classIsle = (k, soon) =>
  `<ellipse cx="0" cy="22" rx="139" ry="76" fill="#fff" stroke="none" opacity=".5"/>${coast(126, 62, 15, 'var(--c2)')}${coast(126, 62, 0, soon ? 'var(--sand)' : 'var(--c1)')}${
    soon
      ? SPROUT
      : TREES.slice(0, Math.min(k + 2, TREES.length))
          .sort((a, b) => a[1] - b[1])
          .map(tree)
          .join('')
  }`;

/** The open sea round the islands, the dotted way from one to the next, and Zéro in his boat. */
export const openSea = (centres, hat) =>
  [[-260, 180], [-90, 420], [150, 628], [330, 236], [622, 214], [905, 226], [1120, 190], [980, 640], [1330, 330], [1480, 560], [420, 654], [-420, 600]].map(([x, y]) => wave(x, y)).join('') + // prettier-ignore
  (centres.length > 1 ? `<path d="M${centres[0]} 332H${centres[centres.length - 1]}" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="3 16"/>` : '') +
  `<g class="pt-bob">${zeroAt('point', hat, 571, 556, 104)}<path d="M532 650H716L692 702H556Z" fill="var(--c3)"/><path d="M542 670H706" fill="none"/></g>`;
