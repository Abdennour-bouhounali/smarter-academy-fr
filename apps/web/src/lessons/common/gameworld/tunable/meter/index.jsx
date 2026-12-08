/**
 * THE SCENE KIND `meter` of « Le monde réglable » (GAME_WORLD.md « Le monde réglable » › `meter`): a thing that counts
 * as it goes — a taxi's meter along a road in kilometres, a kitchen scale under a bowl that fills — and displays
 * `a·x + b`. He rides, reads, writes the formula, announces a value or the x that gives one; with two lines he finds
 * where they meet and which one is under the other.
 * Registered here; its data and its words: `meter.js`; its director: `director.js`; its drawing: `MeterScene.jsx`.
 * It keeps its own table and its own graph (two functions on one graph): no rail, the scene stands in the middle.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkMeter } from './meter';
import MeterScene from './MeterScene';
import './meter.css';

function mountMeter(el, spec, ctx) {
  const S = checkMeter(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'mt-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<MeterScene spec={S} ctx={ctx} bridge={bridge} />);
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

/** The backdrop around the scene: a street (the taxis, the kitchen), a meadow (the trail, the fountain), the earth under a tower. */
const backdrop = (spec) =>
  spec.setting === 'trail' || spec.setting === 'fountain'
    ? 'meter-green'
    : spec.setting === 'lift'
      ? 'meter-tower'
      : 'meter';
registerScene('meter', mountMeter, { bookless: () => true, bleed: backdrop });
