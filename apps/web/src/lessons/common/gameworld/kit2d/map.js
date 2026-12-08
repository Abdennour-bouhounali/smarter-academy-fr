/**
 * KIT2D — THE MAP OF THE LESSON, « 🗺️ Le plan » in the top bar (GAME_WORLD.md §0 A16, « kit2d »). Born in « Ligne
 * Express » (owner, 2026-12-07: « the teacher always could go to any stage he wants by navigating from the map … the
 * student also could go to any stage he already did, not the one he did not do yet »). The stops along one road: what
 * he did (✓), where he is, what is still ahead (🔒). A stop he may open is a button: a click takes him there at once
 * (`o.onGo(id)`); a replay never moves his save forward and never counts as evidence (the engine's rule). A teacher's
 * preview (`o.preview`) opens every stop; a finished lesson opens them all. Under each stop, what he knows of its skill
 * (`o.levels[id]`: three bars). The road and the houses are a neutral pale drawing; a world may give its own `spots`.
 *
 *   stopStates(route, { stage, here, finished, preview }) → ['done' | 'here' | 'open' | 'locked']   PURE
 *   spotsFor(n) → [[x, y]] on a 1100 × 360 board   PURE
 *   openMap(modal, { route: [{ id, icon, name }], stage, here, finished, preview, el, on, onGo, close, levels,
 *                    spots, title, notes: { preview, student }, prefix }) → the card
 */
import { reachable } from './num';

/** Where n stops sit on the drawing (1100 × 360): the road winds from the left to the right. PURE. */
export function spotsFor(n) {
  if (n <= 1) return [[550, 190]];
  return Array.from({ length: n }, (_, i) => [Math.round(90 + (i * 930) / (n - 1)), i % 2 ? 120 : 250]);
}

/** Each stop's state for the student (or the teacher's preview). PURE. */
export function stopStates(route, { stage, here, finished = false, preview = false }) {
  return route.map((r, i) => {
    if (r.id === here) return 'here';
    if (finished || i < stage) return 'done';
    return reachable(i, stage, { preview, finished }) ? 'open' : 'locked';
  });
}

export function openMap(modal, o) {
  const { route, stage, here, finished, preview, el, on, onGo, close, levels = {} } = o;
  const P = o.prefix ?? 'k2';
  const SPOTS = o.spots ?? spotsFor(route.length);
  const title = o.title ?? '🗺️ Le plan de la leçon';
  const notes = {
    preview: 'Aperçu enseignant : toutes les étapes sont ouvertes. Un clic sur une étape y mène directement.',
    student: 'Reviens quand tu veux sur une étape déjà faite. Les trois barres : découvert, réussi, solide.',
    ...(o.notes ?? {}),
  };
  const road = SPOTS.map(([x, y], i) => {
    if (!i) return `M${x} ${y}`;
    const [px, py] = SPOTS[i - 1];
    const mx = (px + x) / 2;
    return `C${mx} ${py} ${mx} ${y} ${x} ${y}`;
  }).join(' ');
  const states = stopStates(route, { stage, here, finished, preview });
  const open = (i) => reachable(i, stage, { preview, finished });
  const card =
    el(`<div class="${P}-map" data-${P}-map-card role="dialog" aria-modal="true" aria-labelledby="${P}-map-h">
    <header class="${P}-map__head">
      <h2 id="${P}-map-h">${title}</h2>
      <button class="${P}-icon" data-${P}-map-close title="Fermer (Échap)">✕</button>
    </header>
    <div class="${P}-map__board">
      <svg class="${P}-map__town" viewBox="0 0 1100 360" aria-hidden="true">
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
          const state = states[i];
          const note = { here: 'Tu es ici', done: '✓ Faite', open: 'Ouverte', locked: '🔒 Pas encore' }[state];
          // the dot sits ON the road; its words in a card off the road: above a crest, below a valley (owner, 2026-12-08:
          // « the text is on the road and does not appear well »)
          const side = y < 190 ? 'up' : 'down';
          return `<button class="${P}-map__stop is-${state} is-${side}" data-${P}-map-stop="${r.id}" style="left:${(x / 1100) * 100}%;top:${(y / 360) * 100}%"
            ${open(i) ? '' : 'disabled'} aria-label="${r.name} — ${note}">
            <span class="${P}-map__dot">${r.icon}</span><span class="${P}-map__label"><b>${r.name}</b><small>${note}</small>${levels[r.id] ?? ''}</span></button>`;
        })
        .join('')}
    </div>
    <p class="${P}-map__note">${preview ? notes.preview : notes.student}</p>
  </div>`);
  modal.appendChild(card);
  card.querySelector(`[data-${P}-map-close]`).onclick = () => close();
  card.querySelectorAll(`[data-${P}-map-stop]:not([disabled])`).forEach((b) =>
    on(b, 'click', () => {
      const id = b.getAttribute(`data-${P}-map-stop`);
      if (id === here) close();
      else onGo(id);
    }),
  );
  return card;
}
