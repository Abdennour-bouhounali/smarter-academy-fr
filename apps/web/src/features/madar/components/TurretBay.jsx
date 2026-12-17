import { useTranslation } from 'react-i18next';
import { Check, Lock } from 'lucide-react';
import Panel from './Panel';
import TurretIcon from './TurretIcon';

/**
 * Les machines de « Défense de la planète » : ouvertes ou non, et ce qui les ouvre —
 * tenir plus de vagues, ou répondre juste à la station de ravitaillement. Jamais une leçon
 * terminée, jamais un achat.
 */
export default function TurretBay({ turrets }) {
  const { t } = useTranslation('madar');
  return (
    <Panel aria-labelledby="madar-turrets-title" data-madar-turrets>
      <h2 id="madar-turrets-title" className="mg-h">{t('defense.turrets.title')}</h2>
      <p className="mg-sub mt-0.5">{t('defense.turrets.subtitle')}</p>
      <ul className="m-0 mt-2.5 grid list-none grid-cols-3 gap-2 p-0">
        {turrets.map((tur) => {
          const ratio = tur.rule ? Math.min(1, tur.rule.progress / tur.rule.threshold) : 1;
          const open = tur.unlocked || !tur.rule;
          return (
            <li
              key={tur.id}
              className={`mg-tile flex relative h-[114px] flex-col items-center justify-center gap-0.5 px-1.5 text-center ${open ? '' : 'mg-tile--off'}`}
              title={t(`defense.turrets.${tur.id}.desc`)}
              data-turret={tur.id}
            >
              <TurretIcon type={tur.id} size={40} locked={!open} />
              <span className="text-[14px] font-black leading-tight">{t(`defense.turrets.${tur.id}.name`)}</span>
              {open ? (
                <span className="inline-flex items-center gap-0.5 text-[14px] font-black leading-tight text-[#0d5a36]"><Check size={17} strokeWidth={3.4} className="absolute right-1.5 top-1.5" aria-hidden="true" />{t('defense.turrets.ready')}</span>
              ) : (
                <>
                  <span className="inline-flex items-center gap-1 text-[14px] font-bold leading-tight">
                    <Lock size={14} className="absolute right-1.5 top-1.5" aria-hidden="true" />
                    {tur.rule.kind === 'wave' ? t('defense.turrets.ruleWave', { n: tur.rule.threshold }) : t('ships.ruleRefuel', { n: tur.rule.threshold })}
                  </span>
                  <span className="mg-bar mt-1 shrink-0 !h-[5px] w-full" aria-hidden="true"><i style={{ width: `${ratio * 100}%` }} /></span>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
