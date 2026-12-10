/**
 * THE LAUNCH OF A LESSON (the mockup's fifth screen): the door opens, Zéro rides in, the screen closes like an iris on a
 * card that says the lesson's name — and the lesson's world opens, loaded meanwhile (`preloadWorld`). The hub draws the
 * way IN only: what the student lands on is the lesson's own first screen.
 * A student who asks for less motion, or who opens the link in another tab, gets the plain link.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { nameWorldLoading } from '../../lessons/common/gameworld/WorldLoading';
import { preloadWorld } from '../../lessons/worldPreload';
import { prefersLessMotion } from './HubStage';

// the card's last stamp lands at 2.6 s + 0.35 s (hub.css « lancement »); a short beat to read it
const LAUNCH_MS = 3300;

/**
 * `title`: the name the launch card shows — the lesson's loading screen, which follows the card with the same look, goes
 * on showing it (`nameWorldLoading`).
 * @returns {{ launching: boolean, launch: (event: MouseEvent, to: string, lessonId: string, title?: string) => void }}
 */
export function useLaunch() {
  const navigate = useNavigate();
  const [launching, setLaunching] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const launch = useCallback(
    (event, to, lessonId, title) => {
      if (
        event.defaultPrevented ||
        event.button > 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      if (prefersLessMotion()) return;
      event.preventDefault();
      if (timer.current) return;
      if (lessonId) preloadWorld(lessonId);
      setLaunching(true);
      // Zéro rides from the card on: the loading screen takes the same ride over (sound/loadingRide.js)
      let endRide = null;
      import('../../sound/loadingRide').then(({ startRide }) => {
        endRide = startRide();
      });
      timer.current = window.setTimeout(() => {
        nameWorldLoading(lessonId, title);
        navigate(to);
        endRide?.();
      }, LAUNCH_MS);
    },
    [navigate],
  );
  return { launching, launch };
}
