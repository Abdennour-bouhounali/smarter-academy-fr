import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, HeartCrack, Megaphone, X } from 'lucide-react';
import { adjustmentKind } from '../madarModel';

const ICONS = { gave: Heart, took: HeartCrack, warned: Megaphone };
const TONES = {
  gave: { background: '#d5f3e1', borderColor: '#2fbf71', color: '#0f5c33' },
  took: { background: '#fde4ee', borderColor: '#e86fa3', color: '#8f1f55' },
  warned: { background: '#fff3c4', borderColor: '#f2b84b', color: '#6b4a00' },
};

/**
 * Ce que l'enseignant a fait des vies de l'élève depuis sa dernière visite : donné (effort), retiré (triche), ou un
 * simple avertissement (rien à retirer) — avec le motif et le mot du professeur. Montré une fois : le serveur le marque
 * lu en le servant.
 */
export default function AdjustmentNotice({ adjustments, onDismiss }) {
  const { t } = useTranslation('madar');
  const [open, setOpen] = useState(true);
  if (!adjustments?.length) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="mg space-y-2" role="status" data-madar-adjustments>
          {adjustments.map((a, i) => {
            const kind = adjustmentKind(a.applied);
            const Icon = ICONS[kind];
            return (
              <div key={`${a.at}-${i}`} className="flex items-start gap-2.5 rounded-2xl border-[3px] border-solid px-3 py-2" style={TONES[kind]}>
                <Icon size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
                <div className="min-w-0 flex-1 text-[13.5px] font-bold leading-snug">
                  <p>
                    <span className="font-black">{kind === 'warned' ? t('adjust.warned') : t(`adjust.${kind}`, { count: Math.abs(a.applied) })}</span>
                    <span className="opacity-80"> · {t(`adjust.reasons.${a.reason}`)}</span>
                  </p>
                  {a.note && <p className="mt-0.5">« <bdi>{a.note}</bdi> »</p>}
                </div>
                {i === 0 && (
                  <button type="button" onClick={() => { setOpen(false); onDismiss?.(); }} aria-label={t('adjust.dismiss')} title={t('adjust.dismiss')}
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/70 hover:bg-white">
                    <X size={15} aria-hidden="true" />
                  </button>
                )}
              </div>
            );
          })}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
