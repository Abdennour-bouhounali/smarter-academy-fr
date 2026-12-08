/**
 * THE SCENE KIND `warmup` of « Le monde réglable » (GAME_WORLD.md « Le monde réglable » › `warmup`): « L’échauffement »,
 * the prerequisite test as a ride on three lanes. Registered here; its rules: `warmup.js`; its drawing: `WarmupScene.jsx`.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkWarmup } from './warmup';
import WarmupScene from './WarmupScene';
import './warmup.css';

function mountWarmup(el, spec, ctx) {
  const S = checkWarmup(spec);
  const bridge = { solve: null, onKey: null, state: null, pick: null };
  const box = document.createElement('div');
  box.className = 'wu-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<WarmupScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('warmup', mountWarmup, { wide: true });
