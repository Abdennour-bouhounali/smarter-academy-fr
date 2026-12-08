/**
 * THE SCENE KIND `mystery` of « Le monde réglable » (GAME_WORLD.md « The kind `mystery` »): a hidden machine he probes
 * with numbered balls, then rebuilds; test balls roll through both. Its data and rules: `mystery.js`; its drawing and
 * its play: `MysteryScene.jsx`.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkMystery } from './mystery';
import MysteryScene from './MysteryScene';
import './mystery.css';

function mountMystery(el, spec, ctx) {
  const S = checkMystery(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'my-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<MysteryScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('mystery', mountMystery, { wide: true });
