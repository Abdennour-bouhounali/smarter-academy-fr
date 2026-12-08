/**
 * THE SCENE KIND `root` of « Le monde réglable » (GAME_WORLD.md « The kind `root` »): a length known by its square —
 * the side of a square panel, a guy-wire from a mast — in the workshop of a science club; HIS number is worked out
 * on the plan and lands on a ruler that zooms, beside the root.
 * Registered here; its data and its words: `root.js`; its director: the kind `rate`'s (`../rate/director.js`), given
 * these rules; its drawing: `RootScene.jsx`. It keeps its own table: no rail, the place is the whole screen (the lab
 * of the kind `lens`).
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkRoot } from './root';
import RootScene from './RootScene';
import './root.css';

function mountRoot(el, spec, ctx) {
  const S = checkRoot(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'mt-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<RootScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('root', mountRoot, { bookless: () => true, bleed: () => 'lab' });
