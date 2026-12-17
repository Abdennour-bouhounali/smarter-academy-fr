import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { heartSlots } from '../madarModel';

export const HEART_PATH = 'M12 21C4 15 2 11 2 7.6C2 4.6 4.3 2.6 7 2.6c2 0 3.6 1 5 3 1.4-2 3-3 5-3 2.7 0 5 2 5 5C22 11 20 15 12 21Z';

/** Les vies, en cœurs du port (les mêmes que dans la salle des jeux) : pleins, vides, et celui qui vient d'être gagné bat une fois. */
export default function HeartsRow({ hearts, max, size = 22, pulseIndex = null, className = '' }) {
  const { t } = useTranslation('madar');
  const reduce = useReducedMotion();
  return (
    <div className={`flex items-center gap-1 ${className}`} role="img" aria-label={t('hearts.count', { n: hearts, max })} data-hearts={hearts}>
      {heartSlots(hearts, max).map((full, i) => (
        <motion.svg
          key={i}
          viewBox="0 0 24 24"
          width={size}
          height={size}
          aria-hidden="true"
          initial={false}
          animate={i === pulseIndex && !reduce ? { scale: [1, 1.5, 0.9, 1.15, 1] } : { scale: 1 }}
          transition={{ duration: 0.7 }}
        >
          <path d={HEART_PATH} fill={full ? '#f2708a' : 'none'} stroke="#14384a" strokeWidth="2.2" strokeLinejoin="round" opacity={full ? 1 : 0.45} />
        </motion.svg>
      ))}
    </div>
  );
}
