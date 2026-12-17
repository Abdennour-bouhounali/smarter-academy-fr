import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Fuel, Gem, Loader2, Map, RotateCcw, Star, TrendingUp } from 'lucide-react';
import { ArrowForward } from '../../../components/common/DirectionalIcons';
import { formatScore, rankMovement } from '../madarModel';
import { Zero } from './Art';
import CostBadge from './CostBadge';
import HeartsRow from './HeartsRow';
import { Confetti } from './Results';
import Sheet, { Quay, primaryBtn, secondaryBtn } from './Sheet';

/**
 * La fin d'une sortie de « L’explorateur » : réussie ou non, les étoiles qui
 * s'allument une à une (terminée · tous les cristaux · sans reprise — calculées
 * par le serveur), les cristaux, le score, la sortie suivante débloquée. Puis :
 * sortie suivante, rejouer, faire le plein, carte des sorties.
 */
export default function ExplorerResults({ local, result, saving, error, hearts, maxHearts, canPlay, onNext, onRetry, onRefuel, onMap }) {
  const { t } = useTranslation('madar');
  const reduce = useReducedMotion();
  const level = result?.level;
  const completed = result ? result.run.completed : local.completed;
  const stars = level?.stars ?? 0;
  const movement = rankMovement(result?.rank);
  const goals = [
    [stars >= 1, 'explorer.results.star1'],
    [Boolean(level && level.crystals >= level.totalCrystals), 'explorer.results.star2'],
    [stars >= 3, 'explorer.results.star3'],
  ];

  return (
    <Sheet labelledBy="explorer-results-title" wide data-explorer-results={completed ? 'won' : 'failed'}>
      {completed && !reduce && <Confetti />}
      <Quay tall hearts={<HeartsRow hearts={hearts} max={maxHearts} size={24} />} zero={<Zero pose={completed ? 'cheer' : 'sad'} size={144} className={completed ? 'mg-bob' : ''} />}>
        <p className="!mt-0">{t('explorer.levelName', { n: local.level })}</p>
        <h2 id="explorer-results-title">{completed ? t('explorer.results.won') : t('explorer.results.failed')}</h2>
        <div className="mt-2 flex items-end gap-2" role="img" aria-label={t('explorer.map.stars', { n: stars })}>
          {[1, 2, 3].map((i) => (
            <motion.span
              key={i}
              initial={reduce ? false : { scale: 0, rotate: -40 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: reduce ? 0 : 0.25 + i * 0.25, type: 'spring', stiffness: 400, damping: 14 }}
            >
              <Star size={46} strokeWidth={2} aria-hidden="true" className={i <= stars ? 'fill-[#ffdf8f] text-[#14384a]' : 'fill-[#fffdf5] text-[#14384a] opacity-50'} />
            </motion.span>
          ))}
        </div>
      </Quay>

      <div className="mg-sheet__in">
        <div className="min-w-0 flex-1">
          <dl className="mg-figures !grid-cols-2">
            <div className="mg-stat">
              <dd className="order-1 m-0"><b className="mg-num block" data-final-score={result?.run?.score ?? local.score}>{formatScore(result?.run?.score ?? local.score)}</b></dd>
              <dt className="order-2"><span>{t('results.score')}</span></dt>
            </div>
            <div className="mg-stat">
              <dd className="order-1 m-0"><b className="mg-num inline-flex items-center gap-1.5"><Gem size={20} className="text-[#0e6a8a]" aria-hidden="true" />{local.crystals}{' / '}{local.totalCrystals}</b></dd>
              <dt className="order-2"><span>{t('explorer.results.crystals')}</span></dt>
            </div>
          </dl>
          <ul className="m-0 mt-2.5 list-none space-y-1.5 p-0">
            {goals.map(([done, key]) => (
              <li key={key} className={`flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-[15.5px] font-bold ${done ? 'bg-[#fff3cf] text-[#14384a]' : 'bg-[#f1f8f5] text-[#4b6976]'}`}>
                <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${done ? 'bg-[#157a4b] text-white' : 'bg-[#d5eef0] text-transparent'}`}><Check size={13} strokeWidth={4} aria-hidden="true" /></span>
                {t(key)}
              </li>
            ))}
          </ul>
          <div className="mt-2 min-h-[22px] space-y-1 text-center text-[16px] font-bold" aria-live="polite">
            {saving && <p className="inline-flex items-center gap-2 text-[#4b6976]"><Loader2 size={14} className="mg-spin" aria-hidden="true" />{t('results.saving')}</p>}
            {error && <p role="alert" className="mg-alert">{error}</p>}
            {level?.nextUnlocked && <p className="font-black text-[#157a4b]">{t('explorer.results.unlocked', { n: level.next })}</p>}
            {result?.newBest && <p><span className="mg-tag mg-tag--sun">{t('results.newBest')}</span></p>}
            {movement?.kind === 'up' && <p className="inline-flex items-center gap-1.5 font-black text-[#157a4b]"><TrendingUp size={16} strokeWidth={3} aria-hidden="true" />{t('results.rankUp', { n: movement.to })}</p>}
            {result?.run?.flagged && <p className="text-[14px] text-[#4b6976]">{t('results.flagged')}</p>}
          </div>
        </div>

      <div className="mt-4 flex items-center gap-3">
        <button type="button" className={`${secondaryBtn} !w-auto shrink-0`} onClick={onMap} disabled={saving} data-action="map">
          <Map size={17} aria-hidden="true" /> {t('explorer.results.map')}
        </button>
        {completed && level?.next && canPlay && (
          <button type="button" className={`${secondaryBtn} !w-auto shrink-0`} onClick={onRetry} disabled={saving}><RotateCcw size={17} aria-hidden="true" /> {t('explorer.results.retry')}</button>
        )}
        {completed && level?.next && canPlay && (
          <button type="button" className={`${primaryBtn} min-w-0 flex-1`} onClick={() => onNext(level.next)} disabled={saving} data-action="next-level" data-autofocus>
            <ArrowForward size={21} className="shrink-0" aria-hidden="true" /> {t('explorer.results.next', { n: level.next })} <CostBadge />
          </button>
        )}
        {(!completed || !level?.next) && canPlay && (
          <button type="button" className={`${primaryBtn} min-w-0 flex-1`} onClick={onRetry} disabled={saving} data-action="retry" data-autofocus>
            <RotateCcw size={21} strokeWidth={2.8} className="shrink-0" aria-hidden="true" /> {t('explorer.results.retry')} <CostBadge />
          </button>
        )}
        {!canPlay && hearts < maxHearts && (
          <button type="button" className={`${primaryBtn} min-w-0 flex-1`} onClick={onRefuel} disabled={saving} data-action="refuel" data-autofocus>
            <Fuel size={21} className="shrink-0" aria-hidden="true" /> {t('results.refuel')}
          </button>
        )}
      </div>
      </div>
    </Sheet>
  );
}
