/**
 * THE SCENE KIND `level` of « Le monde réglable » (GAME_WORLD.md « The kinds `stakes`, `level` and `units` »): a rope
 * he stretches at a height, and the pennants he hangs where it meets the ground — the antecedents. Its data and
 * rules: `level.js`; its drawing and its play: `LevelScene.jsx`.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkLevel } from './level';
import LevelScene from './LevelScene';
import './level.css';

function mountLevel(el, spec, ctx) {
  const S = checkLevel(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'st-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<LevelScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('level', mountLevel, { wide: true });
