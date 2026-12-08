/**
 * THE SCENE KIND `stakes` of « Le monde réglable » (GAME_WORLD.md « The kinds `stakes`, `level` and `units` »): a
 * table of values he fills, whose columns he plants as points. Its data and rules: `stakes.js`; its drawing and its
 * play: `StakesScene.jsx`.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkStakes } from './stakes';
import StakesScene from './StakesScene';
import './stakes.css';

function mountStakes(el, spec, ctx) {
  const S = checkStakes(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'st-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<StakesScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('stakes', mountStakes, { wide: true });
