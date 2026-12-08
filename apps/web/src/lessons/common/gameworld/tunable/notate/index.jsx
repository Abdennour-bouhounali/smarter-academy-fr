/**
 * THE SCENE KIND `notate` of « Le monde réglable » (GAME_WORLD.md « The kind `notate` »): the kiosk where he writes the line
 * himself. Its data and rules: `notate.js`; its drawing and
 * its play: `NotateScene.jsx`.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkNotate } from './notate';
import NotateScene from './NotateScene';
import './notate.css';

function mountNotate(el, spec, ctx) {
  const S = checkNotate(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'nt-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<NotateScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('notate', mountNotate, { wide: true });
