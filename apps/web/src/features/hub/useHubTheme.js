import { useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { cachedHubTheme, chooseHubTheme, onHubTheme, syncHubTheme } from './hubThemes';

/** The student's theme, kept in step with the server, and the gesture that changes it (hubThemes.js). */
export function useHubTheme() {
  const { token } = useContext(AuthContext);
  const { t } = useTranslation('student');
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
    } catch {
      // the look goes back to the one he had: say so in his words, never a server's message
      setError(t('settings.look.error'));
    } finally {
      setSaving(false);
    }
  };

  return { theme, choose, saving, error };
}
