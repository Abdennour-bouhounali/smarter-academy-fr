import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { Fuel, Home, Loader2, RotateCcw, TrendingUp } from 'lucide-react';
import { sectorAt } from '../engine/constants';
import { formatScore, rankMovement } from '../madarModel';
import { Zero } from './Art';
import CostBadge from './CostBadge';
import HeartsRow from './HeartsRow';
import RunnerMisses from './RunnerMisses';
import Sheet, { primaryBtn, secondaryBtn } from './Sheet';
import ShipIcon from './ShipIcon';
import TurretIcon from './TurretIcon';
import { SUB_LETTERS } from './SniperHud';

function useCountUp(target, reduce) {
  const [value, setValue] = useState(reduce ? target : 0);
  useEffect(() => {
    if (reduce) {
      setValue(target);
      return undefined;
    }
    let raf = 0;
    const start = performance.now();
    const dur = Math.min(1400, 500 + target / 4);
    const tick = (now) => {
      const k = Math.min(1, (now - start) / dur);
      setValue(Math.round(target * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, reduce]);
  return value;
}

const CONFETTI = ['#ffd25e', '#e86fa3', '#19a3a8', '#7a6ff0', '#2fbf71', '#3b6cf6'];

/** Des confettis de l'accueil, pour un record. */
export function Confetti() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 h-0" aria-hidden="true">
      {Array.from({ length: 30 }, (_, i) => (
        <motion.span
          key={i}
          className="absolute block h-3 w-2 rounded-sm"
          style={{ left: `${(i * 37) % 100}%`, background: CONFETTI[i % CONFETTI.length] }}
          initial={{ y: 0, opacity: 1, rotate: 0 }}
          animate={{ y: [-10 - (i % 5) * 18, 300 + (i % 7) * 30], opacity: [1, 1, 0], rotate: (i % 2 ? 1 : -1) * 540 }}
          transition={{ duration: 1.6 + (i % 5) * 0.2, ease: 'easeOut', delay: (i % 6) * 0.05 }}
        />
      ))}
    </div>
  );
}

/**
 * Le bilan d'une partie : Zéro, le score qui monte, « Nouveau record ! » quand c'est vrai (et des confettis), ce que la
 * partie a fait, la montée au classement — jamais une descente — et ce qui vient de s'ouvrir (fusée, machine). Puis :
 * rejouer, ou faire le plein.
 */
export default function Results({ game = 'orbit', local, result, saving, error, hearts, maxHearts, canPlay, free = false, onAgain, onRefuel, onHome, onFlyShip }) {
  const { t } = useTranslation('madar');
  const reduce = useReducedMotion();
  const score = result?.run?.score ?? local.score;
  const shown = useCountUp(score, reduce);
  const newBest = Boolean(result?.newBest);
  const movement = rankMovement(result?.rank);
  const unlocked = result?.unlocked ?? [];
  const toBeat = result && !newBest && result.best > score ? result.best - score : null;

  const runner = game === 'odd';
  const tiles = runner ? [
    ['odd.results.coins', formatScore(local.coins ?? 0)],
    ['odd.results.points', formatScore(local.points ?? 0)],
    ['odd.results.gates', `${local.hits ?? 0}\u00a0/\u00a0${local.gates ?? 0}`],
    ['odd.results.combo', local.bestCombo ?? 0],
  ] : free ? [
    ['sniper.results.round', result?.run?.wave ?? local.round],
    [`${game}.results.hits`, local.hits],
    ['sniper.results.accuracy', local.accuracy == null ? '—' : `${Math.round(local.accuracy * 100)} %`],
    ['results.combo', local.bestStreak],
  ] : game === 'defense' ? [
    ['defense.results.wave', result?.run?.wave ?? local.wave],
    ['defense.results.kills', local.kills],
    ['lobby.best', formatScore(result?.best ?? 0)],
    ['defense.lobby.bestWave', result?.bestWave ?? '—'],
  ] : [
    ['results.stars', local.stars],
    ['results.near', local.nearMisses],
    ['results.combo', local.bestCombo],
    ['results.sector', t(`sectors.${sectorAt(local.sector).id}`)],
  ];

  return (
    <Sheet labelledBy="madar-results-title" wide data-madar-results>
      {newBest && !reduce && <Confetti />}

      <div className="flex items-center gap-5">
        <div className="flex w-[250px] shrink-0 flex-col items-center text-center">
          <Zero pose={newBest ? 'cheer' : 'hello'} size={120} />
          <h2 id="madar-results-title" className="mt-1 text-[15px] font-black text-[#5c6689]">{t(`games.${game}.over`)}</h2>
          {newBest && (
            <motion.p initial={reduce ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 14 }}
              className="mg-tag mg-tag--sun mt-1 !px-3 !py-1 !text-[14px]" data-new-best>
              {t('results.newBest')}
            </motion.p>
          )}
          <p className="mg-toon mg-num mt-2 text-[64px]" data-final-score={score}>{formatScore(shown)}{runner && <span className="text-[34px]">{'\u00a0m'}</span>}</p>
          <p className="mt-2 text-[12.5px] font-black uppercase tracking-wider text-[#5c6689]">{t(runner ? 'odd.results.distance' : 'results.score')}</p>
          <span className="mg-chip mg-chip--flat mt-3"><HeartsRow hearts={hearts} max={maxHearts} size={20} /></span>
        </div>

        <div className="min-w-0 flex-1">
          <dl className="grid grid-cols-2 gap-2">
            {tiles.map(([key, value]) => (
              <div key={key} className="mg-tile mg-stat">
                <dd className="order-1 m-0 max-w-full"><b className="block truncate">{value}</b></dd>
                <dt className="order-2"><span>{t(key)}</span></dt>
              </div>
            ))}
          </dl>
          {runner && <RunnerMisses misses={local.misses} />}

          <div className="mt-2.5 min-h-[22px] space-y-1 text-center text-[13.5px] font-bold" aria-live="polite">
            {saving && <p className="inline-flex items-center gap-2 text-[#5c6689]"><Loader2 size={14} className="mg-spin" aria-hidden="true" />{t('results.saving')}</p>}
            {error && <p role="alert" className="mg-alert">{error}</p>}
            {movement?.kind === 'up' && <p className="inline-flex items-center gap-1.5 font-black text-[#14703f]"><TrendingUp size={16} strokeWidth={3} aria-hidden="true" />{t('results.rankUp', { n: movement.to })}</p>}
            {movement?.kind === 'same' && <p className="text-[#5c6689]">{t('results.rank', { n: movement.to })}</p>}
            {toBeat !== null && <p className="text-[#5c6689]">{t('results.toBeat', { n: formatScore(toBeat) })}</p>}
            {result?.run?.flagged && <p className="text-[12px] text-[#5c6689]">{t('results.flagged')}</p>}
            {runner && local.record?.points && <p className="font-black text-[#14703f]" data-runner-record="points">{t('odd.results.recordPoints')}</p>}
            {runner && local.record?.coins && <p className="font-black text-[#14703f]" data-runner-record="coins">{t('odd.results.recordCoins')}</p>}
            {free && result?.level && (
              <p className={`inline-flex items-center gap-1.5 font-black ${result.level.change === 'up' ? 'text-[#14703f]' : 'text-[#16203d]'}`} data-level-result={result.level.change}>
                {t(`sniper.results.level.${result.level.change}`, {
                  from: t('sniper.hud.level', { n: result.level.from.level, sub: SUB_LETTERS[result.level.from.sub - 1] }),
                  to: t('sniper.hud.level', { n: result.level.to.level, sub: SUB_LETTERS[result.level.to.sub - 1] }),
                })}
              </p>
            )}
          </div>

          {unlocked.map((id) => (
            <motion.div key={id} initial={reduce ? false : { y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}
              className="mg-tile mg-tile--on mt-2 flex items-center gap-2.5 px-2.5 py-1.5" data-unlocked={id}>
              <ShipIcon id={id} size={64} />
              <div className="min-w-0 flex-1">
                <p className="text-[14.5px] font-black leading-tight">{t('ships.unlockedTitle')}</p>
                <p className="text-[12.5px] font-bold leading-snug text-[#5c6689]">{t('ships.unlockedBody', { name: t(`ships.names.${id}`) })}</p>
              </div>
              <button type="button" onClick={() => onFlyShip(id)} className="mg-btn mg-btn--sm">{t('ships.fly')}</button>
            </motion.div>
          ))}

          {(result?.unlockedTurrets ?? []).map((id) => (
            <motion.div key={id} initial={reduce ? false : { y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}
              className="mg-tile mg-tile--on mt-2 flex items-center gap-2.5 px-2.5 py-1.5" data-unlocked-turret={id}>
              <TurretIcon type={id} size={44} />
              <div className="min-w-0 flex-1">
                <p className="text-[14.5px] font-black leading-tight">{t('defense.results.turretsUnlocked')}</p>
                <p className="text-[12.5px] font-bold leading-snug text-[#5c6689]">{t('defense.results.turretsUnlockedBody', { name: t(`defense.turrets.${id}.name`) })}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button type="button" className={`${secondaryBtn} !w-auto shrink-0`} onClick={onHome} disabled={saving} data-action="home">
          <Home size={17} aria-hidden="true" /> {t('results.home')}
        </button>
        {canPlay && hearts < maxHearts && (
          <button type="button" className={`${secondaryBtn} !w-auto shrink-0`} onClick={onRefuel} disabled={saving}><Fuel size={17} aria-hidden="true" /> {t('results.refuel')}</button>
        )}
        {canPlay ? (
          <button type="button" className={`${primaryBtn} min-w-0 flex-1`} onClick={onAgain} disabled={saving} data-action="again" data-autofocus>
            <RotateCcw size={21} strokeWidth={2.8} className="shrink-0" aria-hidden="true" /> {free ? t('sniper.results.again') : t('results.again')}
            {!free && <CostBadge />}
          </button>
        ) : hearts < maxHearts ? (
          <button type="button" className={`${primaryBtn} min-w-0 flex-1`} onClick={onRefuel} disabled={saving} data-action="refuel" data-autofocus>
            <Fuel size={21} aria-hidden="true" /> {t('results.refuel')}
          </button>
        ) : null}
      </div>
    </Sheet>
  );
}
