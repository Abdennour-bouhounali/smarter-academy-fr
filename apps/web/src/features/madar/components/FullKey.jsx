import { useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Maximize2, Minimize2 } from 'lucide-react';

/**
 * LE PLEIN ÉCRAN, DANS LE JEU (propriétaire, 2026-12-09 : « add the full screen button inside the game and the exit
 * when he be in full screen mode ») : une touche parmi celles du jeu — à côté du son dans l'accueil, à côté de la pause
 * pendant une partie. En plein écran elle devient la SORTIE : jaune, avec ses mots dans l'accueil.
 *
 * L'interrupteur n'est pas ici : c'est celui du cadre des jeux (`components/student/GameSpaceFrame.jsx`), reçu par le
 * contexte de l'`Outlet` (`{ full, toggleFull }`). Sans cadre — le professeur joue dans sa propre fenêtre — la touche
 * ne s'affiche pas. Quand elle est à l'écran, la touche de coin du cadre se retire (`madar.css`).
 *
 * `label` : la touche porte ses mots (l'accueil a la place) ; sinon elle est ronde (l'affichage d'une partie).
 */
export default function FullKey({ label = false, className = '' }) {
  const { t } = useTranslation('madar');
  const frame = useOutletContext();
  if (typeof frame?.toggleFull !== 'function') return null;
  const full = Boolean(frame.full);
  const text = full ? t('screen.leave') : t('screen.full');
  const Icon = full ? Minimize2 : Maximize2;
  return (
    <button
      type="button"
      onClick={frame.toggleFull}
      aria-pressed={full}
      aria-label={text}
      title={text}
      className={`mg-chip ${label ? '' : 'mg-chip--round'} ${full ? 'mg-chip--sun' : ''} ${className}`}
      data-madar-full={full ? 'on' : 'off'}
    >
      <Icon size={19} strokeWidth={2.8} aria-hidden="true" />
      {label && <span>{text}</span>}
    </button>
  );
}
