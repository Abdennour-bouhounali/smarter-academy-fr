/**
 * THE SCENE KIND `plot` of « Le monde réglable » (GAME_WORLD.md « Le monde réglable » › `plot`): the plan of a plot in
 * a shared garden — its area is a product of two sums, each bed one product of two terms; what he announces is
 * checked by the tape (x measured, the squares counted). Registered here; its data and its words: `plot.js`; its
 * director: `director.js`; its drawing: `PlotScene.jsx`. It keeps its own table: no rail, the place is the whole
 * screen.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkPlot } from './plot';
import PlotScene from './PlotScene';
import './plot.css';

function mountPlot(el, spec, ctx) {
  const S = checkPlot(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'mt-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<PlotScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('plot', mountPlot, { bookless: () => true, bleed: true });
