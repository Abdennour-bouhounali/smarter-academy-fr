/**
 * « LIGNE EXPRESS » — THE MAP OF THE EVENING, « 🗺️ Le plan » in the top bar (owner, 2026-12-07: « the teacher always
 * could go to any stage he wants by navigating from the map … the student also could go to any stage he already did,
 * not the one he did not do yet »). It replaced the strip of six steps. The six stops of the evening along one road
 * through a pale town: what he did (✓), where he is, what is still ahead (🔒). A stop he may open is a button: a click
 * takes him there at once (`o.onGo(id)`); a replay never moves his save forward and never counts as evidence (the
 * engine's own rule). A teacher's preview (`o.preview`) opens every stop. Under each place, what he knows of its
 * skill (`o.levels[id]`: three bars — découvert, réussi, solide; the plan of 2026-12-07). `openMap(modal, o)` → the card.
 * Since 2026-12-08 the map is kit2d's (`kit2d/map.js`): this world gives its seven spots, its title and its prefix `lx`.
 */
import { openMap as kitMap } from '../kit2d/map';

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

export const openMap = (modal, o) =>
  kitMap(modal, {
    ...o,
    prefix: 'lx',
    spots: SPOTS,
    title: '🗺️ Le plan de la soirée',
    notes: { student: 'Reviens quand tu veux sur une étape déjà faite. Les trois barres : découvert, réussi, solide.' },
  });
