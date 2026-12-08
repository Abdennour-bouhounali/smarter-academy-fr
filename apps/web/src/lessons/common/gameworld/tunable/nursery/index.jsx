/**
 * THE SCENE KIND `nursery` of « Le monde réglable » (GAME_WORLD.md « Le monde réglable » › `nursery`): the greenhouse
 * of a shared garden — an expression is what stands on a bench (trays of x seedlings, pots of one), a slip says what
 * comes in and what goes out, and cancelling it is doing its opposite. Registered here; its data and its words:
 * `nursery.js`; its director: `director.js`; its drawing: `NurseryScene.jsx`. It keeps its own table: no rail, the
 * place is the whole screen.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkNursery } from './nursery';
import NurseryScene from './NurseryScene';
import './nursery.css';

function mountNursery(el, spec, ctx) {
  const S = checkNursery(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'mt-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<NurseryScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('nursery', mountNursery, { bookless: () => true, bleed: true });
