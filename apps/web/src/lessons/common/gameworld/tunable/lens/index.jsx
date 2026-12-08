/**
 * THE SCENE KIND `lens` of « Le monde réglable » (GAME_WORLD.md « The kind `lens` »): the optics bench of a science
 * lab — lenses « × a » and « ÷ a » between a lamp and a screen; a lens of each sort is a pair that changes nothing,
 * the lenses that remain are a power of a, below 1 when they reduce.
 * Registered here; its data and its words: `lens.js`; its director: the kind `rate`'s (`../rate/director.js`), given
 * these rules; its drawing: `LensScene.jsx`. It keeps its own table: no rail, the place is the whole screen.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkLens } from './lens';
import LensScene from './LensScene';
import './lens.css';

function mountLens(el, spec, ctx) {
  const S = checkLens(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'mt-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<LensScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('lens', mountLens, { bookless: () => true, bleed: () => 'lab' });
