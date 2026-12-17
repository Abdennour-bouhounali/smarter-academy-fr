/**
 * A CHAPTER IS A PORT (founder, 2026-12-17: « Chapter: A »; « make it universal design, no need to use images from inside
 * the chapter or lesson ») — a house on the quay per lesson, in playing order, its sign the lesson's title; its windows
 * light as the lesson advances, a finished house carries a tick, the lesson to play now the flag. A lesson to come, or
 * hidden by the teacher, is a house in pale walls with its door shut. The lighthouse at the end is the « Résumé du
 * chapitre ». Zéro's boat waits before the lesson of the moment and rows to the house the student points at.
 */
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import MathLabel from '../../lessons/common/components/MathLabel';
import { fx } from '../../sound/service';
import PortStage, { Draw, Scene } from './PortStage';
import { LIGHTHOUSE_X, boat, cloud, harbour, house, lighthouse, quayLayout } from './portArt';
import { lessonsOfUnit, nextLessonIndex, titleSize } from './hubData';
import { useHat } from './useHat';
import { useLessonState } from './useLessonState';

const T = {
  done: (n, of) => `${n} leçon${n > 1 ? 's' : ''} finie${n > 1 ? 's' : ''} sur ${of}`,
  summary: ['Résumé', 'du chapitre'],
  soon: 'Bientôt',
  hidden: 'Masquée',
  say: { done: 'finie', now: 'en cours', todo: 'à jouer', soon: 'bientôt', hidden: 'masquée par ton professeur' },
  name: (k, title, state) => `Leçon ${k}, ${title}, ${state}`,
};

export default function HubChapter({ unit, backTo, backLabel, summaryTo = null }) {
  const stateOf = useLessonState();
  const [hat] = useHat();
  const lessons = useMemo(() => lessonsOfUnit(unit), [unit]);
  const states = lessons.map(stateOf);
  const now = nextLessonIndex(states);
  const places = useMemo(() => quayLayout(lessons.length), [lessons.length]);
  const [pointed, setPointed] = useState(null);
  const finished = states.filter((state) => state.kind === 'done').length;

  const centre = (k) => places[k].x + places[k].w / 2;
  const at = pointed ?? now ?? 'light';
  const boatX = at === 'light' ? LIGHTHOUSE_X : centre(at);
  const point = (id) => ({
    onMouseEnter: () => setPointed(id),
    onMouseLeave: () => setPointed(null),
    onFocus: () => setPointed(id),
    onBlur: () => setPointed(null),
    onClick: () => fx('open'),
  });

  return (
    <PortStage screen="chapitre" data-unit={unit.id}>
      <header className="pt-head">
        <Link className="pt-link" to={backTo} data-unit-back>
          {backLabel}
        </Link>
        <h1 style={{ fontSize: titleSize(unit.title, { max: 42, min: 28, width: 1180 }) }}>
          <MathLabel>{unit.title}</MathLabel>
        </h1>
        <p className="pt-side" data-tour="unit.progress" data-unit-done>
          {T.done(finished, lessons.length)}
        </p>
      </header>
      <Scene data-unit-levels>
        <Draw html={(unit.title.length < 30 ? cloud(730, 78, 0.8) : '') + cloud(1010, 128, 0.6) + harbour()} aria-hidden="true" />
        {lessons.map((lesson, k) => {
          const state = states[k];
          const kind = state.kind === 'soon' ? 'soon' : k === now ? 'now' : state.kind === 'done' ? 'done' : 'todo';
          const note = kind === 'soon' ? (state.hidden ? T.hidden : T.soon) : '';
          const html = house({ k, number: k + 1, title: lesson.title, kind, percent: state.percent, note, ...places[k] });
          const say = T.name(k + 1, lesson.title, T.say[state.hidden ? 'hidden' : state.kind]);
          return kind === 'soon' ? (
            <g key={lesson.id} role="img" aria-label={say} aria-disabled="true" data-unit-lesson={lesson.id} data-lesson-soon={lesson.id}>
              <Draw html={html} aria-hidden="true" />
            </g>
          ) : (
            <Link
              key={lesson.id}
              to={lesson.path}
              className="pt-hot"
              aria-label={say}
              data-unit-lesson={lesson.id}
              {...(k === now ? { 'data-unit-continue': '' } : {})}
              {...point(k)}
            >
              <Draw html={html} aria-hidden="true" />
            </Link>
          );
        })}
        {summaryTo ? (
          <Link to={summaryTo} className="pt-hot" aria-label={T.summary.join(' ')} data-unit-summary-link {...point('light')}>
            <Draw html={lighthouse(T.summary)} aria-hidden="true" />
          </Link>
        ) : (
          <Draw html={lighthouse(null)} aria-hidden="true" />
        )}
        <g className="pt-boat" style={{ transform: `translate(${boatX}px, 650px)` }} aria-hidden="true">
          <Draw className="pt-bob" html={boat(hat)} />
        </g>
      </Scene>
    </PortStage>
  );
}
