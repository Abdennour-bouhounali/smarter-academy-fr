/**
 * A CHAPTER (the hub's third screen; owner, 2026-12-09) — the lessons of a chapter are LEVELS hanging from a garland over
 * the lesson's street, in playing order, « Vers le brevet » last. The garland is lit as far as the student went; the
 * level to play now is the big one. A level opens the lesson's door (`HubLesson`). What the plain chapter page holds —
 * its goals, its challenge, each lesson's savoir-faire and prerequisites — stays one tap away behind « Détails ».
 */
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import MathLabel from '../../lessons/common/components/MathLabel';
import { lessonPackFlags } from '../../lessons/registry';
import HubStage, { Art, Scene, Zero } from './HubStage';
import { garland, ico, streetBands, streetScene } from './hubArt';
import { chapterLayout, lessonIcon, lessonsOfUnit, nextLessonIndex, stepLine } from './hubData';
import { useLessonState } from './useLessonState';
import { useStoryNames } from './useStoryName';

const T = {
  done: (n, of) => `${n} leçon${n > 1 ? 's' : ''} finie${n > 1 ? 's' : ''} sur ${of}`,
  details: 'Détails',
  summary: 'Résumé du chapitre',
  brevet: 'Vers le brevet',
  brevetHint: 'Révision rapide du chapitre',
  legacy: 'Leçon complète',
  finished: 'Finie',
  soon: 'Bientôt',
  hidden: 'Masquée par ton professeur',
  cta: { done: 'Rejouer', now: 'Continuer', todo: 'Jouer', brevet: 'Réviser' },
  zeroNow: (name) => `On en est à « ${name} ».`,
  zeroFirst: (name) => `On commence par « ${name} » ?`,
  zeroDone: 'Chapitre fini. Bravo !',
  zeroSoon: 'Je prépare encore ce chapitre.',
};

export default function HubChapter({ unit, backTo, backLabel, detailsTo, summaryTo = null }) {
  const stateOf = useLessonState();
  const lessons = useMemo(() => lessonsOfUnit(unit), [unit]);
  const states = lessons.map(stateOf);
  const now = nextLessonIndex(states);
  const layout = useMemo(() => chapterLayout(lessons.length, now), [lessons.length, now]);
  const ids = useMemo(() => lessons.map((lesson) => lesson.id), [lessons]);
  const stories = useStoryNames(ids);
  // a story's name is a level's name only when each level has its own (three lessons of one story keep their titles)
  const named = lessons.filter((lesson) => stories[lesson.id]);
  const useStories = named.length > 0 && new Set(named.map((lesson) => stories[lesson.id])).size === named.length;
  const nameOf = (lesson) =>
    lesson.kind === 'synthesis' ? T.brevet : useStories && stories[lesson.id] ? stories[lesson.id] : lesson.title;

  const scene = useMemo(() => {
    const nowRow = now === null ? null : layout.levels[now].row;
    const wires = layout.rows
      .map((hooks, row) => {
        const lit = now === null ? (states.some((s) => s.kind === 'done') ? 1500 : -100) : row < nowRow ? 1500 : row === nowRow ? layout.levels[now].x : -100;
        return garland(hooks, lit);
      })
      .join('');
    return streetBands() + streetScene(21, 34, 1010, 330, 92) + wires;
    // the states only matter through `now` and « is anything finished »
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, now]);

  const playable = lessons.filter((lesson, i) => lesson.kind !== 'synthesis' && states[i].kind !== 'soon');
  const finished = lessons.filter((lesson, i) => lesson.kind !== 'synthesis' && states[i].kind === 'done').length;
  const total = lessons.filter((lesson) => lesson.kind !== 'synthesis').length;
  const oneRow = layout.rows.length === 1;

  return (
    <HubStage screen="chapitre" data-unit={unit.id}>
      <Scene html={scene} />
      <div className="hb-hud">
        <Link className="hb-btn" to={backTo} data-unit-back>
          ‹ {backLabel}
        </Link>
        <h1 className="hb-toon" style={{ fontSize: unit.title.length > 34 ? 30 : 40 }}>
          <MathLabel>{unit.title}</MathLabel>
        </h1>
        <span className="hb-sp" />
        <span className="hb-chip" data-tour="unit.progress">
          {T.done(finished, total)}
        </span>
        {summaryTo && (
          <Link className="hb-btn" to={summaryTo} data-unit-summary-link>
            {T.summary}
          </Link>
        )}
        <Link className="hb-btn" to={detailsTo} data-unit-details>
          {T.details}
        </Link>
      </div>

      <div data-unit-levels>
        {lessons.map((lesson, k) => {
          const level = layout.levels[k];
          if (!level) return null;
          const state = states[k];
          const brevet = lesson.kind === 'synthesis';
          const kind = state.kind === 'soon' ? 'soon' : k === now ? 'now' : state.kind === 'done' ? 'done' : 'todo';
          const cls = `hb-lvl hb-${kind}${level.small ? ' hb-small' : ''}`;
          const style = { left: level.x, top: level.y, '--r': `${level.r}px`, '--d': 200 + k * 110 };
          const name = nameOf(lesson);
          const under = brevet ? T.brevetHint : useStories && stories[lesson.id] ? lesson.title : lesson.kind === 'legacy' ? T.legacy : '';
          const body = (
            <>
              <span className="hb-cord" />
              {kind === 'now' && <span className="hb-glow" />}
              <Art className="hb-lmed" html={ico(lessonIcon(lesson, lessonPackFlags(lesson.id).world, unit))} />
              {!brevet && <span className="hb-num">{k + 1}</span>}
              {state.kind === 'done' && <span className="hb-ok" />}
              <span className="hb-lplate" style={{ left: -layout.plate / 2, width: layout.plate }}>
                <b>
                  <MathLabel>{name}</MathLabel>
                </b>
                {under && !level.small && (
                  <em>
                    <MathLabel>{under}</MathLabel>
                  </em>
                )}
                {state.kind === 'now' && (
                  <>
                    <span className="hb-bar">
                      <i style={{ width: `${Math.max(6, state.percent)}%` }} />
                    </span>
                    <em>{stepLine(state.done, state.total)}</em>
                  </>
                )}
                {state.kind === 'done' && <em>{T.finished}</em>}
                {state.kind === 'soon' && <em>{state.hidden ? T.hidden : T.soon}</em>}
                {state.kind !== 'soon' && (
                  <span className="hb-cta">
                    <span>{brevet ? T.cta.brevet : state.kind === 'done' ? T.cta.done : state.kind === 'now' ? T.cta.now : T.cta.todo}</span>
                  </span>
                )}
              </span>
            </>
          );
          return state.kind === 'soon' ? (
            <span key={lesson.id} className={cls} style={style} aria-disabled="true" data-unit-lesson={lesson.id} data-lesson-soon={lesson.id}>
              {body}
            </span>
          ) : (
            <Link
              key={lesson.id}
              to={lesson.path}
              className={cls}
              style={style}
              data-unit-lesson={lesson.id}
              {...(k === now ? { 'data-unit-continue': '' } : {})}
            >
              {body}
            </Link>
          );
        })}
      </div>

      {oneRow && (
        <>
          <Zero className="hb-z-chap" />
          <div className="hb-bubble hb-b-chap hb-left hb-pop" style={{ '--d': 1500 }}>
            {playable.length === 0 && lessons.every((_, i) => states[i].kind === 'soon') ? (
              T.zeroSoon
            ) : now === null ? (
              T.zeroDone
            ) : (
              <MathLabel>{(states[now].kind === 'now' ? T.zeroNow : T.zeroFirst)(nameOf(lessons[now]))}</MathLabel>
            )}
          </div>
        </>
      )}
    </HubStage>
  );
}
