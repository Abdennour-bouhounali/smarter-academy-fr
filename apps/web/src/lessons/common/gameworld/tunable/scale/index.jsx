/**
 * THE SCENE KIND `scale` of « Le monde réglable » (GAME_WORLD.md « Le monde réglable » › `scale`): a market stall and
 * its two-pan balance — sacks that all weigh x, brass weights in kilograms; the balance in equilibrium is the equation.
 * He takes the same off both pans, announces the weight of a sack, and the launch weighs it.
 * Registered here; its data and its words: `scale.js`; its director: `director.js`; its drawing: `ScaleScene.jsx`.
 * It writes nothing in the frame's instruments (those of functions): no rail, the scene stands in the middle.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkScale } from './scale';
import ScaleScene from './ScaleScene';
import './scale.css';

function mountScale(el, spec, ctx) {
  const S = checkScale(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'sc-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<ScaleScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('scale', mountScale, { bookless: () => true, bleed: true });
