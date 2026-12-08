/**
 * THE SCENE KIND `ride` of « Le monde réglable » (GAME_WORLD.md « Le monde réglable » › `ride`): the ground of the
 * scene IS the curve of a real situation, its axes are the world's rulers, and Zéro rides it on his scooter — where he
 * stands is the number, his height its image. Registered here; its data and its goals: `ride.js`; its director:
 * `director.js`; its drawing: `RideScene.jsx`.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkRide } from './ride';
import RideScene from './RideScene';
import './ride.css';

function mountRide(el, spec, ctx) {
  const S = checkRide(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'rd-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<RideScene spec={S} ctx={ctx} bridge={bridge} />);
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

// a ground the molette changes is no single function: such a place writes nothing in the instruments
registerScene('ride', mountRide, { bookless: (spec) => Boolean(spec.molette) });
