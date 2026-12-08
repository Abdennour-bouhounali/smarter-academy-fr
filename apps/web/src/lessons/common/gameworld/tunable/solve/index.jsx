/**
 * THE SCENE KIND `solve` of « Le monde réglable » (GAME_WORLD.md « The kind `solve` »): « Le mur d’escalade » — the
 * unknown is THE EQUATION. Its data and rules: `solve.js`; its drawing and its play: `SolveScene.jsx`.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkSolve } from './solve';
import SolveScene from './SolveScene';
import './solve.css';

function mountSolve(el, spec, ctx) {
  const S = checkSolve(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'st-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<SolveScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('solve', mountSolve, { wide: true });
