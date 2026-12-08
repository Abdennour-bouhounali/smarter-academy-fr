/**
 * « LIGNE EXPRESS » — THE MAP OF THE EVENING, « 🗺️ Le plan » in the top bar (owner, 2026-12-07: « the teacher always
 * could go to any stage he wants by navigating from the map … the student also could go to any stage he already did,
 * not the one he did not do yet »). It replaced the strip of six steps. The six stops of the evening along one road
 * through a pale town: what he did (✓), where he is, what is still ahead (🔒). A stop he may open is a button: a click
 * takes him there at once (`o.onGo(id)`); a replay never moves his save forward and never counts as evidence (the
 * engine's own rule). A teacher's preview (`o.preview`) opens every stop. Under each place, what he knows of its
 * skill (`o.levels[id]`: three bars — découvert, réussi, solide; the plan of 2026-12-07). `openMap(modal, o)` → the card.
 */
import { reachable } from './rules';

/** Where each stop sits on the drawing (1100 × 360): the road winds from the left to the right. */
const SPOTS = [
  [90, 250],
  [250, 120],
  [410, 250],
  [570, 120],
  [730, 250],
  [880, 120],
  [1020, 250],
];

export function openMap(modal, o) {
  const { route, stage, here, finished, preview, el, on, onGo, close, levels = {} } = o;
  const road = SPOTS.map(([x, y], i) => {
    if (!i) return `M${x} ${y}`;
    const [px, py] = SPOTS[i - 1];
    const mx = (px + x) / 2;
    return `C${mx} ${py} ${mx} ${y} ${x} ${y}`;
  }).join(' ');
  const done = (i) => finished || i < stage;
  const open = (i) => reachable(i, stage, { preview, finished });
  const card = el(`<div class="lx-map" data-lx-map-card role="dialog" aria-modal="true" aria-labelledby="lx-map-h">
    <header class="lx-map__head">
      <h2 id="lx-map-h">🗺️ Le plan de la soirée</h2>
      <button class="lx-icon" data-lx-map-close title="Fermer (Échap)">✕</button>
    </header>
    <div class="lx-map__board">
      <svg class="lx-map__town" viewBox="0 0 1100 360" aria-hidden="true">
        ${Array.from({ length: 16 }, (_, k) => {
          const x = 30 + k * 68;
          const h = 40 + ((k * 37) % 50);
          return `<rect x="${x}" y="${330 - h}" width="46" height="${h}" rx="4" fill="#e3e8f8"/>`;
        }).join('')}
        <path d="${road}" fill="none" stroke="#d6dcef" stroke-width="34" stroke-linecap="round"/>
        <path d="${road}" fill="none" stroke="#ffffff" stroke-width="3" stroke-dasharray="14 12" stroke-linecap="round"/>
        <path d="${road}" fill="none" stroke="#19a3a8" stroke-width="8" stroke-linecap="round"
          pathLength="${SPOTS.length - 1}" stroke-dasharray="${finished ? SPOTS.length - 1 : Math.min(stage, SPOTS.length - 1)} 99"/>
      </svg>
      ${route
        .map((r, i) => {
          const [x, y] = SPOTS[i];
          const state = r.id === here ? 'here' : done(i) ? 'done' : open(i) ? 'open' : 'locked';
          const note = { here: 'Tu es ici', done: '✓ Faite', open: 'Ouverte', locked: '🔒 Pas encore' }[state];
          return `<button class="lx-map__stop is-${state}" data-lx-map-stop="${r.id}" style="left:${(x / 1100) * 100}%;top:${(y / 360) * 100}%"
            ${open(i) ? '' : 'disabled'} aria-label="${r.name} — ${note}">
            <span class="lx-map__dot">${r.icon}</span><b>${r.name}</b><small>${note}</small>${levels[r.id] ?? ''}</button>`;
        })
        .join('')}
    </div>
    <p class="lx-map__note">${
      preview
        ? 'Aperçu enseignant : toutes les étapes sont ouvertes. Un clic sur une étape y mène directement.'
        : 'Reviens quand tu veux sur une étape déjà faite. Les trois barres : découvert, réussi, solide.'
    }</p>
  </div>`);
  modal.appendChild(card);
  card.querySelector('[data-lx-map-close]').onclick = () => close();
  card.querySelectorAll('[data-lx-map-stop]:not([disabled])').forEach((b) =>
    on(b, 'click', () => {
      if (b.dataset.lxMapStop === here) close();
      else onGo(b.dataset.lxMapStop);
    }),
  );
  return card;
}
