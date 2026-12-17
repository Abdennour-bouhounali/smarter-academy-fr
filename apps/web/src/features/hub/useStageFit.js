import { useLayoutEffect, useState } from 'react';

/**
 * A screen of the student's space is designed once, at `width` × `height`, with absolute positions: how to scale that
 * stage into what the shell leaves of the window, and where to put it so that it is centred. Beside the student's rail
 * the screen starts under it (a negative left margin), and the stage keeps to what the rail leaves.
 * @returns {{ s: number, x: number, y: number, h: number, w: number }} `s`: the scale; `x`, `y`: the stage's corner in the
 *   box; `h`: the box's height; `w`: the width the rail leaves, `full`: the box's
 */
export function useStageFit(box, width, height) {
  const [fit, setFit] = useState({ s: 1, x: 0, y: 0, h: height, w: width, full: width });
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const measure = () => {
      // the screen takes the window from where the shell put it (under the door tabs, when the page has some) to the bottom
      const top = el.getBoundingClientRect().top + window.scrollY;
      const h = Math.max(360, window.innerHeight - top);
      const rail = Math.max(0, -parseFloat(window.getComputedStyle(el).marginLeft) || 0);
      const w = (el.clientWidth || width) - rail;
      const s = Math.min(w / width, h / height);
      const next = { full: el.clientWidth || width, s, x: rail + (w - width * s) / 2, y: (h - height * s) / 2, h, w };
      setFit((was) => (Object.keys(next).every((key) => was[key] === next[key]) ? was : next));
    };
    measure();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    observer?.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [box, width, height]);
  return fit;
}
