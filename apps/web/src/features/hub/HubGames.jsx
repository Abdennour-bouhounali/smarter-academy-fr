/**
 * « ESPACE JEUX »: THE ARCADE (founder, 2026-12-17: « redesign all the remaining pages ») — a machine per game, the maths
 * first (the owner's order since the room exists), his lives as hearts, and two things on the floor: the cup opens the
 * week's ranking of his class, the rocket opens the hangar of his ships. Everything written is the server's (`state`,
 * MADAR_GAME.md): a game closed by the teacher keeps its machine, switched off; no class, no ranking.
 *
 * The room opens beside the nav bar; « Plein écran » is the student's own click (`full`, `onFull`: GameSpaceFrame).
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Maximize2, Minimize2 } from 'lucide-react';
import { fx } from '../../sound/service';
import { adjustmentKind, closedLabelKey, formatScore, gamesByCategory } from '../madar/madarModel';
import { shipById } from '../madar/engine/ships';
import PortStage, { Draw, Scene } from './PortStage';
import { PortHead, Sheet } from './PortKit';
import { arcadeFloor, floorThing, heart, machine, machineLayout, shipArt } from './arcadeArt';
import './portGames.css';

const T = {
  title: 'Espace jeux',
  back: 'Je m’entraîne',
  lives: (n, max) => `${n} vie${n > 1 ? 's' : ''} sur ${max}`,
  runs: (n, cap) => `Parties du jour : ${n} sur ${cap}`,
  refuel: 'Gagner une vie',
  full: 'Plein écran',
  leaveFull: 'Quitter le plein écran',
  group: { math: ['Jeux de maths', 'gratuits'], fun: ['Jeux d’adresse', 'une vie par partie'] },
  play: 'Jouer',
  record: (score) => `Record : ${score}`,
  wave: (n) => `Vague ${n}`,
  stars: (n, max) => `${n} étoile${n > 1 ? 's' : ''} sur ${max}`,
  level: (n) => `Palier ${n} sur 50`,
  board: 'Classement de la semaine',
  boardName: 'Le classement',
  boardRank: (n) => `Tu es ${n === 1 ? '1er' : `${n}e`} cette semaine`,
  boardOpen: 'La première place est à prendre',
  boardNone: 'Il s’ouvre dans une classe',
  boardLine: (name) => `${name}. Il repart de zéro chaque lundi.`,
  boardEmpty: 'Personne n’a encore joué cette semaine. La première place est à prendre.',
  noBoard: 'Le classement de la semaine se joue dans une classe : il apparaît ici quand ton professeur l’ouvre.',
  hangar: (n, of) => `${n} fusée${n > 1 ? 's' : ''} sur ${of}`,
  me: 'c’est toi',
  teacher: 'professeur',
  players: (n) => `${n} joueur${n > 1 ? 's' : ''} cette semaine.`,
  wait: 'Les jeux arrivent…',
  dismiss: 'D’accord',
};

/** What a machine says of the student's own best, from the server's state. */
function statOf(id, state) {
  if (id === 'orbit') return T.record(formatScore(state.best ?? 0));
  if (id === 'defense') return T.wave(state.defense?.bestWave ?? 0);
  if (id === 'explorer') return T.stars(state.explorer?.totalStars ?? 0, state.explorer?.maxStars ?? 36);
  // « Les rails de Zéro » : la plus longue course, en mètres (MADAR_GAME.md §16ter)
  if (id === 'odd') return T.record(`${formatScore(state.odd?.best ?? 0)} m`);
  return T.level(state[id]?.level ?? 1);
}

/**
 * @param {object|null} state  the server's games state (`useGamesState`), `null` while it has not arrived
 * @param {string|null} error  why it did not arrive
 * @param {(id: string) => string} gameTo  a game's address
 * @param {() => void} onRefuel  open the refuelling station
 * @param {(shipId: string) => void} onShip  choose a ship
 * @param {object[]} notices  what the teacher did of his lives since his last visit
 */
export default function HubGames({ state, error = null, backTo, gameTo, onRefuel, onShip, shipBusy = false, notices = [], onDismiss, full = false, onFull }) {
  const { t } = useTranslation('madar');
  const [sheet, setSheet] = useState(null);
  const groups = gamesByCategory(state?.games);
  const shelves = ['math', 'fun'].map((id) => ({ id, games: groups[id].slice(0, 3) })).filter((shelf) => shelf.games.length > 0);
  const spots = machineLayout(shelves.map((shelf) => shelf.games.length));
  const closed = state ? !state.available : false;
  const board = state?.competition ?? null;
  const ships = state?.ships ?? [];
  const openSheet = (id) => {
    fx('open');
    setSheet(id);
  };
  const closeSheet = () => {
    fx('close');
    setSheet(null);
  };
  const thing = (id, name, line) => ({
    role: 'button',
    tabIndex: 0,
    className: 'pt-hot',
    'aria-label': `${name}. ${line}`,
    onClick: () => openSheet(id),
    onKeyDown: (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      openSheet(id);
    },
  });
  const boardLine = !board ? T.boardNone : board.me?.rank ? T.boardRank(board.me.rank) : T.boardOpen;
  const hangarLine = T.hangar(ships.filter((ship) => ship.unlocked).length, ships.length);

  return (
    <PortStage screen="jeux" data-games-hub>
      <Scene>
        <Draw html={arcadeFloor()} aria-hidden="true" />
        {shelves.map((shelf, row) => (
          <g key={shelf.id} data-games-category={shelf.id}>
            {shelf.games.map((game, k) => {
              const open = !closed && game.enabled !== false;
              const name = t(`games.${game.id}.name`);
              const skill = open ? t(`games.${game.id}.skill`) : t(closedLabelKey(game.closedBy));
              const art = (
                <Draw
                  html={machine({ ...spots[row][k], id: game.id, name, skill, stat: statOf(game.id, state), open, play: T.play, hue: row * 3 + k, life: !game.free })}
                  aria-hidden="true"
                />
              );
              const said = `${name}. ${skill}. ${statOf(game.id, state)}`;
              // Un jeu de l'accès complet reste une porte : sa page explique comment l'ouvrir (FeatureGate).
              return open || (!closed && game.closedBy === 'premium') ? (
                <Link key={game.id} to={gameTo(game.id)} className="pt-hot pt-machine" aria-label={said} onClick={() => fx('open')} data-hub-game={game.id} data-closed-by={open ? undefined : game.closedBy}>
                  {art}
                </Link>
              ) : (
                <g key={game.id} role="img" aria-label={said} data-hub-game={game.id} data-closed-by={game.closedBy ?? 'all'}>
                  {art}
                </g>
              );
            })}
          </g>
        ))}
        {state && (
          <>
            <g {...thing('board', T.boardName, boardLine)} data-hub-open="board">
              <Draw html={floorThing('cup', 70, T.boardName, boardLine)} aria-hidden="true" />
            </g>
            {ships.length > 0 && (
              <g {...thing('hangar', t('ships.title'), hangarLine)} data-hub-open="hangar">
                <Draw html={floorThing('rocket', 690, t('ships.title'), hangarLine, shipById(state.ship)?.colors.accent)} aria-hidden="true" />
              </g>
            )}
          </>
        )}
      </Scene>

      <PortHead back={{ to: backTo, label: T.back }} title={T.title}>
        {state && (
          <>
            <span className="pt-lives" role="img" aria-label={T.lives(state.hearts, state.maxHearts)} title={T.lives(state.hearts, state.maxHearts)} data-hub-lives>
              {Array.from({ length: state.maxHearts }, (_, k) => (
                <svg key={k} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: heart(k < state.hearts) }} />
              ))}
            </span>
            {state.hearts < state.maxHearts && state.available && (
              <button type="button" className="pt-knob" onClick={onRefuel} data-hub-refuel>
                {T.refuel}
              </button>
            )}
          </>
        )}
        {onFull && (
          <button type="button" className="pt-round pt-fullkey" onClick={onFull} aria-pressed={full} aria-label={full ? T.leaveFull : T.full} title={full ? T.leaveFull : T.full} data-game-full-toggle>
            {full ? <Minimize2 size={22} aria-hidden="true" /> : <Maximize2 size={22} aria-hidden="true" />}
          </button>
        )}
      </PortHead>

      {shelves.map((shelf, row) => {
        const last = spots[row][shelf.games.length - 1];
        return (
          <p key={shelf.id} className="pt-awning" style={{ left: spots[row][0].x, width: last.x + last.w - spots[row][0].x }}>
            <b>{T.group[shelf.id][0]}</b> {T.group[shelf.id][1]}
          </p>
        );
      })}
      {state && <p className="pt-runs">{T.runs(state.runsToday, state.dailyRunCap)}</p>}
      {!state && (
        <p className="pt-card pt-say" role={error ? 'alert' : 'status'}>
          {error ?? T.wait}
        </p>
      )}

      {state && (
        <Sheet open={sheet === 'board'} onClose={closeSheet} title={T.board} data-hub-board>
          {board ? (
            <>
              <p className="pt-mut">{T.boardLine(state.scope?.classroom?.name ?? '')}</p>
              {board.top.length > 0 ? (
                <ol className="pt-ranks">
                  {board.top.slice(0, 6).map((row) => (
                    <li key={`${row.rank}-${row.name}`} className={row.isMe ? 'pt-me' : undefined}>
                      <i>{row.rank}</i>
                      {row.name}
                      {row.isMe ? `, ${T.me}` : row.isTeacher ? `, ${T.teacher}` : ''}
                      <span>{formatScore(row.best)}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p>{T.boardEmpty}</p>
              )}
              {board.participants > 0 && <p className="pt-mut">{T.players(board.participants)}</p>}
            </>
          ) : (
            <p>{T.noBoard}</p>
          )}
        </Sheet>
      )}
      {ships.length > 0 && (
        <Sheet open={sheet === 'hangar'} onClose={closeSheet} title={t('ships.title')} data-hub-hangar>
          <p className="pt-mut">{t('ships.subtitle')}.</p>
          <div className="pt-ships">
            {ships.slice(0, 6).map((ship) => {
              const mine = ship.id === state.ship;
              return (
                <button
                  key={ship.id}
                  type="button"
                  className={ship.unlocked ? undefined : 'pt-locked'}
                  disabled={!ship.unlocked || mine || shipBusy}
                  aria-pressed={mine}
                  onClick={() => onShip(ship.id)}
                  data-ship={ship.id}
                >
                  <svg viewBox="-90 -40 160 80" aria-hidden="true" dangerouslySetInnerHTML={{ __html: shipArt(shipById(ship.id).colors.accent) }} />
                  <b>{t(`ships.names.${ship.id}`)}</b>
                  <small>
                    {mine
                      ? t('ships.selected')
                      : ship.unlocked
                        ? t('ships.choose')
                        : ship.rule?.kind === 'best'
                          ? t('ships.ruleBest', { n: formatScore(ship.rule.threshold) })
                          : t('ships.ruleRefuel', { n: ship.rule?.threshold })}
                  </small>
                </button>
              );
            })}
          </div>
        </Sheet>
      )}

      {(closed || notices.length > 0) && (
        <div className="pt-card pt-say" role="status" data-madar-adjustments>
          {closed && <p>{t(`reasons.${state.reason}`, { defaultValue: t('reasons.disabled') })}</p>}
          {notices.map((notice, k) => {
            const kind = adjustmentKind(notice.applied);
            return (
              <p key={`${notice.at}-${k}`}>
                <b>{kind === 'warned' ? t('adjust.warned') : t(`adjust.${kind}`, { count: Math.abs(notice.applied) })}</b>{' '}
                <span className="pt-mut">{t(`adjust.reasons.${notice.reason}`)}</span>
                {notice.note && <span> « {notice.note} »</span>}
              </p>
            );
          })}
          {notices.length > 0 && (
            <button type="button" className="pt-key pt-main" onClick={onDismiss}>
              {T.dismiss}
            </button>
          )}
        </div>
      )}
    </PortStage>
  );
}
