import { useTranslation } from 'react-i18next';
import { Trophy, Users } from 'lucide-react';
import { formatScore } from '../madarModel';
import { Zero } from './Art';
import Panel from './Panel';
import ShipIcon from './ShipIcon';

/**
 * « Classement de la semaine » : les dix premiers de la classe (prénom + initiale, fusée, meilleur score de la
 * semaine), l'élève surligné, sa ligne sous le podium s'il n'y est pas. Un élève sans classe voit une invitation, pas
 * un vide. Dix lignes tiennent dans la colonne sans défiler.
 */
export default function Leaderboard({ competition, classroom, game = 'orbit' }) {
  const { t } = useTranslation('madar');
  const title = (
    <h2 id="madar-board-title" className="mg-h"><Trophy size={18} fill="#ffdf8f" strokeWidth={2.6} aria-hidden="true" /> {t('board.title')}</h2>
  );

  if (!competition) {
    return (
      <Panel aria-labelledby="madar-board-title">
        {title}
        <p className="mt-2 flex items-start gap-2 text-[15px] font-bold leading-snug text-[#4b6976]"><Users size={16} className="mt-0.5 shrink-0" aria-hidden="true" />{t('lobby.independent')}</p>
      </Panel>
    );
  }

  const { top, me, participants } = competition;
  const meInTop = top.some((r) => r.isMe);

  return (
    <Panel aria-labelledby="madar-board-title" data-madar-board>
      <div className="flex items-center justify-between gap-2">
        {title}
        {participants > 0 && <span className="mg-tag">{t('board.participants', { count: participants })}</span>}
      </div>
      {classroom?.name && <p className="mg-sub mt-0.5 truncate">{t('board.subtitle', { name: classroom.name })}</p>}

      {top.length === 0 ? (
        <div className="mt-3 flex items-center gap-2">
          <Zero pose="hello" size={72} />
          <p className="text-[15.5px] font-bold leading-snug">{t('board.empty')}</p>
        </div>
      ) : (
        <ol className="mt-2">
          {top.map((row) => (
            <li key={`${row.rank}-${row.name}`} className={`mg-row ${row.isMe ? 'mg-row--me' : ''}`} data-me={row.isMe || undefined}>
              <span className={`mg-rank ${row.rank <= 3 ? `mg-rank--${row.rank}` : ''}`}>{row.rank}</span>
              <ShipIcon id={row.ship} size={34} />
              <span className="flex min-w-0 flex-1 items-center gap-1.5">
                <bdi className="truncate">{row.name}</bdi>
                {row.isTeacher && <span className="mg-tag mg-tag--plum" data-teacher-row>{t('board.teacher')}</span>}
                {row.isMe && <span className="mg-tag mg-tag--sun">{t('board.me')}</span>}
              </span>
              {game !== 'orbit' && game !== 'odd' && row.wave != null && (
                <span className="mg-tag">
                  {game === 'explorer' ? t('explorer.board.level', { n: row.wave }) : ['sniper', 'mental'].includes(game) ? t('sniper.board.round', { n: row.wave }) : t('defense.board.wave', { n: row.wave })}
                </span>
              )}
              <span className="mg-num text-[15px] font-black">{game === 'odd' ? t('odd.board.distance', { m: formatScore(row.best) }) : formatScore(row.best)}</span>
            </li>
          ))}
        </ol>
      )}

      {!meInTop && (
        <div className="mt-2 flex items-center justify-between border-0 border-t-2 border-solid border-[#b9ccd1] px-1 pt-2 text-[15px] font-bold">
          {me ? (
            <>
              <span className="text-[#4b6976]">{t('board.yourRank')}</span>
              <span className="mg-num font-black">{t('board.rankScore', { rank: me.rank, score: formatScore(me.best) })}</span>
            </>
          ) : (
            <span className="text-[#4b6976]">{t('board.notRanked')}</span>
          )}
        </div>
      )}
    </Panel>
  );
}
