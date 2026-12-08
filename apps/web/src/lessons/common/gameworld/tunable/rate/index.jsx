/**
 * THE SCENE KIND `rate` of « Le monde réglable » (GAME_WORLD.md « The kind `rate` »): a compound quantity lived in a
 * swimming pool — a buoy carried by the river (a speed), a pump that fills a tank (a flow), a block on a scale (a mass
 * per volume): he finds the quantity from two measures and gives it its unit, uses it to find a measure, and works
 * the units of a calculation as fractions.
 * Registered here; its data and its words: `rate.js`; its director: `director.js`; its drawing: `RateScene.jsx`.
 * It keeps its own table: no rail, the place is the whole screen.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkRate } from './rate';
import RateScene from './RateScene';
import './rate.css';

function mountRate(el, spec, ctx) {
  const S = checkRate(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'mt-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<RateScene spec={S} ctx={ctx} bridge={bridge} />);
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

// the same room as the kind `solid`: its wall and its floor go on around the scene
registerScene('rate', mountRate, { bookless: () => true, bleed: () => 'solid' });
