import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Fuel, Rocket, Volume2, VolumeX } from 'lucide-react';
import { ArrowBack } from '../../../components/common/DirectionalIcons';
import { MATH_GAMES, formatScore, isFreeGame, nextShipGoal, playBlocker } from '../madarModel';
import MathLevelMap from './MathLevelMap';
import RunnerRecords from './RunnerRecords';
import CostBadge from './CostBadge';
import AdjustmentNotice from './AdjustmentNotice';
import { Zero } from './Art';
import FullKey from './FullKey';
import HeartsRow from './HeartsRow';
import Leaderboard from './Leaderboard';
import LevelMap from './LevelMap';
import ShipBay from './ShipBay';
import ShipIcon from './ShipIcon';
import Stage from './Stage';
import TurretBay from './TurretBay';
import TurretIcon from './TurretIcon';

/**
 * La piste de départ d'UN jeu (le choix du jeu se fait dans la salle, /espace/jeux). Derrière elle, le vrai jeu tourne
 * tout seul (pilote automatique) : on voit ce qu'on va faire avant de lire quoi que ce soit.
 *
 * UN écran, rien ne défile (1366 × 768, à côté de la barre) :
 *   à gauche   le titre, ZÉRO qui raconte la mission (l'histoire du jeu : ce qu'on attrape, ce qu'on évite, pourquoi),
 *              puis la carte de départ — records, bouton de départ (−1 vie, ou « gratuit » pour un jeu de maths),
 *              station de ravitaillement, touches ;
 *   au centre  le jeu qui tourne (ou la carte des 50 paliers d'un jeu de maths ; pour « Les rails de Zéro », ses records) ;
 *   à droite   le classement de la semaine, puis la collection (fusées, machines).
 * Les vies et la station de ravitaillement sont communes aux jeux.
 */
export default function Lobby({ state, game = 'orbit', busy, error, muted, onToggleMute, onPlay, onRefuel, onSelectShip, onDismissNotices, hubPath = '/espace/jeux' }) {
  const { t } = useTranslation('madar');
  const isDefense = game === 'defense';
  const isExplorer = game === 'explorer';
  // Un jeu de mathématiques : sa position dans les 50 paliers.
  const isMath = MATH_GAMES.includes(game);
  const math = isMath ? state[game] : null;
  const free = isFreeGame(state, game);
  const blocker = playBlocker(state, game);
  const goal = isDefense ? nextShipGoal(state.defense?.turrets) : nextShipGoal(state.ships);
  const needsFuel = blocker === 'no_hearts';
  const canRefuel = state.available && state.hearts < state.maxHearts;
  const nextLevel = isExplorer ? state.explorer?.levels?.find((l) => l.unlocked && !l.completed)?.n ?? null : null;

  const stats = game === 'odd' ? [
    ['odd.lobby.best', `${formatScore(math?.best)}\u00a0m`],
    ['sniper.lobby.bestLevel', math?.bestLevel ?? 1],
    ['lobby.weekBest', `${formatScore(math?.weekBest)}\u00a0m`],
  ] : isMath ? [
    ['lobby.best', formatScore(math?.best)],
    ['sniper.lobby.bestLevel', math?.bestLevel ?? 1],
    ['lobby.weekBest', formatScore(math?.weekBest)],
  ] : isExplorer ? [
    ['explorer.stars', `${state.explorer?.totalStars ?? 0}/${state.explorer?.maxStars ?? 36}`],
    ['lobby.best', formatScore(state.explorer?.best)],
    ['lobby.weekBest', formatScore(state.explorer?.weekBest)],
  ] : isDefense ? [
    ['lobby.best', formatScore(state.defense?.best)],
    ['defense.lobby.bestWave', state.defense?.bestWave ?? 0],
    ['lobby.weekBest', formatScore(state.defense?.weekBest)],
  ] : [
    ['lobby.best', formatScore(state.best)],
    ['lobby.weekBest', formatScore(state.weekBest)],
    ['lobby.runsToday', t('lobby.runsTodayValue', { n: state.runsToday, cap: state.dailyRunCap })],
  ];

  const refuelButton = (big) => (
    <button type="button" onClick={onRefuel} disabled={busy} className={`mg-btn mg-btn--wide ${big ? 'mg-btn--go mg-btn--big mg-pulse' : ''}`} data-action="refuel">
      <Fuel size={big ? 24 : 20} strokeWidth={2.6} aria-hidden="true" />
      <span className="flex flex-col items-start leading-tight">
        <span>{t('lobby.refuel')}</span>
        {!big && <span className="text-[12px] font-bold text-[#5c6689]">{t('lobby.refuelHint')}</span>}
      </span>
    </button>
  );

  return (
    <Stage className="mg z-10" data-madar-lobby>
      <div className="mg-lobby">
        <header className="mg-lobby__top">
          <Link to={hubPath} className="mg-chip" data-action="hub">
            <ArrowBack size={17} aria-hidden="true" /> <span>{t('hub.back')}</span>
          </Link>
          <span className="flex-1" />
          <span className="mg-chip" title={t('hearts.daily', { n: state.dailyFreeHearts })}><HeartsRow hearts={state.hearts} max={state.maxHearts} size={21} /></span>
          <button type="button" onClick={onToggleMute} aria-pressed={muted} aria-label={muted ? t('sound.unmute') : t('sound.mute')} title={muted ? t('sound.unmute') : t('sound.mute')} className="mg-chip mg-chip--round">
            {muted ? <VolumeX size={20} strokeWidth={2.6} aria-hidden="true" /> : <Volume2 size={20} strokeWidth={2.6} aria-hidden="true" />}
          </button>
          <FullKey label />
        </header>

        {/* ── À gauche : le titre, la mission, le départ ── */}
        <div className="mg-lobby__left">
          <div className="mg-rise">
            <h1 className="mg-toon text-[44px]">{t(`games.${game}.name`)}</h1>
            <p className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="mg-tag mg-tag--sun">{t(`games.${game}.skill`)}</span>
              {free && <span className="mg-tag mg-tag--leaf">{t('sniper.free')}</span>}
            </p>
          </div>

          <AdjustmentNotice adjustments={state.adjustments} onDismiss={onDismissNotices} />

          <div className="flex items-start gap-3">
            {game === 'orbit' ? <ShipIcon id={state.ship} size={128} pilot className="mg-float -mt-1" /> : <Zero pose="hello" size={104} className="mg-bob" />}
            <p className="mg-bubble min-w-0 flex-1" data-madar-story>{t(`games.${game}.story`)}</p>
          </div>

          <section className="mg-card flex flex-col gap-2.5 p-3.5" data-madar-launch>
            <dl className="grid grid-cols-3 gap-2">
              {stats.map(([key, value]) => (
                <div key={key} className="mg-tile mg-stat">
                  <dd className="order-1 m-0"><b>{value}</b></dd>
                  <dt className="order-2"><span>{t(key)}</span></dt>
                </div>
              ))}
            </dl>

            {blocker && blocker !== 'no_hearts' && (
              <p className="mg-note text-center" role="status">{t(`reasons.${blocker}`, { defaultValue: t('reasons.disabled') })}</p>
            )}

            {needsFuel ? (
              <>
                <div className="mg-alert !text-left">
                  <p className="text-[15px] font-black">{t('lobby.noHeartsTitle')}</p>
                  <p className="font-bold">{t('lobby.noHeartsBody')}</p>
                </div>
                {refuelButton(true)}
              </>
            ) : (
              <>
                {(!isExplorer || nextLevel) && (
                  <button type="button" onClick={() => (isExplorer ? onPlay(nextLevel) : onPlay())} disabled={Boolean(blocker) || busy} className="mg-btn mg-btn--go mg-btn--big mg-btn--wide" data-action="play">
                    <Rocket size={24} strokeWidth={2.6} aria-hidden="true" />
                    {isExplorer ? t('explorer.map.go', { n: nextLevel }) : t(`games.${game}.play`)}
                    {free ? <span className="mg-tag mg-tag--leaf !text-[12px]" data-free>{t('sniper.free')}</span> : <CostBadge />}
                  </button>
                )}
                {canRefuel && refuelButton(false)}
              </>
            )}

            {isExplorer && <LevelMap explorer={state.explorer} disabled={Boolean(blocker) || busy} onPlay={onPlay} />}

            {error && <p role="alert" className="mg-alert">{error}</p>}

            <p className="text-center text-[12.5px] font-bold leading-snug text-[#5c6689]">⌨ {t(`games.${game}.keys`)}</p>

            {goal && !isExplorer && !isMath && (
              <div className="mg-tile flex items-center gap-2.5 px-2.5 py-1.5">
                {isDefense ? <TurretIcon type={goal.id} size={34} locked /> : <ShipIcon id={goal.id} size={46} locked />}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-black">
                    {isDefense ? t(`defense.turrets.${goal.id}.name`) : t(`ships.names.${goal.id}`)} · {
                      goal.rule.kind === 'best' ? t('ships.ruleBest', { n: formatScore(goal.rule.threshold) })
                        : goal.rule.kind === 'wave' ? t('defense.turrets.ruleWave', { n: goal.rule.threshold })
                          : t('ships.ruleRefuel', { n: goal.rule.threshold })}
                  </p>
                  <span className="mg-bar mt-1" aria-hidden="true"><i style={{ width: `${goal.ratio * 100}%` }} /></span>
                </div>
                <span className="mg-num text-[12px] font-black text-[#5c6689]">{formatScore(goal.rule.progress)}{' / '}{formatScore(goal.rule.threshold)}</span>
              </div>
            )}
          </section>
        </div>

        {/* ── Au centre : le jeu qui tourne, ou la carte des paliers ── */}
        <div className="mg-lobby__mid">
          {game === 'odd' && <RunnerRecords progress={math} />}
          {isMath && game !== 'odd' && <MathLevelMap progress={math} catalog={game} disabled={Boolean(blocker) || busy} onPlay={onPlay} />}
        </div>

        {/* ── À droite : le classement, la collection ── */}
        <div className="mg-lobby__right">
          <Leaderboard competition={isMath ? math?.competition : isExplorer ? state.explorer?.competition : isDefense ? state.defense?.competition : state.competition} classroom={state.scope?.classroom} game={game} />
          {isDefense && <TurretBay turrets={state.defense?.turrets ?? []} />}
          {game === 'orbit' && <ShipBay ships={state.ships} selected={state.ship} onSelect={onSelectShip} busy={busy} />}
        </div>
      </div>
    </Stage>
  );
}
