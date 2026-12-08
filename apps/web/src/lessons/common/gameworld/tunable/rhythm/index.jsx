/**
 * THE SCENE KIND `rhythm` of « Le monde réglable » (GAME_WORLD.md « Le monde réglable » › `rhythm`): two or three
 * rhythms run along one clock — buses, lighthouses, keepers on duty, a knife on two ribbons; he plants a FLAG where he
 * says they meet, launches, and at his flag the pale GHOSTS of his announcement stand beside the real vehicles.
 * Registered here; its data and its words: `rhythm.js`; its director: `director.js`; its drawing: `RhythmScene.jsx`.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkRhythm } from './rhythm';
import RhythmScene from './RhythmScene';
import './rhythm.css';

function mountRhythm(el, spec, ctx) {
  const S = checkRhythm(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'rh-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<RhythmScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('rhythm', mountRhythm);
