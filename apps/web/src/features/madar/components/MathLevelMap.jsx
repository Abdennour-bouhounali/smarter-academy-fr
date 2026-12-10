import { useTranslation } from 'react-i18next';
import { Lock } from 'lucide-react';
import { POSITIONS, levelOfPos, levelsByDomain, subOfPos } from '../sniper/levels';
import { mentalLevelsByDomain } from '../mental/levels';
import { bridgeLevelsByDomain } from '../odd/levels';
import { SUB_LETTERS } from './SniperHud';

/**
 * Où en est l'élève dans les 50 paliers d'un jeu de mathématiques : sa position (palier · A/B/C, une barre sur les 150
 * sous-paliers), puis la carte des familles, TOUTE visible (rien à déplier, rien ne défile). Un palier ouvert se rejoue
 * d'un clic ; un palier fermé attend (on l'ouvre en y arrivant, le jeu s'adapte tout seul).
 *
 * `progress` : `GET /madar › sniper | odd | mental` — position, unlockedUpTo, entryLevel.
 * `catalog` : `sniper` (les 50 paliers de « Chasseur de valeurs »), `mental` (ceux du calcul mental) ou `odd` (ceux du
 * « Pont des nombres ») — chaque jeu a les siens, sur les mêmes 150 positions.
 */
const CATALOGS = { sniper: levelsByDomain, mental: mentalLevelsByDomain, odd: bridgeLevelsByDomain };
export default function MathLevelMap({ progress, catalog = 'sniper', disabled, onPlay }) {
  const { t } = useTranslation('madar');
  const ns = CATALOGS[catalog] ? catalog : 'sniper';
  const byDomain = CATALOGS[ns];
  const position = progress?.position ?? 0;
  const level = levelOfPos(position);
  const sub = subOfPos(position);
  const open = progress?.unlockedUpTo ?? 1;
  const domains = byDomain();
  const current = domains.flatMap((d) => d.levels).find((l) => l.n === level);

  return (
    <div className="mg-card w-full max-w-[430px] p-3" data-math-levels>
      <div className="mg-tile px-3 py-2" data-math-position={position}>
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-[11.5px] font-black uppercase tracking-wider text-[#5c6689]">{t('sniper.lobby.youAre')}</span>
          <span className="text-[17px] font-black text-[#2a50c8]">{t('sniper.hud.level', { n: level, sub: SUB_LETTERS[sub - 1] })}</span>
          <span className="text-[13.5px] font-black">{current ? t(`${ns}.levels.${current.id}`) : ''}</span>
        </p>
        <span className="mg-bar mg-bar--leaf mt-1.5" aria-hidden="true"><i style={{ width: `${((position + 1) / POSITIONS) * 100}%` }} /></span>
        <p className="mt-1 text-[11.5px] font-bold leading-snug text-[#5c6689]">{t('sniper.lobby.adaptHint')}</p>
      </div>

      <p className="mt-2 text-[12.5px] font-black">{t('sniper.lobby.map', { n: open })}</p>
      <div className="mt-1 space-y-[3px]" data-math-map>
        {domains.map(({ domain, levels }) => (
          <div key={domain} className="flex items-center gap-2">
            <p className="w-[128px] shrink-0 truncate text-[11.5px] font-bold leading-tight text-[#5c6689]" title={t(`${ns}.domains.${domain}`)}>{t(`${ns}.domains.${domain}`)}</p>
            <ol className="flex flex-1 flex-wrap gap-1">
              {levels.map((l) => {
                const unlocked = l.n <= open;
                const here = l.n === level;
                return (
                  <li key={l.id}>
                    <button
                      type="button"
                      onClick={() => onPlay(l.n)}
                      disabled={!unlocked || disabled}
                      title={t(`${ns}.levels.${l.id}`)}
                      aria-label={`${t('sniper.hud.level', { n: l.n, sub: '' })} — ${t(`${ns}.levels.${l.id}`)}`}
                      className={`mg-tile grid h-[27px] w-[30px] place-items-center !rounded-[9px] !border-2 text-[12px] font-black ${here ? 'mg-tile--on' : unlocked ? '' : 'mg-tile--off'}`}
                      data-level={l.n}
                      data-unlocked={unlocked || undefined}
                    >
                      {unlocked ? l.n : <Lock size={11} aria-hidden="true" />}
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </div>
    </div>
  );
}
