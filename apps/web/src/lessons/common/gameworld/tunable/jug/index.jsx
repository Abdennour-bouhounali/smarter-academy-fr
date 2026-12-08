/**
 * THE SCENE KIND `jug` of « Le monde réglable » (GAME_WORLD.md « Le monde réglable » › `jug`): the juice bar of a
 * school fête — a quantity is a level in a big graduated tank, an operation on fractions is something done to the
 * juice. Registered here; its data and its words: `jug.js`; its director: `director.js`; its drawing:
 * `JugScene.jsx`. It keeps its own table: no rail, the place is the whole screen.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkJug } from './jug';
import JugScene from './JugScene';
import './jug.css';

function mountJug(el, spec, ctx) {
  const S = checkJug(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'mt-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<JugScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('jug', mountJug, { bookless: () => true, bleed: true });
