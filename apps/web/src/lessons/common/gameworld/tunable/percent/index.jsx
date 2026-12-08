/**
 * THE SCENE KIND `percent` of « Le monde réglable » (GAME_WORLD.md « Le monde réglable » › `percent`): a printing
 * machine that enlarges or reduces a poster by a percentage. He feeds it posters and reads what comes out, writes the
 * number it multiplies a width by, announces a print, and reads a machine whose label is lost (its multiplier only).
 * Registered here; its data and its words: `percent.js`; its director: `director.js`; its drawing:
 * `PercentScene.jsx`. It keeps its own table: no rail, the place is the whole screen.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkPercent } from './percent';
import PercentScene from './PercentScene';
import './percent.css';

function mountPercent(el, spec, ctx) {
  const S = checkPercent(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'mt-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<PercentScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('percent', mountPercent, { bookless: () => true, bleed: true });
