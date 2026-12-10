import { useContext, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { scopedStorage as storage } from '../../utils/storage';
import { LESSON_PROGRESS_SYNCED_EVENT } from '../../hooks/useLessonProgressSync';
import { levelOf } from './hubData';
import { useGamesState } from './useGamesState';

const GAMES = '/espace/jeux';
const readXp = () => Number(storage.getItem('smarter_global_xp')) || 0;

/**
 * What the game bar pins on its stops beside the class (owner, 2026-12-09, the accepted mockup): his LEVEL on « Moi »
 * and his LIVES on « Je m'entraîne ». Both are read, never invented:
 *
 *  - the level comes from his experience points (`levelOf`, the rule « Moi » shows), read again when a lesson's
 *    progress is saved, when the window comes back, and at each page;
 *  - the lives are the server's (`GET /madar`, `hearts`), asked once, then again each time he leaves a game. While the
 *    answer is not there, or when the games are closed to him, the stop carries no number.
 *
 * The mockup's stars total is NOT here: the app awards no stars (STUDENT_HUB.md, `Planned`).
 *
 * @param {boolean} games  whether the games' space is one of his pages
 * @returns {Record<string, { show: string, say: string }>} by door id
 */
export function useRailChips({ games = true } = {}) {
  const { pathname } = useLocation();
  // the points are kept per account: they are read again once the account is known
  const { user } = useContext(AuthContext);
  const [xp, setXp] = useState(readXp);
  const { state, reload } = useGamesState();

  useEffect(() => {
    const read = () => setXp(readXp());
    read();
    window.addEventListener(LESSON_PROGRESS_SYNCED_EVENT, read);
    window.addEventListener('focus', read);
    return () => {
      window.removeEventListener(LESSON_PROGRESS_SYNCED_EVENT, read);
      window.removeEventListener('focus', read);
    };
  }, [pathname, user?.id]);

  // a game may have cost a life: ask again when he walks out of one
  const before = useRef(pathname);
  useEffect(() => {
    const was = before.current;
    before.current = pathname;
    if (was !== pathname && was.startsWith(GAMES) && !pathname.startsWith(`${GAMES}/`)) reload();
  }, [pathname, reload]);

  const chips = {};
  const { level } = levelOf(xp);
  chips.me = { show: `Niv. ${level}`, say: `niveau ${level}` };
  const hearts = games && state?.available !== false ? state?.hearts : null;
  if (Number.isFinite(hearts)) chips.train = { show: `♥ ${hearts}`, say: `${hearts} vie${hearts > 1 ? 's' : ''}`, tone: 'life' };
  return chips;
}
