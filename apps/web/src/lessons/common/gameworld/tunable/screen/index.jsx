/**
 * THE SCENE KIND `screen` of « Le monde réglable » (GAME_WORLD.md « Le monde réglable » › `screen`): the screen of a
 * film club — the image is as wide as the curtains leave open and as high as the canvas is down; its area is their
 * product, and there is no image as soon as ONE of them is zero. Registered here; its data and its words:
 * `screen.js`; its director: `director.js`; its drawing: `ScreenScene.jsx`. It keeps its own table: no rail, the place
 * is the whole screen.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkScreen } from './screen';
import ScreenScene from './ScreenScene';
import './screen.css';

function mountScreen(el, spec, ctx) {
  const S = checkScreen(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'mt-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<ScreenScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('screen', mountScreen, { bookless: () => true, bleed: true });
