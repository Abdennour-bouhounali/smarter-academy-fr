import { useTranslation } from 'react-i18next';
import { Check, Lock } from 'lucide-react';
import { formatScore } from '../madarModel';
import Panel from './Panel';
import ShipIcon from './ShipIcon';

/**
 * « Le hangar » : chaque fusée, ouverte ou non, et ce qui l'ouvre — un record (voler loin) ou des réponses justes à la
 * station de ravitaillement. Jamais une leçon terminée, jamais un achat.
 */
export default function ShipBay({ ships, selected, onSelect, busy }) {
  const { t } = useTranslation('madar');
  return (
    <Panel aria-labelledby="madar-ships-title" data-madar-ships>
      <h2 id="madar-ships-title" className="mg-h">{t('ships.title')}</h2>
      <p className="mg-sub mt-0.5">{t('ships.subtitle')}</p>
      <ul className="mt-2.5 grid grid-cols-3 gap-2">
        {ships.map((ship) => {
          const isSelected = ship.id === selected;
          const ratio = ship.rule ? Math.min(1, ship.rule.progress / ship.rule.threshold) : 1;
          return (
            <li key={ship.id}>
              <button
                type="button"
                disabled={!ship.unlocked || isSelected || busy}
                onClick={() => onSelect(ship.id)}
                aria-pressed={isSelected}
                className={`mg-tile flex relative h-[114px] w-full flex-col items-center justify-center gap-0.5 px-1.5 text-center ${isSelected ? 'mg-tile--on' : ship.unlocked ? '' : 'mg-tile--off'}`}
                data-ship={ship.id}
              >
                <ShipIcon id={ship.id} size={58} locked={!ship.unlocked} />
                <span className="text-[14px] font-black leading-tight">{t(`ships.names.${ship.id}`)}</span>
                {isSelected && <span className="inline-flex items-center gap-0.5 text-[14px] font-black leading-tight text-[#0d5a36]"><Check size={17} strokeWidth={3.4} className="absolute right-1.5 top-1.5" aria-hidden="true" />{t('ships.selected')}</span>}
                {!ship.unlocked && ship.rule && (
                  <>
                    <span className="inline-flex items-center gap-1 text-[14px] font-bold leading-tight text-[#4b6976]">
                      <Lock size={14} className="absolute right-1.5 top-1.5" aria-hidden="true" />
                      {ship.rule.kind === 'best' ? t('ships.ruleBest', { n: formatScore(ship.rule.threshold) }) : t('ships.ruleRefuel', { n: ship.rule.threshold })}
                    </span>
                    <span className="mg-bar mt-1 shrink-0 w-full" style={{ height: 5 }} aria-hidden="true"><i style={{ width: `${ratio * 100}%` }} /></span>
                  </>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
