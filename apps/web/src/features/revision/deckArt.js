/**
 * THE DESK OF « RÉVISION » (founder, 2026-12-17: the look « Le port ») — the two trays where he sorts his cards and the
 * pile under the card on the table. Pure SVG strings coloured by the variables of `port.css`, like `hub/portArt.js`.
 */
const card = (x, y, w, h, fill, turn) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${fill}" transform="rotate(${turn} ${x + w / 2} ${y + h / 2})"/>`;

const HUE = { again: 'var(--c3)', known: 'var(--c1)' };
const ARROW = { again: 'M-7 0H8M-7 0-1-6M-7 0-1 6', known: 'M-8 0H7M7 0 1-6M7 0 1 6' };
const TURN = [-5, 4, -2, 6, -4, 2];

/**
 * A tray of the desk (a box of 200 × 236): the cards he put there stand in it, its front carries its name, how many it
 * holds and the arrow of the keyboard that fills it. `can`: this card may go there now.
 */
export function trayArt(pile, n, name, line, can) {
  const hue = can ? HUE[pile] : `color-mix(in srgb,${HUE[pile]} 45%,var(--card))`;
  const inside = Math.min(n, 6);
  return (
    '<g stroke="var(--on)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' +
    `<path d="M26 110 40 78H160L174 110Z" fill="color-mix(in srgb,${hue} 78%,var(--k1))"/>` +
    Array.from({ length: inside }, (_, k) => card(48, 62 - (inside - 1 - k) * 9, 104, 88, 'var(--card)', TURN[k])).join(
      '',
    ) +
    `<path d="M4 108H196L186 218Q185 232 171 232H29Q15 232 14 218Z" fill="${hue}"/>` +
    `<g class="pt-sign"><rect x="24" y="126" width="152" height="88" rx="14" fill="var(--card)"/></g>` +
    `<text class="pt-u" x="100" y="157" font-size="24" text-anchor="middle">${name}</text>` +
    `<g transform="translate(46 188)"><rect x="-15" y="-15" width="30" height="30" rx="8" fill="${can ? 'var(--s6)' : 'var(--card)'}" stroke-width="2.5"/><path d="${ARROW[pile]}" fill="none"/></g>` +
    `<text class="pt-v" x="114" y="194" font-size="17" text-anchor="middle">${line}</text></g>`
  );
}

/** What is left under the card on the table: one, two or three edges (a box of 740 × 380). */
export const pileArt = (left) =>
  [
    ['var(--c5)', -2.6],
    ['var(--c4)', 2.2],
    ['var(--c3)', -1.1],
  ]
    .slice(3 - Math.min(3, left))
    .map(
      ([fill, turn]) =>
        `<rect x="4" y="4" width="732" height="372" rx="26" fill="${fill}" stroke="var(--on)" stroke-width="3" transform="rotate(${turn} 370 190)"/>`,
    )
    .join('');
