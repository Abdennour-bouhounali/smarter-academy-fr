/**
 * THE SCENE KIND `slope` of « Le monde réglable » (GAME_WORLD.md « Le monde réglable » › `slope`): a place of a
 * treetop adventure park where something leans — a zip-line, a ladder, a slide, a mast and its guy-wires: a right
 * triangle whose sides he names, whose lines (cos, sin, tan) he writes as quotients, whose lengths and angles he
 * finds with a tool he chooses. Registered here; its data and its words: `slope.js`; its director: `director.js`;
 * its drawing: `SlopeScene.jsx`. It keeps its own table: no rail, the place is the whole screen.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkSlope } from './slope';
import SlopeScene from './SlopeScene';
import './slope.css';

function mountSlope(el, spec, ctx) {
  const S = checkSlope(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'mt-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<SlopeScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('slope', mountSlope, { bookless: () => true, bleed: true });
