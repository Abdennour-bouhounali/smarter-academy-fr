import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { play, setSound, soundOn } from './engine';
import './pythagore.css';

/**
 * The frame of a voiced scene of the site. It plays in the page, inside its place. « Plein écran » is a wish, never a condition: the same <dialog>, opened as a modal
 * one, covers the screen without losing its state, and the browser itself keeps the keyboard inside. React holds the
 * keys; the drawing is `engine.js` + the scene.
 *
 * @param {{ scene: Function, lines: object, folder: string, title: string, end: { label: string, go: () => void } }} o
 *   the three first for `engine.js` › `play`; `end`: what comes after the scene
 */
export default function SceneFrame({ scene, lines, folder, title, end: after }) {
  const { t } = useTranslation('marketing');
  const root = useRef(null);
  const player = useRef(null);
  const [sound, setOn] = useState(soundOn);
  const [end, setEnd] = useState(false);
  const [full, setFull] = useState(false);

  useEffect(() => {
    player.current = play(root.current, {
      scene,
      lines,
      folder,
      call: t('method.scene.call'),
      onEnd: () => setEnd(true),
      onRestart: () => setEnd(false),
    });
    return () => {
      player.current.stop();
      document.documentElement.style.overflow = '';
    };
  }, [t, scene, lines, folder]);

  const screen = (on) => {
    const dialog = root.current;
    const y = window.scrollY;
    dialog.close();
    if (on) dialog.showModal();
    else dialog.show();
    document.documentElement.style.overflow = on ? 'hidden' : '';
    dialog.querySelector('[data-full]').focus({ preventScroll: true });
    window.scrollTo({ top: y, behavior: 'instant' });
    setFull(on);
  };

  const leave = () => {
    if (full) screen(false);
    after.go();
  };

  return (
    <dialog
      ref={root}
      className="pytha"
      open
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        screen(false);
      }}
    >
      <div className="py-film" aria-hidden="true" />
      <canvas aria-hidden="true" />
      <div className="py-labs" aria-hidden="true" />
      <div className="py-hands" />
      <div className="py-top">
        <button type="button" className="py-key" data-full="" onClick={() => screen(!full)}>
          {t(full ? 'method.scene.close' : 'method.scene.full')}
        </button>
        <button
          type="button"
          className="py-key"
          aria-pressed={sound}
          onClick={() => {
            setSound(!sound);
            setOn(!sound);
          }}
        >
          {t(sound ? 'method.scene.soundOn' : 'method.scene.soundOff')}
        </button>
        <div className="py-f" />
      </div>
      <div className="py-bot">
        <button type="button" className="py-who" aria-label={t('method.scene.repeat')} />
        <div className="py-say" tabIndex={-1} aria-live="polite" />
        <div className="py-act" />
        {end && (
          <div className="py-end">
            <button type="button" className="py-b py-soft" onClick={() => player.current.restart()}>
              {t('method.scene.again')}
            </button>
            <button type="button" className="py-b py-light" onClick={leave}>
              {after.label}
            </button>
          </div>
        )}
        <div className="py-dots" aria-hidden="true" />
      </div>
    </dialog>
  );
}
