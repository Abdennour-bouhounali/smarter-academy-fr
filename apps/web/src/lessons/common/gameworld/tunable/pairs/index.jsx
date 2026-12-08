/**
 * THE SCENE KIND `pairs` of « Le monde réglable » (GAME_WORLD.md « Le monde réglable » › `pairs`): a stand of the
 * school fair where two things are drawn at random, one after the other: he draws the double-entry table of their
 * outcomes, counts its cells, counts the favourable ones for a probability, and finds the probability of « at least
 * once » through the contrary event. Registered here; its data and its words: `pairs.js`; its director:
 * `director.js`; its drawing: `PairsScene.jsx`. It keeps its own table: no rail, the place is the whole screen.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkPairs } from './pairs';
import PairsScene from './PairsScene';
import './pairs.css';

function mountPairs(el, spec, ctx) {
  const S = checkPairs(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'mt-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<PairsScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('pairs', mountPairs, { bookless: () => true, bleed: true });
