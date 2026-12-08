/**
 * THE SCENE KIND `trials` of « Le monde réglable » (GAME_WORLD.md « Le monde réglable » › `trials`): a stand of the
 * school fair where a machine repeats an experiment a great many times: he sets the random function that simulates
 * it, computes the frequency of an event as the throws add up, announces where the frequency settles, and judges
 * whether observed counts fit a balanced model. Registered here; its data and its words: `trials.js`; its director:
 * `director.js`; its drawing: `TrialsScene.jsx`. It keeps its own table: no rail, the place is the whole screen.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkTrials } from './trials';
import TrialsScene from './TrialsScene';
import './trials.css';

function mountTrials(el, spec, ctx) {
  const S = checkTrials(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'mt-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<TrialsScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('trials', mountTrials, { bookless: () => true, bleed: true });
