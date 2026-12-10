import { useCallback } from 'react';
import { useSoundPrefs } from '../../../sound/useSound';

/**
 * Sound on/off for the pages outside the worlds — since 2026-12-10 the account's « Effets » switch of the sound
 * service (docs/architecture/SOUND.md): the same value as the nav bar's key, the lessons' keys and the games'. Kept
 * per account on this device; the old device key `smarter_effects_enabled` is migrated once and still mirrored for the
 * frozen legacy lessons. ON by default (founder, 2026-12-10); a student who had turned it off keeps it off.
 */
export function useEffectsPreference() {
  const [prefs, setPrefs] = useSoundPrefs();
  const toggle = useCallback(() => setPrefs({ fx: !prefs.fx }), [prefs.fx, setPrefs]);
  return { enabled: prefs.fx, toggle };
}
