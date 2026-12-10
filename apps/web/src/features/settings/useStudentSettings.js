import { useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useEffectsPreference } from '../../lessons/common/hooks/useEffectsPreference';
import { AuthContext } from '../../context/AuthContext';
import { fetchStudentSettings, updateStudentSettings } from '../../services/studentSettingsService';

/**
 * The student's settings, for whoever draws them — the window « Réglages » (StudentSettingsPanel) and the game screen
 * « Mon compte » (features/hub/HubAccount): ONE state, one set of gestures.
 *
 * The SERVER decides: a student of a class reads « open the five levels » without changing it (`managed`), and
 * `validation` says who corrects his copies (`teacher` or `self`). The sound is the account's « Effets » switch of the sound service (docs/architecture/SOUND.md), read by
 * every page through useEffectsPreference.
 */
export function useStudentSettings() {
  const { t } = useTranslation('student');
  const { token } = useContext(AuthContext);
  const [state, setState] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const { enabled: soundOn, toggle: toggleSound } = useEffectsPreference();

  useEffect(() => {
    if (!token) return;
    fetchStudentSettings(token)
      .then(setState)
      .catch((e) => setError(e.message));
  }, [token]);

  const toggle = async (value) => {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      setState(await updateStudentSettings(token, { practiceLevelsOpen: value }));
      setSaved(true);
    } catch (e) {
      setError(e.reason === 'managed_by_teacher' ? t('settings.managedByTeacher') : e.message);
    } finally {
      setSaving(false);
    }
  };

  return {
    state,
    saving,
    error,
    saved,
    toggle,
    open: Boolean(state?.settings?.practiceLevelsOpen),
    managed: Boolean(state?.managedByTeacher),
    validation: state?.effectiveValidation === 'teacher' ? 'teacher' : 'self',
    soundOn,
    toggleSound,
  };
}
