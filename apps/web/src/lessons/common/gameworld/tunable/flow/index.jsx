/**
 * THE SCENE KIND `flow` of « Le monde réglable » (GAME_WORLD.md « Le monde réglable » › `flow`): people carrying a
 * number walk a lane through ARCHES that are the machine's modules, their badge changes as they pass, they reach the
 * till. Registered here; its data and its goals: `flow.js`; its director: `director.js`; its drawing: `FlowScene.jsx`.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkFlow } from './flow';
import FlowScene from './FlowScene';
import './flow.css';

function mountFlow(el, spec, ctx) {
  const S = { ...checkFlow(spec), decor: spec.decor ?? ctx.place?.art ?? null };
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'fl-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<FlowScene spec={S} ctx={ctx} bridge={bridge} />);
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

registerScene('flow', mountFlow, { wide: true });
