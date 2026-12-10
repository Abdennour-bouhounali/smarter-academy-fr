import { useTranslation } from 'react-i18next';
import { Lock, Star } from 'lucide-react';

const WORLD_TINT = { moon: '#eef2ff', mars: '#ffe9df', nebula: '#ece9fd' };

/**
 * La carte des sorties de « L’explorateur » : trois mondes de quatre niveaux, les étoiles gagnées, le niveau suivant
 * mis en avant ; un niveau fermé attend le précédent. Choisir un niveau ouvert le lance (−1 vie).
 */
export default function LevelMap({ explorer, disabled, onPlay }) {
  const { t } = useTranslation('madar');
  const levels = explorer?.levels ?? [];
  const next = levels.find((l) => l.unlocked && !l.completed)?.n ?? null;
  const worlds = [...new Set(levels.map((l) => l.world))];

  return (
    <div className="space-y-1.5" title={t('explorer.map.rules')} data-level-map>
      {worlds.map((world) => (
        <section key={world} aria-label={t(`explorer.worlds.${world}`)} className="flex items-center gap-2">
          <p className="w-[78px] shrink-0 text-[12.5px] font-black leading-tight">{t(`explorer.worlds.${world}`)}</p>
          <ol className="grid flex-1 grid-cols-4 gap-1.5">
            {levels.filter((l) => l.world === world).map((l) => {
              const isNext = l.n === next;
              return (
                <li key={l.n}>
                  <button
                    type="button"
                    disabled={!l.unlocked || disabled}
                    onClick={() => onPlay(l.n)}
                    className={`mg-tile flex h-[42px] w-full flex-col items-center justify-center ${isNext ? 'mg-tile--on mg-pulse' : l.unlocked ? '' : 'mg-tile--off'}`}
                    style={l.unlocked && !isNext ? { background: WORLD_TINT[world] } : undefined}
                    data-level={l.n} data-unlocked={l.unlocked || undefined}
                  >
                    <span className="text-[15px] font-black leading-none">{l.unlocked ? l.n : <Lock size={14} aria-label={t('explorer.map.locked')} />}</span>
                    <span className="mt-0.5 flex gap-px" aria-label={t('explorer.map.stars', { n: l.stars })}>
                      {[1, 2, 3].map((i) => (
                        <Star key={i} size={10} aria-hidden="true" strokeWidth={2.4} color={i <= l.stars ? '#f2b84b' : '#c9d6ff'} fill={i <= l.stars ? '#ffd25e' : 'none'} />
                      ))}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
