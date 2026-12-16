/**
 * React's side of the sound service (docs/architecture/SOUND.md): the student's choices as state, and a page's music
 * claimed while it is on screen.
 */
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { claimMusic, holdMusic, setSoundPrefs, soundPrefs, subscribeSound } from './service';

/** His choices, re-read whenever any key changes them; `set(patch)` changes them for every page. */
export function useSoundPrefs() {
  const prefs = useSyncExternalStore(subscribeSound, soundPrefs, soundPrefs);
  return [prefs, setSoundPrefs];
}

/**
 * The music this page wants while it is mounted: `track` 'lesson' | null (silence), `place` a place with its own music
 * choice (`musicAt`; none today), `base` a claim under every other (the shell's hub loop). Released when the page leaves: what was under it comes back.
 */
export function useMusic(owner, { track = 'lesson', place = null, level = 1, on = true, base = false } = {}) {
  const claim = useRef(null);
  useEffect(() => {
    if (!on) return undefined;
    // the student's space opens: Zéro's « Salut ! » may be downloading, the music's file waits a moment (service.js)
    if (base) holdMusic();
    claim.current = claimMusic(owner, { track, place, level, base });
    return () => {
      claim.current?.release();
      claim.current = null;
    };
    // the level changes through the claim, not by claiming again
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [owner, track, place, on, base]);
  useEffect(() => {
    claim.current?.level(level);
  }, [level]);
}
