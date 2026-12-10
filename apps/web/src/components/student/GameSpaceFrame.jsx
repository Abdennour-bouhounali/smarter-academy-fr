import { useCallback, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Maximize2, Minimize2 } from 'lucide-react';
import { fx } from '../../sound/service';
import './gameSpace.css';

const T = { full: 'Plein écran', leave: 'Quitter le plein écran' };

const fullscreenElement = () => (typeof document === 'undefined' ? null : document.fullscreenElement);

/**
 * Is the games' space taking the whole screen? ONLY when the student asked for it (owner, 2026-12-09: « the gaming space
 * must not open directly in full screen, the nav bar must still be visible, only if the student clicks in full
 * screen »). `full` hides the shell's bars (`body[data-game-full]`, gameSpace.css) and asks the browser for its real
 * full screen; a browser that refuses still gives the whole window. Escape leaves both: the document's own
 * `fullscreenchange` is listened to.
 */
export function useGameFull() {
  const [full, setFull] = useState(false);
  useEffect(() => {
    if (!full) return undefined;
    document.body.setAttribute('data-game-full', '');
    const sync = () => {
      if (!fullscreenElement()) setFull(false);
    };
    document.addEventListener('fullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.body.removeAttribute('data-game-full');
      if (fullscreenElement()) document.exitFullscreen?.()?.catch?.(() => {});
    };
  }, [full]);
  const toggle = useCallback(() => {
    setFull((was) => {
      if (!was) {
        try {
          document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.catch?.(() => {});
        } catch {
          /* the browser refused: the space still takes the whole window */
        }
      }
      return !was;
    });
  }, []);
  return [full, toggle];
}

/**
 * THE FRAME OF THE STUDENT'S GAMES (`/espace/jeux`, `/espace/jeux/:game`) — the room and each game open INSIDE the
 * student's shell, beside its nav bar, and take the whole screen only on the student's click. A game page was written
 * to fill the window (`fixed inset-0`): this frame is the box those `fixed` layers are held in (gameSpace.css), so no
 * game had to change. The room's game screen (`features/hub/HubGames`) is an ordinary hub screen: the frame steps aside
 * for it, and hands it the same switch through the outlet's context (`useOutletContext()` → `{ full, toggleFull }`).
 *
 * The teacher's own play (`/enseignant/classes/:classId/jeux`) is not framed: it keeps its full window.
 */
export default function GameSpaceFrame() {
  const [full, toggleFull] = useGameFull();
  return (
    <div className="gs-frame" data-game-space data-full={full ? '' : undefined}>
      <Outlet context={{ full, toggleFull }} />
      <button
        type="button"
        className="gs-full"
        onClick={toggleFull}
        aria-pressed={full}
        aria-label={full ? T.leave : T.full}
        title={full ? T.leave : T.full}
        data-game-full-toggle
      >
        {full ? <Minimize2 size={20} aria-hidden="true" /> : <Maximize2 size={20} aria-hidden="true" />}
      </button>
    </div>
  );
}

/**
 * THE SAME FRAME FOR A PAGE THAT IS NOT A ROUTE'S OUTLET (owner, 2026-12-09: « Mon labo », « Espace brevet » and the
 * chapter's summary open beside the nav bar and take the whole screen only on the student's click, « exactly like
 * Espace jeux »). `children` is a function of `{ full, toggleFull }`; a page that draws the switch in its own bar says
 * `ownKey` and the frame's round key is not drawn.
 */
export function SideFrame({ children, ownKey = false, name }) {
  const [full, toggleFull] = useGameFull();
  // the shared « open » and « close » recordings (docs/architecture/SOUND.md): a page slides in, a page goes
  useEffect(() => {
    fx('open');
    return () => fx('close');
  }, []);
  return (
    <div className="gs-frame" data-game-space data-side-frame={name} data-full={full ? '' : undefined}>
      {children({ full, toggleFull })}
      {!ownKey && (
        <button
          type="button"
          className="gs-full"
          onClick={toggleFull}
          aria-pressed={full}
          aria-label={full ? T.leave : T.full}
          title={full ? T.leave : T.full}
          data-game-full-toggle
        >
          {full ? <Minimize2 size={20} aria-hidden="true" /> : <Maximize2 size={20} aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}
