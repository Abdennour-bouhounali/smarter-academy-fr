/**
 * The lab's home (`GET /thinking-lab`, `fetchLadder`) for a page OUTSIDE the lab — « La rue du chapitre » (its
 * « Le défi du chapitre ») and « Moi » (its « Mes cartes du mathématicien »); THINKING_LAB.md §8quater. It never throws
 * and never shows a state: null while the lab is off (`features.thinkingLab`: nothing is asked), while it comes, and
 * when it fails — the page is then exactly as without the lab.
 */
import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../../context/AuthContext';
import { isFeatureOn } from '../../../config/features';
import { fetchLadder } from '../../../services/thinkingLabService';

/** @returns {object|null} the lab's home payload (`programme`, `cards`, `lessons`…), or null */
export function useLabHome() {
  const on = isFeatureOn('thinkingLab');
  const token = useContext(AuthContext)?.token ?? null;
  const [home, setHome] = useState({ token: null, data: null });
  useEffect(() => {
    if (!on || !token) return undefined;
    let alive = true;
    Promise.resolve()
      .then(() => fetchLadder(token))
      .then(
        (data) => alive && setHome({ token, data: data && typeof data === 'object' ? data : null }),
        () => alive && setHome({ token, data: null }),
      );
    return () => {
      alive = false;
    };
  }, [on, token]);
  return on && home.token === token ? home.data : null;
}
