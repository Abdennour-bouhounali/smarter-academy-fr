import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { cachedHubTheme, chooseHubTheme, onHubTheme, syncHubTheme } from './hubThemes';

/** The student's theme, kept in step with the server, and the gesture that changes it (hubThemes.js). */
export function useHubTheme() {
  const { token } = useContext(AuthContext);
  const [theme, setTheme] = useState(cachedHubTheme);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => onHubTheme(setTheme), []);
  useEffect(() => {
    syncHubTheme(token).then((id) => id && setTheme(id));
  }, [token]);

  const choose = async (id) => {
    if (id === theme || saving) return;
    setSaving(true);
    setError(null);
    try {
      await chooseHubTheme(token, id);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return { theme, choose, saving, error };
}
