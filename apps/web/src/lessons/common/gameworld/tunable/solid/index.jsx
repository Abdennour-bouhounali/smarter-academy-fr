/**
 * THE SCENE KIND `solid` of « Le monde réglable » (GAME_WORLD.md « Le monde réglable » › `solid`): the equipment room
 * of a swimming pool, where the volume of a thing is MEASURED — it is lowered into a basin full to the brim, and the
 * water it pushes out runs into a graduated jar: a ball whose formula he finds, an exact value in π and its rounding,
 * a float he takes apart into known solids, an assembly or a hollowed solid whose volumes he adds or takes away.
 * Registered here; its data and its words: `solid.js`; its director: `director.js`; its drawing: `SolidScene.jsx`.
 * It keeps its own table: no rail, the place is the whole screen.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkSolid } from './solid';
import SolidScene from './SolidScene';
import './solid.css';

function mountSolid(el, spec, ctx) {
  const S = checkSolid(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'mt-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<SolidScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('solid', mountSolid, { bookless: () => true, bleed: true });
