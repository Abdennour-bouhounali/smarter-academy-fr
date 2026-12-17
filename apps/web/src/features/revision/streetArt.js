/**
 * THE SHOPS OF THE CHAPTER'S QUAY (« Résumé du chapitre »; founder, 2026-12-17: the look « Le port ») — the houses of the
 * chapter's page with their shop window open: a roof and the lesson's number, a sign, an awning over the window, a door.
 * Pure SVG strings coloured by the variables of `port.css`, like `hub/portArt.js`. The words and the plates are the page's
 * (ChapterStreet.jsx), at the places `street.js` gives.
 */
import { zeroAt } from '../hub/portZero';
import { SHOP } from './street';

const CARD = 'var(--card)';
const HUE = ['var(--c1)', 'var(--c4)', 'var(--c3)', 'var(--c5)', 'var(--c2)', 'var(--c6)'];
const pale = (colour, part) => `color-mix(in srgb,${colour} ${part}%,var(--card))`;
const path = (d, fill = 'none', rest = '') => `<path d="${d}" fill="${fill}" ${rest}/>`;

const R = SHOP.roof;
// the roofs of the chapter's page, lower: the window needs the height
const ROOF = [
  (w) => path(`M-6 ${R}L${w / 2} -6L${w + 6} ${R}Z`, 'var(--s5)'),
  (w) => path(`M-5 ${R}L16 2H${w - 16}L${w + 5} ${R}Z`, 'var(--c5)'),
  (w) => path(`M0 ${R}V${R - 16}H${w * 0.24}V2H${w * 0.76}V${R - 16}H${w}V${R}Z`, 'var(--c2)'),
  (w) => path(`M8 ${R}Q${w / 2} ${-R * 0.9} ${w - 8} ${R}Z`, 'var(--c3)'),
  (w) => path(`M-5 ${R}L${w * 0.3} 0H${w * 0.7}L${w + 5} ${R}Z`, 'var(--c4)'),
  (w) => path(`M-6 ${R}L${w / 2} -6L${w + 6} ${R}Z`, 'var(--c1)'),
];

/** The awning: a scallop of the house's colour, a white one… */
function awning(w, hue) {
  const n = Math.max(5, Math.round((w - 12) / 30));
  const step = (w - 12) / n;
  const y = SHOP.pane.top;
  return Array.from({ length: n }, (_, k) =>
    path(`M${6 + k * step} ${y}h${step}v9a${step / 2} ${step / 2} 0 0 1 ${-step} 0Z`, k % 2 ? '#fff' : hue),
  ).join('');
}

/**
 * A lesson's house, `w` wide, its top left at (0, 0). `shut`: its shutter is down, its walls pale. `done`: a tick.
 */
export function shopArt({ k, w, number, shut = false, done = false }) {
  const { height, pane, door } = SHOP;
  const hue = HUE[k % HUE.length];
  const c = w / 2;
  const top = height - door + 8;
  return (
    ROOF[k % ROOF.length](w) +
    `<rect x="0" y="${R}" width="${w}" height="${height - R}" rx="5" fill="${shut ? pale(hue, 26) : hue}"/>` +
    `<rect x="10" y="${pane.top}" width="${w - 20}" height="${pane.bottom - pane.top}" rx="10" fill="${shut ? pale('var(--on)', 12) : pale('var(--c4)', 55)}"/>` +
    (shut
      ? Array.from({ length: 9 }, (_, i) =>
          path(`M12 ${pane.top + 34 + i * 29}H${w - 12}`, 'none', 'opacity=".35"'),
        ).join('')
      : '') +
    awning(w, shut ? pale(hue, 45) : hue) +
    path(`M16 ${height}V${top + 22}Q16 ${top} 39 ${top}T62 ${top + 22}V${height}Z`, shut ? CARD : 'var(--k1)') +
    `<circle cx="52" cy="${height - 26}" r="3" fill="${shut ? 'var(--on)' : CARD}"/>` +
    `<circle cx="${c}" cy="18" r="19" fill="${CARD}"/><text class="pt-u" x="${c}" y="26" font-size="22" text-anchor="middle">${number}</text>` +
    (done
      ? `<g transform="translate(${w - 4} ${R + 2})"><circle r="16" fill="var(--k2)"/><path d="M-7 1-2 6 7-5" fill="none" stroke="#fff" stroke-width="4"/></g>`
      : '')
  );
}

/** Zéro in his boat, his hull at (0, 0); he cheers when the game is won. */
export const rowing = (hat, cheer) =>
  `${zeroAt(cheer ? 'cheer' : 'hello', hat, -42, -90, 84)}<path d="M-66-14H66L46 26H-46Z" fill="var(--c3)"/><path d="M-58 2H58" fill="none"/>`;
