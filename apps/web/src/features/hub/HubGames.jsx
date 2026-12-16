/**
 * « ESPACE JEUX » AS A PLACE (the hub's screen 7; owner, 2026-12-09, the accepted mockup) — the games' room in the
 * colours of the hub: two shelves of games (the maths first, the owner's order since the room exists), the week's
 * ranking of his class, the hangar of his ships. What is COMMON to the games is here, as in the plain room
 * (`pages/student/madar/GamesHub`): lives, the refuelling station, the teacher's word, today's runs. Everything written
 * is the server's (`state`, MADAR_GAME.md): a game closed by the teacher stays, locked; no class, no ranking.
 *
 * The room opens beside the nav bar; « Plein écran » is the student's own click (`full`, `onFull`: GameSpaceFrame).
 */
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Maximize2, Minimize2 } from 'lucide-react';
import { adjustmentKind, closedLabelKey, formatScore, gamesByCategory } from '../madar/madarModel';
import { shipById } from '../madar/engine/ships';
import HubStage, { Art, Scene } from './HubStage';
import { gameArt, heart, shipArt, spaceScene } from './hubArtPages';
import './hubPages.css';

const T = {
  title: 'Espace jeux',
  back: '‹ Je m’entraîne',
  lives: (n, max) => `${n} vie${n > 1 ? 's' : ''} sur ${max}`,
  runs: (n, cap) => `Parties du jour : ${n} sur ${cap}`,
  refuel: 'Station de ravitaillement',
  full: 'Plein écran',
  leaveFull: 'Quitter le plein écran',
  shelf: {
    math: ['Jeux de maths', 'Gratuits et adaptés à toi : les maths sont le jeu lui-même.'],
    fun: ['Jeux d’adresse', 'Une partie coûte une vie. Une vie se gagne en répondant juste.'],
  },
  play: 'Jouer',
  record: (score) => `Record : ${score}`,
  wave: (n) => `Vague ${n}`,
  stars: (n, max) => `${n} étoile${n > 1 ? 's' : ''} sur ${max}`,
  level: (n) => `Palier ${n} sur 50`,
  board: 'Classement de la semaine',
  boardLine: (name) => `${name}. Il repart de zéro chaque lundi.`,
  boardEmpty: 'Personne n’a encore joué cette semaine. La première place est à prendre.',
  noBoard: 'Le classement de la semaine se joue dans une classe : il apparaît ici quand ton professeur l’ouvre.',
  me: 'c’est toi',
  teacher: 'professeur',
  players: (n) => `${n} joueur${n > 1 ? 's' : ''} cette semaine.`,
  wait: 'Les jeux arrivent…',
  dismiss: 'D’accord',
};
const SHELF_TOP = [76, 368];
const CARD_TOP = [116, 408];

/** What a game's card says of the student's own best, from the server's state. */
function statOf(id, state) {
  if (id === 'orbit') return T.record(formatScore(state.best ?? 0));
  if (id === 'defense') return T.wave(state.defense?.bestWave ?? 0);
  if (id === 'explorer') return T.stars(state.explorer?.totalStars ?? 0, state.explorer?.maxStars ?? 36);
  // « Les rails de Zéro » : la plus longue course, en mètres (MADAR_GAME.md §16ter)
  if (id === 'odd') return T.record(`${formatScore(state.odd?.best ?? 0)}\u00a0m`);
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
  const scene = useMemo(() => spaceScene(), []);
  const groups = gamesByCategory(state?.games);
  const shelves = [
    { id: 'math', games: groups.math },
    { id: 'fun', games: groups.fun },
  ].filter((shelf) => shelf.games.length > 0);
  const closed = state ? !state.available : false;
  const board = state?.competition ?? null;
  const className = state?.scope?.classroom?.name ?? null;

  return (
    <HubStage screen="jeux" data-games-hub>
      <Scene html={scene} />
      <div className="hb-hud">
        <Link className="hb-btn" to={backTo} data-hub-back>
          {T.back}
        </Link>
        <h1 className="hb-toon">{T.title}</h1>
        <span className="hb-sp" />
        {state && (
          <>
            <span className="hb-chip" data-hub-lives>
              <Art html={heart()} style={{ display: 'contents' }} />
              {T.lives(state.hearts, state.maxHearts)}
            </span>
            <span className="hb-chip">{T.runs(state.runsToday, state.dailyRunCap)}</span>
            {state.hearts < state.maxHearts && state.available && (
              <button type="button" className="hb-btn hb-y" onClick={onRefuel} data-hub-refuel>
                {T.refuel}
              </button>
            )}
          </>
        )}
        {onFull && (
          <button type="button" className="hb-btn hb-ico" onClick={onFull} aria-pressed={full} aria-label={full ? T.leaveFull : T.full} title={full ? T.leaveFull : T.full} data-game-full-toggle>
            {full ? <Minimize2 size={22} aria-hidden="true" /> : <Maximize2 size={22} aria-hidden="true" />}
          </button>
        )}
      </div>

      {!state && (
        <p className="hb-card hb-pop" style={{ left: 40, top: 116, width: 560 }} role={error ? 'alert' : 'status'}>
          {error ?? T.wait}
        </p>
      )}

      {shelves.slice(0, 2).map((shelf, row) => (
        <div key={shelf.id} data-games-category={shelf.id}>
          <span className="hb-shelf" style={{ left: 40, top: SHELF_TOP[row] }}>
            <b>{T.shelf[shelf.id][0]}</b>
            {T.shelf[shelf.id][1]}
          </span>
          {shelf.games.slice(0, 3).map((game, k) => {
            const open = !closed && game.enabled !== false;
            const body = (
              <>
                <svg viewBox="0 0 276 106" preserveAspectRatio="xMidYMid slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: gameArt(game.id) }} />
                <span className="hb-gb">
                  <b>{t(`games.${game.id}.name`)}</b>
                  <span className="hb-t">{open ? t(`games.${game.id}.skill`) : t(closedLabelKey(game.closedBy))}</span>
                  <span className="hb-row">
                    <span className={`hb-tg ${shelf.id === 'math' ? 'hb-g' : 'hb-s'}`}>{statOf(game.id, state)}</span>
                    {open && (
                      <span className="hb-go">
                        {T.play}
                        {!game.free && <Art html={heart()} style={{ display: 'contents' }} />}
                      </span>
                    )}
                  </span>
                </span>
              </>
            );
            const props = {
              className: `hb-gcard hb-pop${open ? '' : ' hb-shut'}`,
              style: { left: 40 + k * 292, top: CARD_TOP[row], '--d': 150 + (row * 3 + k) * 80 },
              'data-hub-game': game.id,
            };
            // Un jeu de l'accès complet reste une porte : sa page explique comment l'ouvrir (FeatureGate).
            return open || (!closed && game.closedBy === 'premium') ? (
              <Link key={game.id} to={gameTo(game.id)} {...props} data-closed-by={open ? undefined : game.closedBy}>
                {body}
              </Link>
            ) : (
              <div key={game.id} {...props} data-closed-by={game.closedBy ?? 'all'}>
                {body}
              </div>
            );
          })}
        </div>
      ))}

      {state && (
        <div className="hb-card hb-board hb-pop" style={{ left: 924, top: 76, width: 402, height: 296, '--d': 300 }} data-hub-board>
          <h3>{T.board}</h3>
          {board ? (
            <>
              <p className="hb-mut" style={{ fontSize: 15 }}>
                {T.boardLine(className ?? '')}
              </p>
              {board.top.length > 0 ? (
                <ul>
                  {board.top.slice(0, 5).map((row) => (
                    <li key={`${row.rank}-${row.name}`} className={row.isMe ? 'hb-me' : ''}>
                      <i>{row.rank}</i>
                      {row.name}
                      {row.isMe ? `, ${T.me}` : row.isTeacher ? `, ${T.teacher}` : ''}
                      <span>{formatScore(row.best)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p style={{ marginTop: 14 }}>{T.boardEmpty}</p>
              )}
              {board.participants > 0 && (
                <p className="hb-mut" style={{ fontSize: 14.5, marginTop: 8 }}>
                  {T.players(board.participants)}
                </p>
              )}
            </>
          ) : (
            <p style={{ marginTop: 10 }}>{T.noBoard}</p>
          )}
        </div>
      )}

      {state?.ships?.length > 0 && (
        <div className="hb-card hb-pop" style={{ left: 924, top: 390, width: 402, height: 314, '--d': 420 }} data-hub-hangar>
          <h3>{t('ships.title')}</h3>
          <p className="hb-mut" style={{ fontSize: 15 }}>
            {t('ships.subtitle')}.
          </p>
          <div className="hb-ships">
            {state.ships.slice(0, 6).map((ship) => {
              const mine = ship.id === state.ship;
              return (
                <button
                  key={ship.id}
                  type="button"
                  className={mine ? 'hb-sel' : ship.unlocked ? '' : 'hb-lock'}
                  disabled={!ship.unlocked || mine || shipBusy}
                  aria-pressed={mine}
                  onClick={() => onShip(ship.id)}
                  data-ship={ship.id}
                >
                  <Art html={shipArt(shipById(ship.id).colors.accent)} style={{ display: 'contents' }} />
                  {t(`ships.names.${ship.id}`)}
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
        </div>
      )}

      {(closed || notices.length > 0) && (
        <div className="hb-card hb-word hb-pop" style={{ left: 330, top: 250, width: 520, '--d': 500 }} role="status" data-madar-adjustments>
          {closed && <p>{t(`reasons.${state.reason}`, { defaultValue: t('reasons.disabled') })}</p>}
          {notices.map((notice, k) => {
            const kind = adjustmentKind(notice.applied);
            return (
              <p key={`${notice.at}-${k}`}>
                <b>{kind === 'warned' ? t('adjust.warned') : t(`adjust.${kind}`, { count: Math.abs(notice.applied) })}</b>{' '}
                <span className="hb-mut">{t(`adjust.reasons.${notice.reason}`)}</span>
                {notice.note && <span> « {notice.note} »</span>}
              </p>
            );
          })}
          {notices.length > 0 && (
            <button type="button" className="hb-sb" style={{ marginTop: 10 }} onClick={onDismiss}>
              {T.dismiss}
            </button>
          )}
        </div>
      )}
    </HubStage>
  );
}
