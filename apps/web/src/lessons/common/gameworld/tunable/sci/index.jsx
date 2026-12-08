/**
 * THE SCENE KIND `sci` of « Le monde réglable » (GAME_WORLD.md « The kind `sci` »): a very large or a very small
 * measure written a × 10ⁿ on the board of a science lab; HIS writing is unfolded, and a pin lands where his number is
 * on a ruler of powers of ten.
 * Registered here; its data and its words: `sci.js`; its director: the kind `rate`'s (`../rate/director.js`), given
 * these rules; its drawing: `SciScene.jsx`. It keeps its own table: no rail, the place is the whole screen (the lab
 * of the kind `lens`).
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkSci } from './sci';
import SciScene from './SciScene';
import './sci.css';

function mountSci(el, spec, ctx) {
  const S = checkSci(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'mt-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<SciScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('sci', mountSci, { bookless: () => true, bleed: () => 'lab' });
