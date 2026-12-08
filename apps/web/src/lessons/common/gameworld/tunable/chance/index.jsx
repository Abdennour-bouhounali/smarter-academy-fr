/**
 * THE SCENE KIND `chance` of « Le monde réglable » (GAME_WORLD.md « Le monde réglable » › `chance`): a stand of the
 * school fair where one thing is drawn at random — a wheel spun once, a duck fished in a pond: he counts the outcomes,
 * says whether they have the same chances, counts the favourable ones for a probability, and finds the probability of
 * a contrary event. Registered here; its data and its words: `chance.js`; its director: `director.js`; its drawing:
 * `ChanceScene.jsx`. It keeps its own table: no rail, the place is the whole screen.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkChance } from './chance';
import ChanceScene from './ChanceScene';
import './chance.css';

function mountChance(el, spec, ctx) {
  const S = checkChance(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'mt-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<ChanceScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('chance', mountChance, { bookless: () => true, bleed: true });
