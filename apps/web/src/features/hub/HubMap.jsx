/**
 * THE MAP OF A CLASS (the hub's second screen; owner, 2026-12-09) — an island, one road, a place per chapter of the year
 * in the order of the progression. A place says how far its chapter is (a ring, a dot per lesson), shows its lessons when
 * pointed at, and opens the chapter. Zéro stands at the chapter of the lesson to continue. The search lights the places
 * that hold the word; « Liste » opens the plain catalogue, which stays whole behind the map.
 * Used for the student's own class (« Mes leçons ») and for any other class he explores.
 */
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import MathLabel from '../../lessons/common/components/MathLabel';
import { worldPath } from '../../lessons/lessonEntry';
import { lessonPackFlags } from '../../lessons/registry';
import HubStage, { Art, LaunchCard, Scene, Zero } from './HubStage';
import { boatSign, fogSvg, ico, mapScene, pip, placeRing, seaBands } from './hubArt';
import { MAP_TREES, lessonsOfUnit, mapLayout, nextLessonIndex, plain, stepLine, unitIcon, unitSummary, unitsOfGrade, zeroBeside } from './hubData';
import { useLaunch } from './useLaunch';
import { useLessonState } from './useLessonState';
import { useStoryName } from './useStoryName';

const T = {
  isle: (grade) => `Île de ${grade}`,
  others: 'Autres classes',
  othersLabel: 'Voir les autres classes',
  back: 'Les classes',
  search: 'Chercher une leçon',
  list: 'Liste',
  soon: 'Bientôt',
  resume: 'Continuer',
  enter: 'Entrer dans ce monde',
  again: 'Reprendre ce monde',
  notYet: 'Zéro prépare encore ce monde.',
  brevet: 'révision rapide du chapitre',
  more: (n) => `${n} autre${n > 1 ? 's' : ''} leçon${n > 1 ? 's' : ''}`,
  state: { done: 'finie', now: 'en cours', todo: 'à jouer', soon: 'bientôt' },
  legend: { done: 'finie', now: 'en cours', todo: 'à jouer', soon: 'bientôt', brevet: 'Vers le brevet, en fin de chapitre' },
};
const LOUPE =
  '<svg viewBox="0 0 24 24" fill="none" stroke="#3b6cf6" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>';
const CARD_ROWS = 6;

export default function HubMap({ gradeData, gradeLabel, mine, resume = null, listTo, islesTo }) {
  const stateOf = useLessonState();
  const { launching, launch } = useLaunch();
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(null);

  const units = useMemo(() => unitsOfGrade(gradeData), [gradeData]);
  const layout = useMemo(() => mapLayout(units.length), [units.length]);
  const scene = useMemo(() => seaBands() + mapScene(layout.road, MAP_TREES), [layout]);
  const rows = units.map((unit) => {
    const lessons = lessonsOfUnit(unit);
    const states = lessons.map(stateOf);
    return { unit, lessons, states, ...unitSummary(lessons, states) };
  });

  // where Zéro stands: the chapter of the lesson to continue, when it is one of this class
  const resumeLesson = resume?.course ?? null;
  const at = mine && resumeLesson ? rows.findIndex((row) => row.lessons.some((lesson) => lesson.id === resumeLesson.id)) : -1;
  const story = useStoryName(at === -1 ? null : resumeLesson.id);
  const resumeState = at === -1 ? null : stateOf(resumeLesson);
  const hasWorld = at !== -1 && Boolean(lessonPackFlags(resumeLesson.id).world);
  const resumeTo = at === -1 ? null : hasWorld ? worldPath(resumeLesson.path) : resume.resumePath;
  const here = at === -1 ? null : layout.places[at];

  const word = plain(query.trim());
  const hits = rows.map((row) => Boolean(word) && plain([row.unit.title, ...row.lessons.map((lesson) => lesson.title)].join(' ')).includes(word));
  const card = shown === null ? null : rows[shown];
  const cardAt = shown === null ? null : layout.places[shown];
  const cardRows = card ? card.lessons.slice(0, CARD_ROWS) : [];
  const cardHeight = card ? 96 + (cardRows.length + (card.lessons.length > CARD_ROWS ? 1 : 0)) * 42 : 0;

  return (
    <HubStage
      screen="carte"
      launching={launching}
      iris={here ? [here.x - 110, here.y] : undefined}
      data-hub-grade={gradeData.id}
      after={at !== -1 ? <LaunchCard title={story ?? resumeLesson.title} line={stepLine(resumeState.done, resumeState.total)} shown={launching} /> : null}
    >
      <Scene html={scene} />
      <div className="hb-hud">
        {mine ? (
          <Link className="hb-btn" to={islesTo}>
            <Art html={boatSign()} style={{ width: 26, height: 26, display: 'block' }} />
            {T.isle(gradeLabel)}
          </Link>
        ) : (
          <>
            <Link className="hb-btn" to={islesTo}>
              ‹ {T.back}
            </Link>
            <h1 className="hb-toon">{gradeData.name}</h1>
          </>
        )}
        <label className="hb-find" data-tour="catalogue.search">
          <Art html={LOUPE} style={{ display: 'contents' }} />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={T.search}
            aria-label={T.search}
            autoComplete="off"
            data-hub-search
          />
        </label>
        <span className="hb-sp" />
        <Link className="hb-btn" to={listTo} data-hub-list>
          {T.list}
        </Link>
      </div>

      <div data-tour="catalogue.list" data-hub-places>
        {rows.map((row, k) => {
          const place = layout.places[k];
          if (!place) return null;
          const now = k === at;
          const cls = ['hb-place', 'hb-pop', !row.open && 'hb-soon', now && 'hb-now', word && (hits[k] ? 'hb-hit' : 'hb-dim')].filter(Boolean).join(' ');
          return (
            <Link
              key={row.unit.id}
              to={row.unit.path}
              className={cls}
              style={{ left: place.x, top: place.y, '--d': 150 + k * 60 }}
              onMouseEnter={() => setShown(k)}
              onMouseLeave={() => setShown((was) => (was === k ? null : was))}
              onFocus={() => setShown(k)}
              onBlur={() => setShown((was) => (was === k ? null : was))}
              data-hub-place={row.unit.id}
              data-hub-place-state={!row.open ? 'soon' : now ? 'now' : row.started ? 'started' : 'todo'}
            >
              {now && <span className="hb-halo" />}
              {row.frac > 0 && <Art html={placeRing(Math.min(1, row.frac))} style={{ display: 'contents' }} />}
              <Art className="hb-med" html={ico(unitIcon(row.unit))} />
              <span className="hb-no">{row.unit.number}</span>
              {!row.open && (
                <>
                  <Art html={fogSvg()} style={{ display: 'contents' }} />
                  <span className="hb-rib">{T.soon}</span>
                </>
              )}
              <span className="hb-plate" style={{ left: -layout.plate / 2, width: layout.plate }}>
                <MathLabel>{row.unit.title}</MathLabel>
                <span className="hb-pips">
                  {row.pips.map((kind, i) => (
                    <Art key={row.lessons[i].id} html={pip[kind]()} style={{ display: 'contents' }} />
                  ))}
                </span>
              </span>
            </Link>
          );
        })}
      </div>

      {here && (
        <>
          <Zero className="hb-z-map" style={zeroBeside(here).zero} />
          <div className="hb-here" style={zeroBeside(here).button}>
            <Link className="hb-btn hb-y" to={resumeTo} onClick={(event) => hasWorld && launch(event, resumeTo, resumeLesson.id, story ?? resumeLesson.title)} data-hub-continue>
              <span className="hb-tri" />
              {T.resume}
            </Link>
          </div>
        </>
      )}

      <Link className="hb-boat" to={islesTo} aria-label={T.othersLabel} data-hub-isles>
        <Art html={boatSign()} style={{ display: 'contents' }} />
        <span>{T.others}</span>
      </Link>
      <div className="hb-legend">
        {['done', 'now', 'todo', 'soon'].map((kind) => (
          <span key={kind}>
            <Art html={pip[kind]()} style={{ display: 'contents' }} />
            {T.legend[kind]}
          </span>
        ))}
        <span style={{ gridColumn: '1 / 3' }}>
          <Art html={pip.brevet()} style={{ display: 'contents' }} />
          {T.legend.brevet}
        </span>
      </div>

      <div
        className={`hb-mapcard${card ? ' hb-on' : ''}`}
        style={
          cardAt
            ? { left: cardAt.x < 760 ? cardAt.x + 78 : cardAt.x - 78 - 300, top: Math.max(76, Math.min(cardAt.y - 110, 716 - cardHeight)) }
            : { left: 0, top: 76 }
        }
        aria-hidden="true"
      >
        {card && (
          <>
            <h3>
              <MathLabel>{card.unit.title}</MathLabel>
            </h3>
            <ul>
              {!card.open && (
                <li>
                  <Art html={pip.soon()} style={{ display: 'contents' }} />
                  <span>{T.notYet}</span>
                </li>
              )}
              {card.open &&
                cardRows.map((lesson, i) => (
                  <li key={lesson.id}>
                    <Art html={pip[card.pips[i]]()} style={{ display: 'contents' }} />
                    <span>
                      <MathLabel>{lesson.kind === 'synthesis' ? 'Vers le brevet' : lesson.title}</MathLabel>
                      <small>
                        {lesson.kind === 'synthesis' && card.states[i].kind !== 'soon'
                          ? T.brevet
                          : card.states[i].kind === 'now'
                            ? stepLine(card.states[i].done, card.states[i].total).toLowerCase()
                            : T.state[card.states[i].kind]}
                      </small>
                    </span>
                  </li>
                ))}
              {card.open && card.lessons.length > CARD_ROWS && (
                <li>
                  <Art html={pip.todo()} style={{ display: 'contents' }} />
                  <span>{T.more(card.lessons.length - CARD_ROWS)}</span>
                </li>
              )}
            </ul>
            {card.open && <span className="hb-go">{nextLessonIndex(card.states) !== null && card.started ? T.again : T.enter}</span>}
          </>
        )}
      </div>
    </HubStage>
  );
}
