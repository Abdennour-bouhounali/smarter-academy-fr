/**
 * ZÉRO ON HIS CARGO BIKE — the hub's drawing of the robot (owner, 2026-12-09), alone in its file because TWO places draw
 * it: the hub (`hubArt.js`, `HubStage › Zero`) and the lesson's loading screen (`gameworld/WorldLoading.jsx`, which is in
 * the ENTRY bundle: it must not bring the hub's scenes with it). PURE: an SVG string drawn in code. Its classes are
 * `hb-…`; hub.css animates them in the hub, worldLoading.css on the loading screen.
 */
const CREAM = '#ffffff';
const ZINK = '#16203d';

export const zHead=(cx,cy,look=8)=>`
  <line x1="${cx-8}" y1="${cy-26}" x2="${cx-12}" y2="${cy-42}" stroke="${ZINK}" stroke-width="4" stroke-linecap="round"/>
  <circle class="hb-antb" cx="${cx-12}" cy="${cy-46}" r="6.5" fill="#ffd25e" stroke="${ZINK}" stroke-width="3"/>
  <rect x="${cx-42}" y="${cy-9}" width="10" height="18" rx="5" fill="#19a3a8" stroke="${ZINK}" stroke-width="3"/>
  <rect x="${cx+32}" y="${cy-9}" width="10" height="18" rx="5" fill="#19a3a8" stroke="${ZINK}" stroke-width="3"/>
  <ellipse cx="${cx}" cy="${cy}" rx="36" ry="29" fill="${CREAM}" stroke="${ZINK}" stroke-width="4"/>
  <path d="M${cx-24} ${cy-16}q10-9 24-9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="${cx+look}" cy="${cy+2}" rx="25" ry="19" fill="${ZINK}"/>
  <ellipse class="hb-eye" cx="${cx+look-9}" cy="${cy}" rx="4.6" ry="6.8" fill="#6ff0ff"/>
  <ellipse class="hb-eye" cx="${cx+look+10}" cy="${cy}" rx="4.6" ry="6.8" fill="#6ff0ff"/>
  <path d="M${cx+look-7} ${cy+11}q8 6 16 0" fill="none" stroke="#6ff0ff" stroke-width="2.6" stroke-linecap="round"/>`;
export function zb(cls = '', attrs = '', wave = false) {
  const F='M64 198L108 128L124 198ZM108 132L164 126M124 198H252L272 204M164 104L174 192';
  return `<svg class="hb-zb ${cls}" ${attrs} viewBox="0 0 330 270"><g transform="translate(0,30)">
  <ellipse cx="166" cy="236" rx="130" ry="8" fill="rgba(22,32,61,.16)"/>
  <g class="hb-speed" stroke="${CREAM}" stroke-width="5" stroke-linecap="round"><path d="M2 120h34M-8 160h28M6 204h22"/></g>
  <path class="hb-cone" d="M262 150L470 84V236Z" fill="url(#hb-g-cone)"/>
  <g><circle class="hb-tyre" cx="64" cy="198" r="39.5" fill="none" stroke="${CREAM}" stroke-width="2"/><circle cx="64" cy="198" r="34" fill="none" stroke="${ZINK}" stroke-width="9"/><circle cx="64" cy="198" r="27.5" fill="none" stroke="${CREAM}" stroke-width="2.5"/>
    <g class="hb-spokes"><path d="M64 171V225M37 198H91M45 179L83 217M83 179L45 217" stroke="${ZINK}" stroke-width="2.6"/></g></g>
  <g><circle class="hb-tyre" cx="272" cy="204" r="33.5" fill="none" stroke="${CREAM}" stroke-width="2"/><circle cx="272" cy="204" r="28" fill="none" stroke="${ZINK}" stroke-width="9"/><circle cx="272" cy="204" r="21.5" fill="none" stroke="${CREAM}" stroke-width="2.5"/>
    <g class="hb-spokes"><path d="M272 182V226M250 204H294M256.5 188.5L287.5 219.5M287.5 188.5L256.5 219.5" stroke="${ZINK}" stroke-width="2.6"/></g></g>
  <g class="hb-bob">
    <g class="hb-legb" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M108 112L134 148L120 192" stroke="${ZINK}" stroke-width="12"/><path d="M108 112L134 148L120 192" stroke="#c7cfea" stroke-width="5"/></g>
    <path d="${F}" fill="none" stroke="${ZINK}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${F}" fill="none" stroke="#e86fa3" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="188" y="104" width="30" height="30" rx="3" fill="#19a3a8" stroke="${ZINK}" stroke-width="3.5"/><path d="M203 104v30M188 118h30" stroke="${CREAM}" stroke-width="3"/>
    <rect x="216" y="92" width="28" height="42" rx="3" fill="#e9c08f" stroke="${ZINK}" stroke-width="3.5" transform="rotate(6 230 113)"/><path d="M219 106l26 3" stroke="${CREAM}" stroke-width="3"/>
    <path d="M176 134H254L246 192H184Z" fill="#e86fa3" stroke="${ZINK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M180 150H252" stroke="${ZINK}" stroke-width="3"/><path d="M204 164l9 8-9 8M220 164l9 8-9 8" fill="none" stroke="#ffd25e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="258" cy="150" r="7.5" fill="#fff3c4" stroke="${ZINK}" stroke-width="3"/>
    <rect x="86" y="116" width="46" height="12" rx="6" fill="${ZINK}"/>
    <path d="M150 100L176 96" stroke="${ZINK}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="124" cy="198" r="9" fill="${ZINK}"/><g class="hb-crank"><path d="M124 198V216" stroke="${ZINK}" stroke-width="5"/><rect x="114" y="214" width="20" height="6" rx="3" fill="${ZINK}"/></g>
    ${wave?`<g class="hb-wavearm"><path d="M92 82L70 52" stroke="${ZINK}" stroke-width="11" stroke-linecap="round"/><path d="M92 82L70 52" stroke="${CREAM}" stroke-width="4.5" stroke-linecap="round"/><circle cx="68" cy="48" r="8" fill="${CREAM}" stroke="${ZINK}" stroke-width="3"/></g>`:''}
    <rect x="84" y="64" width="50" height="54" rx="21" fill="${CREAM}" stroke="${ZINK}" stroke-width="4"/>
    <ellipse cx="112" cy="92" rx="7.5" ry="9.5" fill="none" stroke="#19a3a8" stroke-width="4.5"/>
    <g class="hb-legf" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M108 112L140 150L127 202" stroke="${ZINK}" stroke-width="12"/><path d="M108 112L140 150L127 202" stroke="${CREAM}" stroke-width="5"/><path d="M116 206h24" stroke="${ZINK}" stroke-width="10"/><path d="M116 206h24" stroke="#e86fa3" stroke-width="4"/></g>
    <path d="M126 84Q148 84 160 98" fill="none" stroke="${ZINK}" stroke-width="11" stroke-linecap="round"/><path d="M126 84Q148 84 160 98" fill="none" stroke="${CREAM}" stroke-width="4.5" stroke-linecap="round"/><circle cx="162" cy="99" r="7.5" fill="${CREAM}" stroke="${ZINK}" stroke-width="3"/>
    ${zHead(116,34)}
  </g></g></svg>`}
