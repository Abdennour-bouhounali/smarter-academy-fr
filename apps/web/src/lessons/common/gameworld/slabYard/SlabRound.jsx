/**
 * ONE ROUND OF THE SLAB YARD IN A BOX — for a page that is not the yard (a unit's last lesson, its twenty-second
 * manipulations): `<SlabRound round={() => flipper(…)} onDone={({ moves, miss, msg }) => …} />`. The box gets the board
 * (its viewBox takes the box's shape: the 960×560 drawing fills it), Zéro's line above it and the written line below;
 * no map, no save, no evidence. The engine is the yard's (`engine/core.js › mountRound`): ONE engine at a time — a
 * SlabRound mounted while a yard is open takes its place. `round` is read when the box mounts (and again when `id`
 * changes).
 *   onSay(text, mood)  what Zéro says goes to the page (a sentence with its `$…$`, mood '' · 'sad' · 'ok'); his strip
 *                      is then not drawn and the board takes its height
 *   theme, sound       live: a change reaches the board without a new round
 *   ref                `ref.current.solve()` plays the round's solution (a demo, a walk)
 */
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { mountRound } from './engine/core';
import './slabYard.css';

const SlabRound = forwardRef(function SlabRound(
  { round, onDone, onSay, id = 0, theme = 'light', sound = true, className = '', style },
  ref,
) {
  const host = useRef(null);
  const engine = useRef(null);
  const done = useRef(onDone);
  done.current = onDone;
  const say = useRef(onSay);
  say.current = onSay;
  useEffect(() => {
    const e = mountRound(host.current, round, {
      onDone: (r) => done.current?.(r),
      onSay: say.current ? (t, mood) => say.current?.(t, mood) : undefined,
      theme,
      sound,
    });
    engine.current = e;
    return () => {
      engine.current = null;
      e.dispose();
    };
    // one round per mount: a new `id` mounts the next one; the theme and the sound are passed live below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  // (an effect returns nothing: `setTheme` gives back the look it set, which React would take for a clean-up)
  useEffect(() => {
    engine.current?.setTheme(theme);
  }, [theme]);
  useEffect(() => {
    engine.current?.setSound(sound);
  }, [sound]);
  useImperativeHandle(ref, () => ({ solve: () => engine.current?.solve() }), []);
  // the engine owns the inner box (its class, its theme, its content): React never re-renders its attributes
  return (
    <div className={className} style={style} data-slab-round={id}>
      <div ref={host} />
    </div>
  );
});

export default SlabRound;
