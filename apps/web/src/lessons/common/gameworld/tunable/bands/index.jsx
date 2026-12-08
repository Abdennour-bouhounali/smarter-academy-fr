/**
 * THE SCENE KIND `bands` of « Le monde réglable » (GAME_WORLD.md « Le monde réglable » › `bands`): a stand of the
 * school fair whose lawn is cut in bands of the same width — every throw adds a cell to the pile of its band, and the
 * piles are a histogram: he sorts a throw, reads the count of a class or of a group and its frequency, raises the bars
 * of a list of values. Registered here; its data and its words: `bands.js`; its director: `director.js`; its drawing:
 * `BandsScene.jsx`. It keeps its own table: no rail, the place is the whole screen.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkBands } from './bands';
import BandsScene from './BandsScene';
import './bands.css';

function mountBands(el, spec, ctx) {
  const S = checkBands(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'mt-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<BandsScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('bands', mountBands, { bookless: () => true, bleed: true });
