import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpCircle, Lock, Recycle, Wrench, X } from 'lucide-react';
import { TURRETS, TURRET_ORDER, sellValue, upgradeCost } from '../defense/constants';
import Stage from './Stage';
import TurretIcon from './TurretIcon';

/**
 * Le menu d'un plot, une carte à gauche du plateau (sous le score : elle ne cache aucun plot) : vide → les machines,
 * ce que chacune fait, son prix en points de recyclage, celles qu'on ne peut pas encore payer, celles qui sont
 * verrouillées (et ce qui les ouvre) ; occupé → améliorer ou démonter. Le temps ralentit tant qu'elle est ouverte.
 * Clavier : 1–5 installer, U améliorer, S démonter, Échap fermer.
 */
export default function BuildMenu({ slotId, getGame, turretsView, onBuild, onUpgrade, onSell, onClose }) {
  const { t } = useTranslation('madar');
  const reduce = useReducedMotion();
  const [, setTick] = useState(0);
  // Les points montent pendant que le menu est ouvert : relecture régulière.
  useEffect(() => {
    const id = setInterval(() => setTick((x) => x + 1), 250);
    return () => clearInterval(id);
  }, []);

  const game = getGame();
  const turret = game?.turrets.get(slotId) ?? null;
  const crystals = game?.crystals ?? 0;
  const rules = new Map((turretsView ?? []).map((v) => [v.id, v]));

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (!turret && /^[1-5]$/.test(e.key)) onBuild(TURRET_ORDER[Number(e.key) - 1]);
      if (turret && (e.key === 'u' || e.key === 'U')) onUpgrade();
      if (turret && (e.key === 's' || e.key === 'S')) onSell();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const cost = turret ? upgradeCost(turret.type, turret.level) : null;
  const price = (n, ok = true) => (
    <span className={`mg-num inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[13px] font-black ${ok ? 'bg-[#d5f3e1] text-[#14703f]' : 'bg-[#fde4ee] text-[#b02e6c]'}`}>
      <Recycle size={13} strokeWidth={3} aria-hidden="true" />{n}
    </span>
  );

  return (
    <Stage pass className="z-30">
      <motion.div
        initial={reduce ? false : { x: -30, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 420, damping: 26 }}
        className="mg-card mg-card--sm absolute left-5 top-[232px] w-[318px] p-3"
        role="dialog"
        aria-label={turret ? t(`defense.turrets.${turret.type}.name`) : t('defense.menu.build')}
        data-build-menu={slotId}
      >
        <div className="mb-2 flex items-center gap-2">
          <p className="min-w-0 flex-1 truncate text-[16px] font-black leading-tight">
            {turret ? `${t(`defense.turrets.${turret.type}.name`)} · ${t('defense.menu.level', { n: turret.level })}` : t('defense.menu.build')}
          </p>
          <button type="button" onClick={onClose} aria-label={t('defense.menu.close')} title={t('defense.menu.close')} className="mg-chip mg-chip--round !h-8 !w-8 !min-h-0"><X size={16} strokeWidth={3} aria-hidden="true" /></button>
        </div>

        {!turret && (
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
            {TURRET_ORDER.map((type, i) => {
              const rule = rules.get(type);
              const locked = rule ? !rule.unlocked : false;
              const affordable = crystals >= TURRETS[type].cost;
              return (
                <li key={type}>
                  <button
                    type="button"
                    disabled={locked || !affordable}
                    onClick={() => onBuild(type)}
                    data-build={type}
                    className={`mg-tile flex w-full items-center gap-2.5 px-2 py-1.5 text-left ${locked ? 'mg-tile--off' : affordable ? 'mg-tile--white' : ''}`}
                  >
                    <TurretIcon type={type} size={42} locked={locked} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 text-[14px] font-black leading-tight">
                        <span className="mg-key !h-[20px] !min-w-[20px] !px-1 !text-[11px]">{i + 1}</span>
                        {t(`defense.turrets.${type}.name`)}
                      </span>
                      <span className="mt-0.5 block text-[11.5px] font-bold leading-snug text-[#5c6689]">
                        {locked ? (
                          <span className="inline-flex items-center gap-1"><Lock size={11} aria-hidden="true" />{rule.rule.kind === 'wave' ? t('defense.turrets.ruleWave', { n: rule.rule.threshold }) : t('ships.ruleRefuel', { n: rule.rule.threshold })}</span>
                        ) : t(`defense.turrets.${type}.short`)}
                      </span>
                    </span>
                    {!locked && price(TURRETS[type].cost, affordable)}
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {turret && (
          <>
            <div className="flex items-center gap-3">
              <TurretIcon type={turret.type} size={64} />
              <p className="text-[13px] font-bold leading-snug text-[#5c6689]">{t(`defense.turrets.${turret.type}.desc`)}</p>
            </div>
            <div className="mt-3 flex flex-col gap-2">
              <button type="button" onClick={onUpgrade} disabled={cost === null || crystals < cost} data-action="upgrade" className="mg-btn mg-btn--go mg-btn--wide">
                <ArrowUpCircle size={19} strokeWidth={2.8} aria-hidden="true" />
                {cost === null ? t('defense.menu.max') : <>{t('defense.menu.upgrade')} <span className="mg-key">U</span> {price(cost, crystals >= cost)}</>}
              </button>
              <button type="button" onClick={onSell} data-action="sell" className="mg-btn mg-btn--wide mg-btn--sm">
                <Wrench size={16} strokeWidth={2.8} aria-hidden="true" /> {t('defense.menu.sell')} <span className="mg-key">S</span> {price(`+${sellValue(turret)}`)}
              </button>
            </div>
          </>
        )}
        <p className="mt-2 text-center text-[11.5px] font-bold text-[#5c6689]">{t('defense.menu.slowmo')}</p>
      </motion.div>
    </Stage>
  );
}
