import { useEffect, useRef } from 'react';
import { Zero, prefersLessMotion } from './HubStage';
import { quartierLoop } from './doorArt';

/** Zéro riding the island's loop, on the two roads in front of the buildings (the lesson's home). */
export default function QuartierRider() {
  const rider = useRef(null);
  useEffect(() => {
    const el = rider.current;
    const sides = quartierLoop();
    if (!el) return undefined;
    el.style.transform = sides[0].from;
    if (typeof el.animate !== 'function' || prefersLessMotion()) return undefined;
    const frames = [];
    sides.forEach((side, k) => {
      frames.push({ transform: side.from, offset: k / 4 + (k ? 0.001 : 0) });
      frames.push({ transform: side.to, offset: (k + 1) / 4 });
    });
    const run = el.animate(frames, { duration: 36000, iterations: Infinity });
    return () => run.cancel();
  }, []);
  return (
    <div className="hb-q-z" ref={rider}>
      <Zero riding />
    </div>
  );
}
