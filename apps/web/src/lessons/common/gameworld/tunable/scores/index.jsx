/**
 * THE SCENE KIND `scores` of « Le monde réglable » (GAME_WORLD.md « Le monde réglable » › `scores`): the basket stand
 * of a school fair — a team's scores are columns of balls; its range is a ribbon between the shortest and the tallest
 * column, its mean the height at which the columns are level, its median the line that splits the team in order.
 * Registered here; its data and its words: `scores.js`; its director: `director.js`; its drawing: `ScoresScene.jsx`.
 * It keeps its own table: no rail, the place is the whole screen.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkScores } from './scores';
import ScoresScene from './ScoresScene';
import './scores.css';

function mountScores(el, spec, ctx) {
  const S = checkScores(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'mt-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<ScoresScene spec={S} ctx={ctx} bridge={bridge} />);
  return {
    dispose: () =>
      setTimeout(() => {
        root.unmount();
        box.remove();
      }, 0),
    solve: () => bridge.solve?.() ?? Promise.resolve(),
    onKey: (key, o) => bridge.onKey?.(key, o) ?? false,
    state: () => bridge.state?.() ?? null,
  };
}

registerScene('scores', mountScores, { bookless: () => true, bleed: true });
