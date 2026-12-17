/**
 * The two characters of a voiced challenge, drawn in code (SVG strings, as `features/hub/portArt.js`): Zéro standing,
 * who tells the problem and asks; Sophie, the mathematician who thinks aloud (owner, 2026-12-14).
 */
const INK = '#16203d';
const CREAM = '#fff';
const L = (d, c, w) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;

const head = (cx, cy, look) => `<line x1="${cx - 8}" y1="${cy - 26}" x2="${cx - 12}" y2="${cy - 42}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cx="${cx - 12}" cy="${cy - 46}" r="6.5" fill="#ffd25e" stroke="${INK}" stroke-width="3"/>
<rect x="${cx - 42}" y="${cy - 9}" width="10" height="18" rx="5" fill="#19a3a8" stroke="${INK}" stroke-width="3"/><rect x="${cx + 32}" y="${cy - 9}" width="10" height="18" rx="5" fill="#19a3a8" stroke="${INK}" stroke-width="3"/>
<ellipse cx="${cx}" cy="${cy}" rx="36" ry="29" fill="${CREAM}" stroke="${INK}" stroke-width="4"/><ellipse cx="${cx + look}" cy="${cy + 2}" rx="25" ry="19" fill="${INK}"/>
<ellipse class="eye" cx="${cx + look - 9}" cy="${cy}" rx="4.6" ry="6.8" fill="#6ff0ff"/><ellipse class="eye" cx="${cx + look + 10}" cy="${cy}" rx="4.6" ry="6.8" fill="#6ff0ff"/>
<path d="M${cx + look - 7} ${cy + 11}q8 6 16 0" fill="none" stroke="#6ff0ff" stroke-width="2.6" stroke-linecap="round"/>`;

export const zeroStanding = () => `<svg viewBox="0 0 130 200" aria-hidden="true"><ellipse cx="62" cy="191" rx="42" ry="6" fill="rgba(22,32,61,.16)"/><g class="zwb">
${L('M54 128L50 182', INK, 12)}${L('M54 128L50 182', '#c7cfea', 5)}${L('M42 186h18', INK, 10)}${L('M70 128L74 182', INK, 12)}${L('M70 128L74 182', CREAM, 5)}${L('M66 186h20', INK, 10)}${L('M66 186h20', '#e86fa3', 4)}
${L('M40 92L27 122', INK, 11)}${L('M40 92L27 122', CREAM, 4.5)}<circle cx="26" cy="125" r="7.5" fill="${CREAM}" stroke="${INK}" stroke-width="3"/>
<rect x="37" y="74" width="50" height="56" rx="21" fill="${CREAM}" stroke="${INK}" stroke-width="4"/><ellipse cx="62" cy="102" rx="7.5" ry="9.5" fill="none" stroke="#19a3a8" stroke-width="4.5"/>
<g class="arf">${L('M86 92L110 76', INK, 11)}${L('M86 92L110 76', CREAM, 4.5)}<circle cx="113" cy="74" r="7.5" fill="${CREAM}" stroke="${INK}" stroke-width="3"/></g>${head(62, 44, -6)}</g></svg>`;

export const sophiePortrait = () => `<svg viewBox="0 0 150 150" aria-hidden="true"><circle cx="75" cy="75" r="70" fill="#efeaff" stroke="#7a6ff0" stroke-width="5"/>
<path d="M26 150q4-42 49-42t49 42z" fill="#7a6ff0" stroke="${INK}" stroke-width="3.5"/>
<circle cx="75" cy="28" r="17" fill="#4a3f8f" stroke="${INK}" stroke-width="3.5"/>
<path d="M38 78q-4-44 37-44t37 44q-6-22-37-24t-37 24z" fill="#4a3f8f" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
<ellipse cx="75" cy="78" rx="33" ry="36" fill="#ffdcc6" stroke="${INK}" stroke-width="3.5"/>
<path d="M43 66q10-22 32-20t32 20q-14-10-32-10t-32 10z" fill="#4a3f8f" stroke="${INK}" stroke-width="3"/>
<g fill="#fff" stroke="${INK}" stroke-width="3"><circle cx="62" cy="76" r="10"/><circle cx="88" cy="76" r="10"/></g><path d="M72 76h6" stroke="${INK}" stroke-width="3"/>
<circle cx="62" cy="77" r="3" fill="${INK}"/><circle cx="88" cy="77" r="3" fill="${INK}"/>
<ellipse class="mouth" cx="75" cy="98" rx="8" ry="2.6" fill="#c9447f" stroke="${INK}" stroke-width="2.4"/></svg>`;
