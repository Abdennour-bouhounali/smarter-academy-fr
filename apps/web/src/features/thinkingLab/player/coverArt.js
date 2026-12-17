/**
 * The opening and the end of a challenge or a lesson of method, in the port (founder, 2026-12-17): the lighthouse of the
 * hall throws its beam over the sea, a sign stands in it, Zéro's boat waits beside. SVG strings for the player's stage
 * (1366 × 732), coloured by the variables of `features/hub/port.css`.
 */
import { cloud } from '../../hub/portArt';
import { zeroAt } from '../../hub/portZero';

const SEA_Y = 520;
const FLOOR = ['var(--c4)', 'var(--c5)', 'var(--c2)', 'var(--c3)', 'var(--c1)'];

const tower = () => {
  const half = (k) => 40 + k * 4;
  return (
    '<path d="M-40 590Q0 526 70 526H210Q280 530 330 590Z" fill="var(--sand)"/>' +
    FLOOR.map((c, k) => `<path d="M${140 - half(k)} ${276 + k * 52}H${140 + half(k)}L${140 + half(k + 1)} ${328 + k * 52}H${140 - half(k + 1)}Z" fill="${c}"/>`).join('') +
    '<path d="M88 276H192" stroke-width="8"/><rect x="104" y="222" width="72" height="50" rx="7" fill="var(--s6)"/>' +
    '<path d="M114 247Q140 218 166 247Q140 276 114 247Z" fill="var(--card)"/><circle cx="140" cy="247" r="9" fill="var(--k1)"/>' +
    '<path d="M94 222L140 184L186 222Z" fill="var(--k1)"/>'
  );
};
const ship = (hat, pose) =>
  `${zeroAt(pose, hat, -42, -90, 84)}<path d="M-66-14H66L46 26H-46Z" fill="var(--c3)"/><path d="M-58 2H58" fill="none"/>`;

/** The scene behind the sign; `won`: Zéro has his arms up. */
export const harbourOfTheLab = (hat, won = false) =>
  `${cloud(980, 110, 0.8)}${cloud(420, 150, 0.6)}` +
  `<path d="M178 228L1500 40V560L178 266Z" fill="var(--s6)" stroke="none" opacity=".85"/><path d="M178 228L1500 40M178 266L1500 560" fill="none" stroke="var(--c2)" stroke-width="4" stroke-dasharray="14 14"/>` +
  `<path d="M-20 ${SEA_Y}H1400V760H-20Z" fill="var(--c4)"/>` +
  [[380, 580], [300, 680], [1010, 690], [1250, 560], [560, 706], [60, 660]].map(([x, y]) => `<path d="M${x} ${y}q14-13 28 0t28 0" fill="none" stroke="#fff" stroke-width="5"/>`).join('') +
  tower() +
  `<g transform="translate(1170 622) scale(1.25)"><g class="pt-bob">${ship(hat, won ? 'cheer' : 'hello')}</g></g>`;
