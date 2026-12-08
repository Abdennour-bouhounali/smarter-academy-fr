/**
 * THE SCENE KIND `park` of « Le monde réglable » (GAME_WORLD.md « The kind `park` »): a car park where the price is
 * known and the hours are looked for. Its data and rules: `park.js`; its drawing and its play: `ParkScene.jsx`.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkPark } from './park';
import ParkScene from './ParkScene';
import './park.css';

function mountPark(el, spec, ctx) {
  const S = checkPark(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'pk-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<ParkScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('park', mountPark, { wide: true });
