/**
 * « MOI » AS A PLACE (the hub's screen 9; owner, 2026-12-09, the accepted mockup) — the player's room: his card on the
 * left (level, experience points, what he finished and masters, a medal per lesson, his week), and a DOOR per page
 * behind « Moi » on the right. Everything written is read by the page (`pages/student/MeHome`): what the app does not
 * hold — stars — is not drawn, and a number that has not arrived is left out.
 */
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import HubStage, { Art, Scene, Zero } from './HubStage';
import { ico } from './hubArt';
import { pageSign, roomScene } from './hubArtPages';
import { levelOf } from './hubData';
import './hubPages.css';

const s = (n) => (n > 1 ? 's' : '');
const T = {
  title: 'Moi',
  points: (n) => `${n} point${s(n)} d’expérience`,
  level: (n) => `Niveau ${n}`,
  toNext: (xp, next, level) => [`${xp} point${s(xp)} sur ${next}`, `pour le niveau ${level}`],
  pointsNote: 'Les points mesurent ton activité, pas ta maîtrise.',
  done: (n) => `leçon${s(n)} finie${s(n)}`,
  doing: (n) => `leçon${s(n)} en cours`,
  mastered: (n) => `savoir-faire maîtrisé${s(n)}`,
  toWork: 'à travailler',
  medals: 'Mes médailles',
  medalsNote: 'Une médaille par leçon finie.',
  noMedal: 'Ta première médaille t’attend au bout d’une leçon.',
  week: 'Ma semaine',
  weekLine: (days, time) => `${days} jour${s(days)} travaillé${s(days)}${time ? `, ${time}` : ''}`,
  zero: 'Tout ce que tu as gagné est rangé ici.',
  // « Le labo des énigmes » (only while the lab is on): the cards of the mathematician he won there
  cards: 'Mes cartes du mathématicien',
  cardCount: (n) => `${n} carte${s(n)}`,
  lastCards: 'Dernières :',
  noCard: 'Finis une leçon de méthode ou un défi : tu gagnes une carte.',
  toLab: 'Voir le labo des énigmes ›',
  doors: {
    progression: { name: 'Ma progression', line: 'Ce que tu maîtrises, ce qu’il reste à travailler.' },
    cahier: { name: 'Mon cahier', line: 'Tes notes, tes erreurs, tes questions.' },
    classe: { name: 'Ma classe', line: 'Ta classe, ton professeur et ses conseils.' },
    compte: { name: 'Mon compte', line: 'Ton niveau, ton lien parent, tes réglages.' },
  },
};
const DOOR_LOOK = {
  progression: { sign: 'chart', c1: '#f2b84b', c2: '#fff3c4' },
  cahier: { sign: 'book', c1: '#e86fa3', c2: '#fde4ee' },
  classe: { sign: 'school', c1: '#19a3a8', c2: '#cdeeee' },
  compte: { sign: 'idc', c1: '#7a6ff0', c2: '#e6e3fd' },
};
const DOOR_AT = [
  [486, 84],
  [912, 84],
  [486, 272],
  [912, 272],
];

/**
 * @param {string} name  his whole name
 * @param {string|null} classLine  « 3e A, avec M. Moreau », or his class's name
 * @param {number} xp    his experience points
 * @param {{ done: number, doing: number, mastered: number, toWork: number }} counts
 * @param {{ icon: string, title: string, done: boolean }[]} medals  a picture per lesson finished, then in progress
 * @param {{ days: { label: string, worked: boolean, ahead: boolean }[], activeDays: number, time: string }|null} week
 * @param {{ id: 'progression'|'cahier'|'classe'|'compte', to: string, tag?: string }[]} doors
 * @param {{ from: string, title: string }[]|null} cards  the lab's « cartes du mathématicien » he won, in the order the
 *   lab lists them; null — the lab is off, or its answer has not come (or failed): no block at all
 */
export default function HubMe({ name, classLine, xp, counts, medals = [], week = null, doors = [], cards = null }) {
  const scene = useMemo(() => roomScene(0), []);
  const lvl = levelOf(xp);
  const [toNext, forLevel] = T.toNext(xp, lvl.next, lvl.level + 1);

  return (
    <HubStage screen="moi">
      <Scene html={scene} />
      <div className="hb-hud">
        <h1 className="hb-toon">{T.title}</h1>
        <span className="hb-sp" />
        <span className="hb-chip" data-hub-xp>
          {T.points(xp)}
        </span>
      </div>
      <div className="hb-card hb-pcard hb-pop" style={{ left: 40, top: 84, width: 420, height: 620, '--d': 140 }} data-hub-player>
        <div className="hb-top">
          <span className="hb-av" aria-hidden="true">
            {(name || '?').trim().charAt(0).toUpperCase()}
          </span>
          <div>
            <h2>{name}</h2>
            {classLine && (
              <p className="hb-mut" style={{ fontSize: 18 }}>
                {classLine}
              </p>
            )}
            <span className="hb-tg hb-s" style={{ marginTop: 8 }} data-hub-level>
              {T.level(lvl.level)}
            </span>
          </div>
        </div>
        <p style={{ marginTop: 14, fontWeight: 700 }}>
          {toNext} <span className="hb-mut">{forLevel}</span>
        </p>
        <div className="hb-xp" role="img" aria-label={`${toNext} ${forLevel}`}>
          <i style={{ width: `${Math.round(lvl.frac * 100)}%` }} />
        </div>
        <p className="hb-mut" style={{ fontSize: 14.5, marginTop: 5 }}>
          {T.pointsNote}
        </p>
        <div className="hb-stats">
          <div>
            <b>{counts.done}</b>
            {T.done(counts.done)}
          </div>
          <div>
            <b>{counts.doing}</b>
            {T.doing(counts.doing)}
          </div>
          <div>
            <b>{counts.mastered}</b>
            {T.mastered(counts.mastered)}
          </div>
          <div>
            <b>{counts.toWork}</b>
            {T.toWork}
          </div>
        </div>
        <h3 style={{ marginTop: 10, fontSize: 19 }}>{T.medals}</h3>
        {medals.length > 0 ? (
          <div className="hb-medals" data-hub-medals>
            {medals.slice(0, 5).map((medal) => (
              <span key={medal.title} className={medal.done ? '' : 'hb-off'} title={medal.title}>
                <Art html={ico(medal.icon).replace('<svg', '<svg class="hb-m"')} style={{ display: 'contents' }} />
              </span>
            ))}
          </div>
        ) : null}
        <p className="hb-mut" style={{ fontSize: 14.5, marginTop: 6 }}>
          {medals.some((medal) => medal.done) ? T.medalsNote : T.noMedal}
        </p>
        {week && (
          <>
            <h3 style={{ marginTop: 10, fontSize: 19 }}>
              {T.week}{' '}
              <span className="hb-mut" style={{ fontSize: 15 }}>
                {T.weekLine(week.activeDays, week.time)}
              </span>
            </h3>
            <div className="hb-week" data-hub-week>
              {week.days.map((day) => (
                <span key={day.label} className={day.worked ? 'hb-ok' : day.ahead ? 'hb-now' : ''}>
                  <i />
                  {day.label}
                </span>
              ))}
            </div>
          </>
        )}
      </div>
      {doors.slice(0, 4).map((door, k) => {
        const look = DOOR_LOOK[door.id];
        return (
          <Link
            key={door.id}
            to={door.to}
            className="hb-door hb-q hb-pop"
            style={{ left: DOOR_AT[k][0], top: DOOR_AT[k][1], '--d': 260 + k * 80, '--c1': look.c1, '--c2': look.c2 }}
            data-hub-door={door.id}
          >
            <span className="hb-mini">
              <Art className="hb-lf" html={pageSign(look.sign)} />
            </span>
            <span>
              <b>{T.doors[door.id].name}</b>
              <span className="hb-t">{T.doors[door.id].line}</span>
              {door.tag && <span className="hb-tg">{door.tag}</span>}
            </span>
          </Link>
        );
      })}
      {Array.isArray(cards) && (
        <div className="hb-card hb-labcards hb-pop" style={{ '--d': 600 }} data-hub-lab-cards={cards.length}>
          <div className="hb-lc-top">
            <h3>{T.cards}</h3>
            <span className="hb-tg hb-p" data-hub-lab-count>
              {T.cardCount(cards.length)}
            </span>
          </div>
          {cards.length > 0 ? (
            <p className="hb-lc-last" data-hub-lab-last>
              <span className="hb-mut">{T.lastCards}</span>{' '}
              {cards
                .slice(-3)
                .reverse()
                .map((card) => card.title)
                .join(' · ')}
            </p>
          ) : (
            <p className="hb-lc-last hb-mut" data-hub-lab-none>
              {T.noCard}
            </p>
          )}
          <Link to="/espace/enigmes" className="hb-lc-go" data-hub-lab-link>
            {T.toLab}
          </Link>
        </div>
      )}
      <Zero className="hb-z-moi" wave />
      <div className={`hb-bubble hb-b-moi hb-pop${Array.isArray(cards) ? ' hb-b-moi-lab' : ''}`} style={{ '--d': 1300 }}>
        {T.zero}
      </div>
    </HubStage>
  );
}
