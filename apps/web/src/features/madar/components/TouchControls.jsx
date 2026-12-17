import { useTranslation } from 'react-i18next';
import { ArrowBigUp } from 'lucide-react';
import { ChevronBack, ChevronForward } from '../../../components/common/DirectionalIcons';

/**
 * Les commandes tactiles de « L’explorateur » : deux flèches d'un côté, un gros
 * bouton de saut de l'autre — les deux pouces. Le palier avance vers la
 * DROITE : la flèche ▶ fait avancer, ◀ fait reculer. Appui maintenu = action continue (le saut
 * maintenu va plus haut). Multi-touch : on court et on saute en même temps.
 */
export default function TouchControls({ onPress }) {
  const { t } = useTranslation('madar');
  const bind = (part) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      // La capture garde l'appui même si le pouce glisse hors du bouton ; elle peut échouer (pointeur déjà relâché) : sans gravité.
      try { e.currentTarget.setPointerCapture?.(e.pointerId); } catch { /* rien */ }
      onPress(part, true);
    },
    onPointerUp: () => onPress(part, false),
    onPointerCancel: () => onPress(part, false),
    onPointerLeave: () => onPress(part, false),
    // Un appui ne reste jamais collé : la capture perdue le relâche aussi.
    onLostPointerCapture: () => onPress(part, false),
    onContextMenu: (e) => e.preventDefault(),
  });
  const btn = 'grid touch-none select-none place-items-center rounded-full border-[3px] border-solid border-[#14384a] bg-[#fffdf5] text-[#14384a] shadow-[inset_0_-5px_0_#ffdf8f] active:translate-y-1 active:shadow-none';
  return (
    <div className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-between px-5 pb-[max(18px,env(safe-area-inset-bottom))]" style={{ paddingRight: 72 }} data-touch-controls>
      <div className="flex gap-3">
        <button type="button" aria-label={t('explorer.controls.back')} className={`${btn} h-16 w-16 self-end`} {...bind('back')}><ChevronBack size={32} aria-hidden="true" /></button>
        <button type="button" aria-label={t('explorer.controls.forward')} className={`${btn} h-20 w-20`} {...bind('forward')}><ChevronForward size={40} aria-hidden="true" /></button>
      </div>
      <button type="button" aria-label={t('explorer.controls.jump')} className={`${btn} h-24 w-24 !bg-[#157a4b] !text-white !shadow-[inset_0_-5px_0_#0d5a36]`} {...bind('jump')}><ArrowBigUp size={46} aria-hidden="true" /></button>
    </div>
  );
}
