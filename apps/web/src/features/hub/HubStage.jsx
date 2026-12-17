/**
 * WHAT EVERY SCREEN OF THE STUDENT'S SPACE SHARES (docs/architecture/STUDENT_HUB.md §2): whether this window shows the
 * drawn screens, whether he asks for less motion, and the launch card — the one piece still in the lesson's own look,
 * because it is the way INTO a lesson (the loading screen that follows, WorldLoading, goes on with it). The stage itself
 * is `PortStage.jsx`.
 */
import { useEffect, useRef, useState } from 'react';
import './hub.css';
import MathLabel from '../../lessons/common/components/MathLabel';
import { titleSize } from './titleSize';
import { zb } from './zeroBike';

const WIDE = '(min-width: 1100px) and (min-height: 560px)';
const canAsk = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function';

/**
 * Does this window show the hub? One screen size is built (1366 × 768): a narrower window — a phone, a tablet upright —
 * keeps the plain pages, which are still there behind each hub screen.
 */
export function useHubScreen() {
  const [ok, setOk] = useState(() => canAsk() && window.matchMedia(WIDE).matches);
  useEffect(() => {
    if (!canAsk()) return undefined;
    const media = window.matchMedia(WIDE);
    const on = () => setOk(media.matches);
    on();
    media.addEventListener('change', on);
    return () => media.removeEventListener('change', on);
  }, []);
  return ok;
}

/** Does the student ask for less motion? The launch then opens the lesson at once. */
export const prefersLessMotion = () => canAsk() && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Zéro on his cargo bike. `riding`: the wheels turn; `wave`: he waves. */
function Zero({ className, riding = false, wave = false, style }) {
  const html = useRef(null);
  if (html.current === null) html.current = zb(riding ? 'hb-riding' : '', '', wave);
  return <div className={className} style={style} aria-hidden="true" dangerouslySetInnerHTML={{ __html: html.current }} />;
}

/** What a launch shows once the screen has closed like an iris: the lesson's name, Zéro riding, « C'est parti ! ». */
export function LaunchCard({ title, line, shown }) {
  return (
    <div className="hb-l-card" aria-hidden={!shown}>
      <div className="hb-burst" />
      <h2 className="hb-toon" style={{ fontSize: titleSize(title, { max: 104, min: 54, width: 1200 }) }}>
        <MathLabel>{title}</MathLabel>
      </h2>
      <Zero className="hb-z" riding />
      <div className="hb-stamp hb-toon">C’est parti&nbsp;!</div>
      {line && (
        <div className="hb-step">
          <span>{line}</span>
        </div>
      )}
    </div>
  );
}
