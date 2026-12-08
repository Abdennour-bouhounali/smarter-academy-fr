/**
 * THE SCENE KIND `lock` of « Le monde réglable » (GAME_WORLD.md « Le monde réglable » › `lock`): a canal lock, two
 * basins whose levels are first-degree expressions of the time; Zéro is on his barge; he plants a FLAG on the minute he
 * says the levels are equal, launches, and the gate opens — or stays shut on the two levels of HIS minute.
 * Registered here; its data and its words: `lock.js`; its director: `director.js`; its drawing: `LockScene.jsx`.
 * It writes nothing in the frame's instruments (those of functions): no rail, the scene stands in the middle.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkLock } from './lock';
import LockScene from './LockScene';
import './lock.css';

function mountLock(el, spec, ctx) {
  const S = checkLock(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'lk-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<LockScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('lock', mountLock, { bookless: () => true, bleed: true });
