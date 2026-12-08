/**
 * « LA CHAMBRE FORTE » — THE SKIN the vault's lessons give the flat engine (`yard.skin`, `slabYard/engine/core.js`):
 * the scenery drawn once behind everything (a bank's strong room: a wall of deposit boxes, two lamps, the great round
 * door), the progress drawn in it (one bolt of the great door slides per key forged; the door opens when the lesson is
 * done), and the words that name the place. Colours are the skin's own (`vault.css`, `[data-skin='vault']`).
 */
const boxes = () => {
  let out = '';
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 22; c++) {
      const x = -40 + c * 66,
        y = 150 + r * 86;
      if (x > 920 && x < 1260 && y < 400) continue; // the great door stands there
      out += `<rect x="${x}" y="${y}" width="58" height="76" rx="6" fill="var(--vbox)" stroke="var(--vboxEdge)" stroke-width="2"/><circle cx="${x + 29}" cy="${y + 46}" r="5" fill="var(--vbrass)"/><rect x="${x + 16}" y="${y + 14}" width="26" height="8" rx="3" fill="var(--vboxEdge)"/>`;
    }
  return out;
};
const lampOf = (x) =>
  `<path d="M${x} 0v70" stroke="var(--vbrassD)" stroke-width="5"/><path d="M${x - 46} 108q46 -70 92 0z" fill="var(--vbrass)"/><ellipse cx="${x}" cy="112" rx="34" ry="9" fill="var(--vglow)"/><path d="M${x - 40} 116L${x - 150} 598H${x + 150}L${x + 40} 116z" fill="var(--vglow)" opacity=".12"/>`;

const VAULT_SCENE = `<svg viewBox="0 0 1366 768" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="vl-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--vwall1)"/><stop offset="1" stop-color="var(--vwall2)"/></linearGradient>
  <radialGradient id="vl-door" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="var(--vdoor1)"/><stop offset="1" stop-color="var(--vdoor2)"/></radialGradient></defs>
  <rect x="-1400" y="-900" width="4166" height="1668" fill="url(#vl-wall)"/>
  ${boxes()}
  ${lampOf(250)}${lampOf(700)}
  <g id="sy-build"></g>
  <rect x="-1400" y="598" width="4166" height="1100" fill="var(--ground)"/><rect x="-1400" y="598" width="4166" height="8" fill="var(--groundEdge)"/>
  <path d="M-1400 690H2766" stroke="var(--groundEdge)" stroke-width="3" stroke-dasharray="60 40" opacity=".5"/></svg>`;

/** The great door, from the save alone: `floors` bolts slid out of `total`; `done` swings it open on the light. */
function vaultBuild({ floors, total, done }) {
  const [cx, cy, R] = [1090, 262, 112];
  let out = `<circle cx="${cx}" cy="${cy}" r="${R + 22}" fill="var(--vbrassD)"/>`;
  if (done) {
    out += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="var(--vglow)"/><circle cx="${cx}" cy="${cy}" r="${R - 30}" fill="#fff" opacity=".55"/>`;
    out += `<ellipse cx="${cx + R + 4}" cy="${cy}" rx="24" ry="${R}" fill="url(#vl-door)" stroke="var(--vbrassD)" stroke-width="6"/>`;
    return out;
  }
  out += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#vl-door)" stroke="var(--vbrass)" stroke-width="8"/>`;
  out += `<circle cx="${cx}" cy="${cy}" r="${R - 30}" fill="none" stroke="var(--vbrassD)" stroke-width="4" stroke-dasharray="14 10"/>`;
  // the wheel
  out += `<circle cx="${cx}" cy="${cy}" r="30" fill="var(--vbrass)" stroke="var(--vbrassD)" stroke-width="6"/>`;
  for (let k = 0; k < 6; k++) {
    const t = (k * Math.PI) / 3;
    out += `<path d="M${cx} ${cy}L${cx + Math.cos(t) * 52} ${cy + Math.sin(t) * 52}" stroke="var(--vbrassD)" stroke-width="9" stroke-linecap="round"/>`;
  }
  // one bolt per key, round the rim: slid (green, pulled in) or shut (brass, out)
  for (let k = 0; k < total; k++) {
    const t = -Math.PI / 2 + (k * 2 * Math.PI) / Math.max(total, 1);
    const open = k < floors;
    const r = open ? R - 20 : R + 6;
    const x = cx + Math.cos(t) * r,
      y = cy + Math.sin(t) * r;
    out += `<circle cx="${x}" cy="${y}" r="15" fill="${open ? 'var(--ok)' : 'var(--vbrass)'}" stroke="var(--vbrassD)" stroke-width="5"/>`;
    out += `<text x="${x}" y="${y + 6}" text-anchor="middle" font-size="16" font-weight="800" fill="#2b2110">${open ? '✓' : k + 1}</text>`;
  }
  return out;
}

export const VAULT_SKIN = {
  id: 'vault',
  scene: VAULT_SCENE,
  build: vaultBuild,
  words: {
    betAsk: 'Avant de toucher à la serrure, fais ton pari : que va-t-il se passer ?',
    betNote: 'Un bon pari gagne la gemme 💎. La serrure te répondra.',
    betSee: 'Voyons ce que dit la serrure…',
    betGo: 'C’est noté ! Maintenant, à toi de vérifier sur la serrure.',
    betShown: 'La serrure a montré',
    back: 'Retour à la chambre forte ▶',
  },
};
