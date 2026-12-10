import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useSoundPrefs } from './useSound';
import './soundKey.css';

/**
 * THE SOUND KEY of the student's nav bar (founder, 2026-12-10; docs/architecture/SOUND.md): one visible key that opens
 * the three switches of his account on this device — « Effets », « Musique », « Voix ». The keys inside a lesson, a game
 * or the brevet set the same values, so every key always says the same thing.
 */
const T = {
  key: 'Le son',
  title: 'Le son',
  fx: 'Effets',
  music: 'Musique',
  voice: 'Voix de Zéro',
  on: 'oui',
  off: 'non',
};
const ROWS = ['fx', 'music', 'voice'];

export default function SoundKey({ className = '' }) {
  const [prefs, setPrefs] = useSoundPrefs();
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const silent = !prefs.fx && !prefs.music && !prefs.voice;

  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => {
      if (!box.current?.contains(e.target)) setOpen(false);
    };
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  return (
    <div className="sk-box" ref={box}>
      <button
        type="button"
        className={className}
        aria-expanded={open}
        aria-label={T.key}
        title={T.key}
        data-sound-key
        onClick={() => setOpen((v) => !v)}
      >
        {silent ? <VolumeX size={20} strokeWidth={2.6} aria-hidden="true" /> : <Volume2 size={20} strokeWidth={2.6} aria-hidden="true" />}
      </button>
      {open && (
        <div className="sk-panel" role="group" aria-label={T.title} data-sound-panel>
          <b>{T.title}</b>
          {ROWS.map((k) => (
            <button
              key={k}
              type="button"
              role="switch"
              aria-checked={prefs[k]}
              className="sk-row"
              data-sound-switch={k}
              onClick={() => setPrefs({ [k]: !prefs[k] })}
            >
              <span>{T[k]}</span>
              <i className={prefs[k] ? 'sk-on' : ''} aria-hidden="true" />
              <span className="sr-only">{prefs[k] ? T.on : T.off}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
