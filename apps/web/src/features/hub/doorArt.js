/**
 * THE DRAWINGS OF THE PAGES BEHIND A LESSON'S DOORS — Zéro standing, his head, the pale sky these pages share (the
 * lesson's home itself is drawn by `portArt.js` since 2026-12-17). PURE: every function returns an SVG string drawn in
 * code, in the hub's colours. Classes are prefixed `hb-` like hub.css / hubDoors.css, which animate them.
 * STUDENT_HUB.md §1quater.
 */
import { cloud, skyline } from './hubArt';
import { zHead } from './zeroBike';

const ZINK = '#16203d';
const CREAM = '#ffffff';

/** Zéro's head alone (he speaks from a panel). */
export const zFace = () => `<svg class="hb-zs" viewBox="0 0 100 100"><g transform="translate(50,56)">${zHead(0, 0, 0)}</g></svg>`;

/** Zéro standing: he points (default), walks (`hb-walk`) or cheers (`hb-cheer`). */
export function zStand(cls = '') {
  const L = (d, c, w) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  return `<svg class="hb-zw ${cls}" viewBox="0 0 130 200"><ellipse cx="62" cy="191" rx="42" ry="6" fill="rgba(22,32,61,.16)"/><g class="hb-zwb">
   <g class="hb-lgb">${L('M54 128L50 182', ZINK, 12)}${L('M54 128L50 182', '#c7cfea', 5)}${L('M42 186h18', ZINK, 10)}</g>
   <g class="hb-lgf">${L('M70 128L74 182', ZINK, 12)}${L('M70 128L74 182', CREAM, 5)}${L('M66 186h20', ZINK, 10)}${L('M66 186h20', '#e86fa3', 4)}</g>
   <g class="hb-arb">${L('M40 92L27 122', ZINK, 11)}${L('M40 92L27 122', CREAM, 4.5)}<circle cx="26" cy="125" r="7.5" fill="${CREAM}" stroke="${ZINK}" stroke-width="3"/></g>
   <rect x="37" y="74" width="50" height="56" rx="21" fill="${CREAM}" stroke="${ZINK}" stroke-width="4"/><ellipse cx="62" cy="102" rx="7.5" ry="9.5" fill="none" stroke="#19a3a8" stroke-width="4.5"/>
   <g class="hb-arf">${L('M86 92L110 76', ZINK, 11)}${L('M86 92L110 76', CREAM, 4.5)}<circle cx="113" cy="74" r="7.5" fill="${CREAM}" stroke="${ZINK}" stroke-width="3"/></g>
   ${zHead(62, 44, 6)}</g></svg>`;
}

/**
 * The sky of a page behind a door: the lesson's first hour, its pale town on the horizon and, under `road`, a pavement
 * (a page whose floor is lower than the stage passes a `road` past 732). It draws past the stage on every side.
 */
export function skyScene(road = 596) {
  return `<rect x="-700" y="-600" width="2766" height="1932" fill="url(#hb-g-dusk)"/><rect x="-700" y="-600" width="2766" height="601" fill="#cfd9ff"/>
  <circle cx="1180" cy="150" r="150" fill="#fff3c4" opacity=".4"/><circle cx="1180" cy="150" r="90" fill="#fff3c4"/>
  <g class="hb-drift">${cloud(230, 120, 1.2, 0.95)}${cloud(760, 70, 0.8, 0.9)}</g>
  <g transform="translate(-112)"><g opacity=".45">${skyline(1480, road, 60, 200, 61, '#c3cdf0', '#fff7d6')}</g><g opacity=".7">${skyline(1480, road, 30, 110, 18, '#dfe3f5', '#ffe9a8')}</g></g>
  <rect x="-700" y="${road}" width="2766" height="10" fill="#eceff8"/><rect x="-700" y="${road + 10}" width="2766" height="${1340 - road}" fill="url(#hb-g-eveRoad)"/><rect x="-700" y="${road + 8}" width="2766" height="4" fill="#9aa3c0"/>`;
}

