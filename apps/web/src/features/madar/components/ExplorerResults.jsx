import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Fuel, Gem, Loader2, Map, RotateCcw, Star, TrendingUp } from 'lucide-react';
import { ArrowForward } from '../../../components/common/DirectionalIcons';
import { formatScore, rankMovement } from '../madarModel';
import { Zero } from './Art';
import CostBadge from './CostBadge';
import HeartsRow from './HeartsRow';
import { Confetti } from './Results';
import Sheet, { primaryBtn, secondaryBtn } from './Sheet';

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
      <div className="flex items-stretch gap-6">
        <div className="flex w-[250px] shrink-0 flex-col items-center text-center">
          <Zero pose={completed ? 'cheer' : 'sad'} size={104} className={completed ? 'mg-bob' : ''} />
          <p className="mt-1 text-[13px] font-black uppercase tracking-wider text-[#5c6689]">{t('explorer.levelName', { n: local.level })}</p>
          <h2 id="explorer-results-title" className="mt-0.5 text-[24px] font-black leading-tight">{completed ? t('explorer.results.won') : t('explorer.results.failed')}</h2>
          <div className="mt-2 flex items-end justify-center gap-2" role="img" aria-label={t('explorer.map.stars', { n: stars })}>
            {[1, 2, 3].map((i) => (
              <motion.span
                key={i}
                initial={reduce ? false : { scale: 0, rotate: -40 }}
                animate={{ scale: i === 2 ? 1.2 : 1, rotate: 0 }}
                transition={{ delay: reduce ? 0 : 0.25 + i * 0.25, type: 'spring', stiffness: 400, damping: 14 }}
                className={i === 2 ? 'mb-2' : ''}
              >
                <Star size={i === 2 ? 52 : 42} strokeWidth={2.4} aria-hidden="true" className={i <= stars ? 'fill-[#ffd25e] text-[#3b6cf6]' : 'fill-[#eef2ff] text-[#c3cdf0]'} />
              </motion.span>
            ))}
          </div>
          <span className="mg-chip mg-chip--flat mt-3"><HeartsRow hearts={hearts} max={maxHearts} size={20} /></span>
        </div>

        <div className="min-w-0 flex-1">
          <dl className="grid grid-cols-2 gap-2">
            <div className="mg-tile mg-stat">
              <dd className="order-1 m-0"><b className="mg-num block" data-final-score={result?.run?.score ?? local.score}>{formatScore(result?.run?.score ?? local.score)}</b></dd>
              <dt className="order-2"><span>{t('results.score')}</span></dt>
            </div>
            <div className="mg-tile mg-stat">
              <dd className="order-1 m-0"><b className="mg-num inline-flex items-center gap-1.5"><Gem size={20} className="text-[#19a3a8]" aria-hidden="true" />{local.crystals}{' / '}{local.totalCrystals}</b></dd>
              <dt className="order-2"><span>{t('explorer.results.crystals')}</span></dt>
            </div>
          </dl>
          <ul className="m-0 mt-2.5 list-none space-y-1.5 p-0">
            {goals.map(([done, key]) => (
              <li key={key} className={`flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-[13.5px] font-black ${done ? 'bg-[#fff3c4] text-[#16203d]' : 'bg-[#f6f8ff] text-[#9aa3c4]'}`}>
                <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${done ? 'bg-[#2fbf71] text-white' : 'bg-[#dfe6ff] text-transparent'}`}><Check size={13} strokeWidth={4} aria-hidden="true" /></span>
                {t(key)}
              </li>
            ))}
          </ul>
          <div className="mt-2 min-h-[22px] space-y-1 text-center text-[13.5px] font-bold" aria-live="polite">
            {saving && <p className="inline-flex items-center gap-2 text-[#5c6689]"><Loader2 size={14} className="mg-spin" aria-hidden="true" />{t('results.saving')}</p>}
            {error && <p role="alert" className="mg-alert">{error}</p>}
            {level?.nextUnlocked && <p className="font-black text-[#14703f]">{t('explorer.results.unlocked', { n: level.next })}</p>}
            {result?.newBest && <p><span className="mg-tag mg-tag--sun">{t('results.newBest')}</span></p>}
            {movement?.kind === 'up' && <p className="inline-flex items-center gap-1.5 font-black text-[#14703f]"><TrendingUp size={16} strokeWidth={3} aria-hidden="true" />{t('results.rankUp', { n: movement.to })}</p>}
            {result?.run?.flagged && <p className="text-[12px] text-[#5c6689]">{t('results.flagged')}</p>}
          </div>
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
    </Sheet>
  );
}
