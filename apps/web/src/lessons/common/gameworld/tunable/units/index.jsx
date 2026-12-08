/**
 * THE SCENE KIND `units` of « Le monde réglable » (GAME_WORLD.md « The kinds `stakes`, `level` and `units` »): a
 * recorder's paper, and a reading said as a sentence with its units. Its data and rules: `units.js`; its drawing and
 * its play: `UnitsScene.jsx`.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkUnits } from './units';
import UnitsScene from './UnitsScene';
import './units.css';

function mountUnits(el, spec, ctx) {
  const S = checkUnits(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'st-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<UnitsScene spec={S} ctx={ctx} bridge={bridge} />);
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

// a recorder's sentence writes nothing in the instruments: no rail, the scene stands in the middle of the stage
registerScene('units', mountUnits, { wide: true, bookless: () => true });
