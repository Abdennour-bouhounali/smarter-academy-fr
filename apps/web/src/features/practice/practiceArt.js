/**
 * THE HARBOUR OF A LESSON'S EXERCISES (founder, 2026-12-17: « redesign all the remaining pages ») — a sailing boat per
 * level, its sail saying what the level holds, its hull being the key that opens it; on the quay, the medals and the
 * spyglass. Pure SVG strings coloured by the variables of `port.css`, like `portArt.js`. Universal: nothing here is
 * taken from a lesson.
 */
import { fitText } from '../hub/portArt';

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const HUE = ['var(--c1)', 'var(--c4)', 'var(--c3)', 'var(--c5)', 'var(--c2)', 'var(--c6)'];
const CARD = 'var(--card)';
const words = (lines, x, y, size, cls = 'pt-u', extra = '', anchor = 'middle') =>
  `<text class="${cls}" x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" ${extra}>${[]
    .concat(lines)
    .map((line, k) => `<tspan x="${x}" dy="${k ? size * 1.14 : 0}">${esc(line)}</tspan>`)
    .join('')}</text>`;

/* ---------- the three medals ---------- */
// face, rim of the disc
const METAL = { gold: ['#ffd25e', '#f2b84b'], silver: ['#e6ecf0', '#c3ced6'], bronze: ['#eda871', '#d0843c'] };
/** A medal in a box of 80 × 104: its ribbon, its disc, a star. */
export const medalArt = (kind) => {
  const [face, rim] = METAL[kind] ?? METAL.bronze;
  return `<path d="M16 2H38L48 42H28Z" fill="var(--c4)"/><path d="M64 2H42L32 42H52Z" fill="var(--k1)"/><circle cx="40" cy="68" r="32" fill="${rim}"/><circle cx="40" cy="68" r="23" fill="${face}" stroke-width="2.5"/><path d="M40 53l4.6 9.6 10.4 1.4-7.6 7.3 1.9 10.4-9.3-5-9.3 5 1.9-10.4-7.6-7.3 10.4-1.4Z" fill="${CARD}" stroke-width="2.5"/>`;
};

/* ---------- the water and the quay ---------- */
const SEA_Y = 454;
const QUAY_TOP = 590;
const WAVES = [[226, 568], [466, 575], [706, 566], [948, 574], [1188, 568], [-190, 520], [-420, 570], [1400, 500], [1620, 560]]; // prettier-ignore
/** The sea where the boats wait, and the quay in front of it. */
export const anchorage = () =>
  `<rect x="-1200" y="${SEA_Y}" width="3700" height="400" fill="var(--c4)"/>` +
  WAVES.map(([x, y]) => `<path d="M${x} ${y}q14-13 28 0t28 0" fill="none" stroke="#fff" stroke-width="5"/>`).join('') +
  `<rect x="-1200" y="${QUAY_TOP}" width="3700" height="1100" fill="var(--c2)"/><path d="M-1200 ${QUAY_TOP + 20}H2500" fill="none" opacity=".3"/>` +
  Array.from({ length: 40 }, (_, k) => `<path d="M${-1180 + k * 90} ${QUAY_TOP + 2}v16" fill="none" opacity=".25"/>`).join('');

/* ---------- a level, a boat ---------- */
/** Where the `n` boats wait: the middle of each, and its width. */
export function moorings(n) {
  const pitch = Math.min(1194 / Math.max(1, n), 290);
  return Array.from({ length: n }, (_, k) => ({ c: 629 + (k - (n - 1) / 2) * pitch, w: pitch - 22 }));
}
const padlock = (x, y) =>
  `<path d="M${x - 11} ${y - 4}V${y - 14}a11 11 0 0 1 22 0V${y - 4}" fill="none" stroke-width="4"/><rect x="${x - 17}" y="${y - 5}" width="34" height="26" rx="7" fill="var(--c2)"/><circle cx="${x}" cy="${y + 7}" r="3" fill="var(--on)"/>`;
const tick = (x, y) =>
  `<g transform="translate(${x} ${y}) scale(.9)"><circle r="20" fill="var(--k2)"/><path d="M-9 1-3 7 9-6" fill="none" stroke="#fff" stroke-width="4.5"/></g>`;

/**
 * A level's boat. `look`: `next` (the one advised: a flag, a green hull), `open`, `done` (a tick), `locked` (its sail
 * pale, why it is shut written on it). `count`: `[done, of]`, `null` when nothing is followed; `sub`: what is counted;
 * `note`: a last line (how many come from the exam); `medals`: what he won there, `{ gold, silver, bronze }`.
 */
export function levelBoat({ k, number, name, look, count = null, sub = '', note = '', why = '', medals = null, keyWord = '', c, w }) {
  const locked = look === 'locked';
  const hue = HUE[k % HUE.length];
  const half = w / 2;
  const sail = half - 14;
  const top = 198;
  const foot = 452;
  const inner = sail * 2 - 22;
  const title = fitText(name, inner, 2, 22, 16);
  let y = top + 52;
  const put = (lines, size, cls, gap, extra) => {
    const drawn = words(lines, c, y + size * 0.8, size, cls, extra);
    y += [].concat(lines).length * size * 1.14 + gap;
    return drawn;
  };
  let say = put(title.lines, title.size, 'pt-u', 12);
  if (locked) {
    const reason = fitText(why, inner, 6, 16, 14);
    say += put(reason.lines, reason.size, 'pt-v', 0, 'style="fill:var(--ons)"');
  } else {
    if (count) say += put(`${count[0]} / ${count[1]}`, 40, 'pt-u', 0);
    if (sub) say += put(fitText(sub, inner, 2, 16, 14).lines, 16, 'pt-v', 9, 'style="fill:var(--ink)"');
    if (note) {
      const said = fitText(note, inner, 2, 15, 14);
      say += put(said.lines, said.size, 'pt-v', 0, 'style="fill:var(--ink)"');
    }
  }
  const won = medals ? ['gold', 'silver', 'bronze'].filter((m) => medals[m] > 0) : [];
  const fill = locked ? `color-mix(in srgb,${hue} 24%,${CARD})` : hue;
  const hull = look === 'next' ? ['var(--acc)', 'var(--ad)', '#fff'] : locked ? [`color-mix(in srgb,var(--c3) 22%,${CARD})`, 'none', 'var(--soft)'] : [CARD, 'var(--c3)', 'var(--ink)']; // prettier-ignore
  const label = keyWord ? fitText(keyWord, w - (look === 'next' ? 76 : 48), 1, look === 'next' ? 23 : 20, 16) : null;
  return (
    `<path d="M${c} ${top - 32}V472" fill="none" stroke-width="7"/>` +
    (look === 'next' ? `<path d="M${c + 3} ${top - 54}L${c + 62} ${top - 36}L${c + 3} ${top - 18}Z" fill="var(--acc)"/><path d="M${c} ${top - 54}V${top}" fill="none" stroke-width="7"/>` : '') +
    // the sail, full of wind
    `<path class="pt-sail" d="M${c - sail} ${top}H${c + sail}Q${c + sail + 15} ${(top + foot) / 2} ${c + sail} ${foot}Q${c} ${foot - 18} ${c - sail} ${foot}Q${c - sail - 15} ${(top + foot) / 2} ${c - sail} ${top}Z" fill="${fill}"/>` +
    `<path d="M${c - sail - 10} ${top}H${c + sail + 10}" fill="none" stroke-width="8"/>` +
    `<circle cx="${c}" cy="${top + 8}" r="27" fill="${locked ? CARD : look === 'next' ? 'var(--s6)' : CARD}"/>` +
    words(number, c, top + 19, 31) +
    say +
    (won.length
      ? won
          .map((m, i) => {
            const x = c + (i - (won.length - 1) / 2) * 58;
            return `<svg x="${x - 24}" y="${foot - 48}" width="22" height="29" viewBox="0 0 80 104" stroke-width="6">${medalArt(m)}</svg>${words(medals[m], x + 10, foot - 27, 19)}`;
          })
          .join('')
      : '') +
    // the hull: the key of the level
    `<g class="pt-hull"><path d="M${c - half} 476H${c + half}L${c + half - 26} 550H${c - half + 26}Z" fill="${hull[0]}"/>` +
    (hull[1] === 'none' ? '' : `<path d="M${c - half + 23} 541H${c + half - 23}L${c + half - 26} 550H${c - half + 26}Z" fill="${hull[1]}" stroke="none"/><path d="M${c - half} 476H${c + half}L${c + half - 26} 550H${c - half + 26}Z" fill="none"/>`) +
    (look === 'next' && label ? `<path d="M${c - label.lines[0].length * label.size * 0.27 - 20} 502v20l16-10Z" fill="#fff" stroke="#fff" stroke-width="4"/>` : '') +
    (label ? words(label.lines[0], c + (look === 'next' ? 12 : 0), 520, label.size, 'pt-u', `style="fill:${hull[2]}"`) : '') +
    '</g>' +
    (locked ? padlock(c, 508) : '') +
    (look === 'done' ? tick(c + sail - 4, top + 6) : '')
  );
}

/* ---------- on the quay ---------- */
const spyglass =
  '<g transform="rotate(-24 60 44)"><rect x="4" y="30" width="34" height="26" rx="5" fill="var(--c2)"/><rect x="34" y="26" width="38" height="34" rx="5" fill="var(--c5)"/><rect x="68" y="21" width="46" height="44" rx="6" fill="var(--k1)"/><path d="M104 21V65" fill="none" stroke="#fff" opacity=".6"/></g><path d="M60 62 38 102M60 62 84 102M60 58V96" fill="none" stroke-width="5"/>';
/** A thing on the quay and its plate: what it opens is said on it. `art`: `medals` (with their counts) or `glass`. */
export function quayThing({ x, name, line, art, counts = null, w = 350 }) {
  const wide = art === 'medals' ? 204 : 132;
  const title = fitText(name, w - 40, 1, 25, 17);
  const drawn =
    art === 'medals'
      ? ['gold', 'silver', 'bronze']
          .map((m, i) => `<svg x="${x + i * 66}" y="600" width="54" height="70" viewBox="0 0 80 104" stroke-width="4.4">${medalArt(m)}</svg>${words(counts?.[m] ?? 0, x + 27 + i * 66, 694, 22)}`) // prettier-ignore
          .join('')
      : `<svg x="${x}" y="594" width="120" height="104" viewBox="0 0 120 104" overflow="visible">${spyglass}</svg>`;
  return `${drawn}<g class="pt-sign"><rect x="${x + wide}" y="614" width="${w}" height="72" rx="18" fill="${CARD}"/></g>${words(title.lines[0], x + wide + 20, 647, title.size, 'pt-u', '', 'start')}${words(line, x + wide + 20, 672, 16, 'pt-v', '', 'start')}`;
}
