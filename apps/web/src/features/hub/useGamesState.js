import { useCallback, useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { madarApi } from '../../services/madarService';

const api = madarApi(null);

/**
 * What the SERVER holds of the student's games (docs/architecture/MADAR_GAME.md): lives, today's runs, records, the
 * week's ranking, his ships. Read once per screen that shows some of it; `null` until it arrives — a screen then shows
 * no number instead of a guessed one.
 */
export function useGamesState() {
  const { token } = useContext(AuthContext);
  const [state, setState] = useState(null);
  const [error, setError] = useState(null);
  const load = useCallback(async () => {
    if (!token) return null;
    try {
      const data = await api.fetchMadar(token);
      setState(data);
      setError(null);
      return data;
    } catch (e) {
      setError(e.message);
      return null;
    }
  }, [token]);
  useEffect(() => {
    load();
  }, [load]);
  return { state, error, reload: load, setState, api };
}
