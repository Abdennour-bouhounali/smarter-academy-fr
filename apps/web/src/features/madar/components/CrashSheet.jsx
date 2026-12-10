import { useTranslation } from 'react-i18next';
import { Flag, Fuel, HeartPulse } from 'lucide-react';
import { crashOptions, formatScore } from '../madarModel';
import { Zero } from './Art';
import CostBadge from './CostBadge';
import Sheet, { primaryBtn, secondaryBtn } from './Sheet';

/**
 * La chute : Zéro sonné, le score atteint, puis le CHOIX — continuer (une vie), gagner une vie à la station de
 * ravitaillement pour continuer, ou terminer la partie. C'est ici que la boucle « résoudre pour rejouer » se ferme.
 */
export default function CrashSheet({ game = 'orbit', score, wave = 0, level = 1, hearts, revives, maxRevives, busy, error, onRevive, onRefuel, onEnd }) {
  const { t } = useTranslation('madar');
  const options = crashOptions({ hearts, revives, maxRevives });
  const ns = game === 'defense' ? 'defense.crash' : game === 'explorer' ? 'explorer.crash' : 'crash';
  return (
    <Sheet labelledBy="madar-crash-title" tone="danger" side={game === 'defense' || game === 'explorer'} data-madar-crash>
      <div className="flex items-center gap-3">
        <Zero pose="sad" size={96} className="mg-shake" />
        <div className="min-w-0 flex-1">
          <h2 id="madar-crash-title" className="text-[28px] font-black leading-tight">{t(`${ns}.title`)}</h2>
          <p className="mt-1 text-[14.5px] font-bold text-[#5c6689]">
            {game === 'defense' ? t('defense.crash.subtitle', { wave, score: formatScore(score) })
              : game === 'explorer' ? t('explorer.crash.subtitle', { level, score: formatScore(score) })
                : t('crash.subtitle', { score: formatScore(score) })}
          </p>
        </div>
      </div>
      <div className="mt-5 space-y-3">
        {options.revive && (
          <button type="button" className={primaryBtn} onClick={onRevive} disabled={busy} data-action="revive" data-autofocus>
            <HeartPulse size={22} aria-hidden="true" /> {t(`${ns}.revive`)}
            <CostBadge />
          </button>
        )}
        {options.refuelToRevive && (
          <button type="button" className={primaryBtn} onClick={onRefuel} disabled={busy} data-action="refuel-revive" data-autofocus>
            <Fuel size={22} aria-hidden="true" /> {t(`${ns}.reviveByRefuel`)}
          </button>
        )}
        <button type="button" className={secondaryBtn} onClick={onEnd} disabled={busy} data-action="end">
          <Flag size={16} aria-hidden="true" /> {t('crash.end')}
        </button>
      </div>
      <p className="mt-4 text-center text-[12.5px] font-bold text-[#5c6689]">
        {options.revivesLeft > 0 ? t('crash.revivesLeft', { count: options.revivesLeft }) : t('crash.noRevives')}
      </p>
      {error && <p role="alert" className="mg-alert mt-3">{error}</p>}
    </Sheet>
  );
}
