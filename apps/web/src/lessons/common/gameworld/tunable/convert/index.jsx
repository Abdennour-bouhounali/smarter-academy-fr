/**
 * THE SCENE KIND `convert` of « Le monde réglable » (GAME_WORLD.md « The kind `convert` »): a speed or a flow said in
 * another unit — the upper measure changed, the duration changed, the quotient —, and an area or a volume changed of
 * unit with a power of ten. Every choice is written on the board, line after line; then the measure and HIS result
 * run side by side.
 * Registered here; its data and its words: `convert.js`; its director: the kind `rate`'s (`../rate/director.js`),
 * given these rules; its drawing: `ConvertScene.jsx`. It keeps its own table: no rail, the place is the whole screen.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkConvert } from './convert';
import ConvertScene from './ConvertScene';
import './convert.css';

function mountConvert(el, spec, ctx) {
  const S = checkConvert(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'mt-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<ConvertScene spec={S} ctx={ctx} bridge={bridge} />);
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

// the same room as the kind `solid`: its wall and its floor go on around the scene
registerScene('convert', mountConvert, { bookless: () => true, bleed: () => 'solid' });
