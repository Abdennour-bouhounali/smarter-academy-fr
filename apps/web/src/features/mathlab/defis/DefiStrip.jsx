import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useEffectsPreference } from '../../../lessons/common/hooks/useEffectsPreference';
import { playMedal } from '../../practice/medals/medalSound';
import ZeroSays from '../shared/ZeroSays';
import { passedDefis, readEarned, readStripOpen, writeEarned, writeStripOpen } from './defiKit';

/** Le temps de calme après lequel un document est jugé : un défi se gagne quand le geste se pose, pas en passant. */
const SETTLE_MS = 350;
/** … mais un instrument qui écrit sans cesse (une caméra qui se replace, un tirage en cours) est jugé quand même. */
const MAX_WAIT_MS = 1400;
/** Le temps de la fête. */
const CHEER_MS = 4200;

/**
 * Les défis d'un instrument, vivants : la liste (chargée avec l'instrument),
 * ceux qui sont gagnés, celui qu'on fête. Le document arrive par le fil
 * (`defiKit › createDefiBus`) ; il est jugé quand l'élève s'arrête.
 *
 * @returns {null | {defis: Array, earned: string[], cheer: string|null, open: boolean, toggle: () => void}}
 *   `null` tant que l'instrument n'a pas de défis (ou hors du look jeu).
 */
export function useDefis({ tool, bus, enabled }) {
  const [defis, setDefis] = useState(null);
  const [earned, setEarned] = useState(() => readEarned(tool.id));
  const [cheer, setCheer] = useState(null);
  const [open, setOpen] = useState(readStripOpen);
  const earnedRef = useRef(earned);
  const { enabled: soundOn } = useEffectsPreference();
  const soundRef = useRef(soundOn);

  useEffect(() => {
    soundRef.current = soundOn;
  }, [soundOn]);

  useEffect(() => {
    if (!enabled || typeof tool.loadDefis !== 'function') return undefined;
    let alive = true;
    tool.loadDefis()
      .then((module) => {
        if (alive && Array.isArray(module.default) && module.default.length > 0) setDefis(module.default);
      })
      .catch(() => {
        // Sans ses défis, l'instrument reste entier.
      });

    return () => {
      alive = false;
    };
  }, [enabled, tool]);

  useEffect(() => {
    if (!defis || !bus) return undefined;
    let timer = null;
    let latest = null;
    let waitingSince = 0;
    const judge = () => {
      timer = null;
      waitingSince = 0;
      const fresh = passedDefis(defis, latest).filter((id) => !earnedRef.current.includes(id));
      if (fresh.length === 0) return;
      const next = [...earnedRef.current, ...fresh];
      earnedRef.current = next;
      writeEarned(tool.id, next);
      setEarned(next);
      setCheer(fresh[0]);
      playMedal(defis.every((defi) => next.includes(defi.id)) ? 'gold' : 'silver', soundRef.current);
    };
    const off = bus.subscribe((data) => {
      latest = data;
      const now = Date.now();
      if (waitingSince === 0) waitingSince = now;
      if (timer !== null) clearTimeout(timer);
      timer = setTimeout(judge, Math.max(0, Math.min(SETTLE_MS, waitingSince + MAX_WAIT_MS - now)));
    });

    return () => {
      off();
      if (timer !== null) clearTimeout(timer);
    };
  }, [defis, bus, tool.id]);

  useEffect(() => {
    if (!cheer) return undefined;
    const timer = setTimeout(() => setCheer(null), CHEER_MS);

    return () => clearTimeout(timer);
  }, [cheer]);

  const toggle = useCallback(() => {
    setOpen((value) => {
      writeStripOpen(!value);

      return !value;
    });
  }, []);

  return defis ? { defis, earned, cheer, open, toggle } : null;
}

/** Un rouage : huit dents autour d'un moyeu. Sa couleur dit s'il est gagné (gameLook.css §6). */
function Gear() {
  return (
    <svg viewBox="-20 -20 40 40" focusable="false" aria-hidden="true">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <rect key={angle} x="-4.2" y="-18.5" width="8.4" height="10" rx="2.2" transform={`rotate(${angle})`} />
      ))}
      <circle r="12.6" />
      <circle className="sa-ml-defi__hub" r="4.6" />
    </svg>
  );
}

/**
 * La touche de la barre : les rouages gagnés sur ceux de l'instrument. Elle
 * plie et déplie la bande — un élève qui veut toute la place la reprend.
 */
export function DefiKey({ game }) {
  const { t } = useTranslation('mathlab');
  const label = t(game.open ? 'defis.hide' : 'defis.show');

  return (
    <button
      type="button"
      className="sa-ml-btn sa-ml-defi-key"
      onClick={game.toggle}
      aria-pressed={game.open}
      aria-label={`${label} — ${t('defis.count', { count: game.earned.length, total: game.defis.length })}`}
      title={label}
      data-ml-defis-toggle
    >
      <Gear />
      <span className="sa-ml-defi-key__count">{game.earned.length}/{game.defis.length}</span>
    </button>
  );
}

/**
 * LA BANDE DES DÉFIS — entre la barre et l'espace de travail, sur le ciel :
 * Zéro dit le défi du moment, les rouages de l'instrument sont à côté. Un
 * rouage se touche : Zéro redit son défi. Un défi gagné, c'est la fête (le
 * rouage tourne, des confettis, la bulle passe au jaune), puis le suivant.
 */
export function DefiStrip({ tool, game }) {
  const { t } = useTranslation('mathlab');
  const { defis, earned, cheer } = game;
  // Le défi que l'élève a choisi de relire ne tient que jusqu'au prochain rouage gagné.
  const [picked, setPicked] = useState(null);
  const pickedId = picked && picked.at === earned.length ? picked.id : null;
  const firstOpen = defis.find((defi) => !earned.includes(defi.id)) ?? null;
  const current = defis.find((defi) => defi.id === pickedId) ?? firstOpen;
  const allDone = firstOpen === null;
  const number = current ? defis.indexOf(current) + 1 : 0;
  const currentDone = current ? earned.includes(current.id) : false;

  return (
    <section
      className={`sa-ml-defi${cheer ? ' sa-ml-defi--cheer' : ''}`}
      aria-label={t('defis.label')}
      data-ml-defis={tool.id}
      data-ml-defi-count={earned.length}
      data-ml-defi-cheer={cheer ?? undefined}
    >
      <ZeroSays className="sa-ml-defi__zero" aria-live="polite" data-ml-defi-current={cheer || !current ? undefined : current.id}>
        {cheer ? (
          <>
            <b className="sa-ml-defi__tag sa-ml-defi__tag--won">{t('defis.won')}</b>
            {t(allDone ? 'defis.wonAll' : 'defis.wonGear')}
          </>
        ) : !current ? (
          t('defis.allDone')
        ) : (
          <>
            <b className={`sa-ml-defi__tag${currentDone ? ' sa-ml-defi__tag--done' : ''}`}>
              {t(currentDone ? 'defis.tagDone' : 'defis.tag', { number })}
            </b>
            {t(`defis.tools.${tool.id}.${current.id}`)}
          </>
        )}
      </ZeroSays>

      <ol className="sa-ml-defi__gears" aria-label={t('defis.count', { count: earned.length, total: defis.length })}>
        {defis.map((defi, index) => {
          const done = earned.includes(defi.id);

          return (
            <li key={defi.id}>
              <button
                type="button"
                className={`sa-ml-defi__gear${done ? ' is-earned' : ''}${cheer === defi.id ? ' is-new' : ''}`}
                onClick={() => setPicked({ id: defi.id, at: earned.length })}
                aria-pressed={!cheer && current?.id === defi.id}
                aria-label={t(done ? 'defis.gearDone' : 'defis.gearOpen', { number: index + 1 })}
                title={t(done ? 'defis.gearDone' : 'defis.gearOpen', { number: index + 1 })}
                data-ml-defi-gear={defi.id}
                data-ml-defi-earned={done ? 'true' : undefined}
              >
                <Gear />
              </button>
            </li>
          );
        })}
      </ol>

      {cheer && (
        <span className="sa-ml-defi__burst" aria-hidden="true">
          {Array.from({ length: 14 }, (_, index) => <i key={index} style={{ '--i': index }} />)}
        </span>
      )}
    </section>
  );
}
