/**
 * THE SCENE KIND `blackbox` of « Le monde réglable » (GAME_WORLD.md « Le monde réglable » › `blackbox`): « La boîte
 * noire » — a shuttered machine he probes then builds a twin of, the lane backwards he lays undo pieces on, two
 * machines whose tickets multiply, a reading checked by a calculation. Registered here — and, with no new drawing, as
 * the kinds `gate` (only `zero` goals) and `reading` (only `read` goals); its data and its words:
 * `blackbox.js`; its director: `director.js`; its drawing: `BlackboxScene.jsx` (with `flow`'s people and arches).
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkBlackbox, checkGate, checkReading } from './blackbox';
import BlackboxScene from './BlackboxScene';
import '../flow/flow.css';
import './blackbox.css';

const mountWith = (check) => (el, spec, ctx) => {
  const S = check(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'fl-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<BlackboxScene spec={S} ctx={ctx} bridge={bridge} />);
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
};

registerScene('blackbox', mountWith(checkBlackbox), { wide: true });
// one unknown per place (GAME_WORLD.md « The kind `solve` »): the blackbox's own scenes under names of their own
registerScene('gate', mountWith(checkGate), { wide: true });
registerScene('reading', mountWith(checkReading), { wide: true });
