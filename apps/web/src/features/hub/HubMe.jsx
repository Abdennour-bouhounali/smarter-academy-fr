/**
 * « MOI » (founder, 2026-12-17: « Me: D »; « page Me is good but these links could be presented more clearly: Mon cahier,
 * Ma classe, Mon compte ») — Zéro in the ring of the year, with the hat the student gives him (he wears it on every
 * screen of the port), the lessons finished out of the class's, his week day by day, what he masters and what is to work,
 * and three wide doors. Everything written is read by the page (`pages/student/MeHome`): a number that has not arrived is
 * left out.
 */
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { fx } from '../../sound/service';
import { prefersLessMotion } from './HubStage';
import PortStage, { Icon, ZeroArt } from './PortStage';
import { pageIcon } from './portArt';
import { HATS } from './portZero';
import { useHat } from './useHat';

const s = (n) => (n > 1 ? 's' : '');
const T = {
  lessons: (n, of) => `leçon${s(n)} sur ${of}`,
  hats: 'Le chapeau de Zéro',
  week: 'Cette semaine',
  weekLine: (days, time) => (days > 0 ? `${days} jour${s(days)} travaillé${s(days)}${time ? `, ${time}` : ''}.` : 'Ta semaine commence.'),
  mastered: (n) => `savoir-faire maîtrisé${s(n)}`,
  toWork: 'à travailler',
  pages: 'Mes pages',
  doors: {
    cahier: { name: 'Mon cahier', line: 'Tes notes, tes erreurs, tes questions' },
    classe: { name: 'Ma classe', line: 'Ta classe, ton professeur et ses conseils' },
    compte: { name: 'Mon compte', line: 'Ton lien parent, tes réglages' },
  },
  // « Le labo des énigmes » (only while the lab is on): the cards of the mathematician he won there
  cards: (n) => `Tes cartes du mathématicien : ${n}`,
  noCard: 'Gagne ta première carte au labo des énigmes',
};
const R = 190;
const AROUND = 2 * Math.PI * R;

/**
 * @param {{ done: number, total: number, mastered: number, toWork: number }} counts
 * @param {{ days: { id: string, letter: string, name: string, state: 'worked'|'planned'|'ahead'|'off', say: string }[],
 *   activeDays: number, time: string }|null} week
 * @param {{ id: 'progression'|'cahier'|'classe'|'compte', to: string, tag?: string }[]} doors
 * @param {{ title: string }[]|null} cards  the lab's cards he won; null — the lab is off, or its answer has not come
 */
export default function HubMe({ counts, week = null, doors = [], cards = null }) {
  const [hat, wear] = useHat();
  const [day, setDay] = useState(null);
  const zero = useRef(null);
  const progression = doors.find((door) => door.id === 'progression');
  const pages = doors.filter((door) => T.doors[door.id]);
  const told = week?.days.find((item) => item.id === day);
  const share = counts.total > 0 ? Math.min(1, counts.done / counts.total) : 0;

  const putOn = (id) => {
    if (id === hat) return;
    fx('place');
    wear(id);
    if (!prefersLessMotion())
      zero.current?.animate?.(
        [{ transform: 'none' }, { transform: 'translateY(9px) scale(1.05,.93)' }, { transform: 'translateY(-12px)' }, { transform: 'none' }],
        { duration: 420, easing: 'cubic-bezier(.4,0,.4,1)' },
      );
  };
  const tile = (k, n, words, extra) => {
    const inner = (
      <>
        <b>{n}</b>
        <span>{words}</span>
      </>
    );
    const props = { className: `pt-tile pt-c${k}`, ...extra };
    return progression ? (
      <Link to={progression.to} onClick={() => fx('open')} {...props}>
        {inner}
      </Link>
    ) : (
      <div {...props}>{inner}</div>
    );
  };

  return (
    <PortStage screen="moi">
      <div className="pt-ring" data-hub-player>
        <svg viewBox="0 0 460 460" aria-hidden="true">
          <circle cx="230" cy="230" r={R} fill="var(--card)" stroke="var(--on)" strokeWidth="62" />
          <circle cx="230" cy="230" r={R} fill="none" stroke="var(--card)" strokeWidth="56" />
          {share > 0 && (
            <circle
              className="pt-arc"
              cx="230"
              cy="230"
              r={R}
              fill="none"
              stroke="var(--k2)"
              strokeWidth="56"
              strokeDasharray={`${AROUND * share} ${AROUND}`}
              style={{ '--from': AROUND * share }}
              transform="rotate(-90 230 230)"
            />
          )}
        </svg>
        <span ref={zero}>
          <ZeroArt pose="cheer" hat={hat} />
        </span>
      </div>
      <div className="pt-hats" role="group" aria-label={T.hats}>
        {Object.entries(HATS).map(([id, { name, art }]) => (
          <button key={id} type="button" aria-pressed={id === hat} aria-label={name} title={name} onClick={() => putOn(id)} data-hub-hat={id}>
            <svg viewBox="22 -10 136 60" aria-hidden="true">
              {art ? (
                <g stroke="#1d2036" strokeWidth="4" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: art }} />
              ) : (
                <path d="M66 4 104 40M104 4 66 40" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
              )}
            </svg>
          </button>
        ))}
      </div>

      <section className="pt-facts">
        <h1>
          <b>{counts.done}</b> {T.lessons(counts.done, counts.total)}
        </h1>
        {week && (
          <div className="pt-tile pt-c4 pt-days" data-hub-week>
            <h2>{T.week}</h2>
            <div>
              {week.days.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`pt-day pt-${item.state}`}
                  aria-label={item.say}
                  aria-pressed={item.id === day}
                  onClick={() => {
                    fx('press');
                    setDay(item.id === day ? null : item.id);
                  }}
                >
                  {item.state === 'worked' ? <Icon id="ok" /> : item.letter}
                </button>
              ))}
            </div>
            <p aria-live="polite">{told ? told.say : T.weekLine(week.activeDays, week.time)}</p>
          </div>
        )}
        <div className="pt-two">
          {tile(1, counts.mastered, T.mastered(counts.mastered), { 'data-hub-door': 'progression' })}
          {tile(3, counts.toWork, T.toWork)}
        </div>
        {Array.isArray(cards) && (
          <Link className="pt-link" to="/espace/enigmes" data-hub-lab-cards={cards.length}>
            {cards.length > 0 ? T.cards(cards.length) : T.noCard}
          </Link>
        )}
      </section>

      <nav className="pt-doors" aria-label={T.pages}>
        {pages.map((door) => (
          <Link key={door.id} className="pt-card pt-door" to={door.to} onClick={() => fx('open')} data-hub-door={door.id}>
            <svg viewBox="-2 -2 68 68" aria-hidden="true" dangerouslySetInnerHTML={{ __html: pageIcon(door.id) }} />
            <span>
              <b>{T.doors[door.id].name}</b>
              <small>{door.tag ?? T.doors[door.id].line}</small>
            </span>
            <Icon id="right" />
          </Link>
        ))}
      </nav>
    </PortStage>
  );
}
