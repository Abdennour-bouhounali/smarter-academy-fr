import { useCallback, useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import { useAdminResource } from '../../../hooks/useAdminResource';
import { fetchAccessLessons } from '../../../services/admin/accessPolicyService';
import { bulkChangeContentTier, changeLessonExercisesTier } from '../../../services/admin/contentService';
import { exercisesState, LESSON_MODES, modeOfTier, sharedMode, tierOfMode } from '../../../features/admin/access/accessPolicies';
import { ErrorBox, Loading, input as inputClass } from '../adminUi';
import ModeSwitch, { ModeGroup, useAccessChange } from './ModeSwitch';

const EXERCISE_CHOICES = ['inherit', 'free', 'premium'];

/** Les leçons d'un niveau, par chapitre : la leçon, et ses exercices quand ils ne la suivent pas. */
export default function AccessLessons() {
  const { t } = useTranslation('admin');
  const { token } = useContext(AuthContext);
  const [grade, setGrade] = useState('');
  const { data, loading, error, reload, setData } = useAdminResource(useCallback((tok) => fetchAccessLessons(tok, grade), [grade]), [grade]);
  const { ask, busy, feedback } = useAccessChange();

  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return loading && <Loading label={t('common.loading')} rows={6} />;

  // La page relit le serveur après chaque geste : le palier affiché est celui qu'il a gardé.
  const refresh = async () => setData(await fetchAccessLessons(token, grade));
  const lessons = data.units.flatMap((unit) => unit.lessons);
  const modesOf = (rows) => rows.map((lesson) => modeOfTier(lesson.tier));
  const report = (result) => {
    if (result.failed?.length) throw new Error(result.failed[0].message);
  };

  const changeLessons = (rows, name) => (next) => ask({
    modes: modesOf(rows),
    next,
    name,
    run: async () => {
      const result = await bulkChangeContentTier(token, 'lesson', rows.map((l) => l.id), tierOfMode(next));
      await refresh();
      report(result);
    },
  });

  const changeExercises = (lesson, choice) => {
    const closes = choice === 'premium' || (choice === 'inherit' && lesson.tier === 'premium');
    ask({
      modes: [closes ? 'free' : 'paid'],
      next: closes ? 'paid' : 'free',
      name: t('access.exercisesOf', { name: lesson.title }),
      run: async () => {
        const result = await changeLessonExercisesTier(token, lesson.id, choice === 'inherit' ? null : choice);
        await refresh();
        report(result);
      },
    });
  };

  if (lessons.length === 0) return <p className="font-inter text-sm text-slate-500">{t('access.noLessons')}</p>;

  return (
    <div className="space-y-4" data-access-lessons>
      {feedback}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          {data.grades.length > 1 ? (
            <select value={data.grade ?? ''} onChange={(e) => setGrade(e.target.value)} aria-label={t('common.grade')} className={`${inputClass} w-auto`}>
              {data.grades.map((g) => <option key={g.code} value={g.code}>{g.name}</option>)}
            </select>
          ) : <b className="font-space text-sm text-slate-900">{data.grades[0]?.name}</b>}
          <p className="font-inter text-sm text-slate-600" data-access-count>
            {t('access.lessonCount', { count: lessons.length, paid: lessons.filter((l) => l.tier === 'premium').length })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-inter text-xs text-slate-500">{t('access.everyLesson')}</span>
          <ModeSwitch value={sharedMode(modesOf(lessons))} options={LESSON_MODES} busy={busy} onChange={changeLessons(lessons, t('access.everyLesson'))} label={t('access.everyLesson')} />
        </div>
      </div>

      {data.units.map((unit) => (
        <ModeGroup key={unit.code} title={unit.title} options={LESSON_MODES} value={sharedMode(modesOf(unit.lessons))} busy={busy} onChange={changeLessons(unit.lessons, unit.title)}>
          {unit.lessons.map((lesson) => (
            <li key={lesson.id} className="flex items-center justify-between gap-4 px-4 py-2" data-access-lesson={lesson.code}>
              <Link to={`/admin/contenu/lecons/${lesson.code}`} className="min-w-0 flex-1 font-inter text-sm font-semibold text-slate-900 hover:text-violet-700 hover:underline">{lesson.title}</Link>
              <ExercisesChoice lesson={lesson} busy={busy} onChange={(choice) => changeExercises(lesson, choice)} />
              <ModeSwitch value={modeOfTier(lesson.tier)} options={LESSON_MODES} busy={busy} onChange={changeLessons([lesson], lesson.title)} label={lesson.title} />
            </li>
          ))}
        </ModeGroup>
      ))}
    </div>
  );
}

function ExercisesChoice({ lesson, busy, onChange }) {
  const { t } = useTranslation('admin');
  const state = exercisesState(lesson.exercises);
  const total = lesson.exercises.inherit + lesson.exercises.free + lesson.exercises.premium;
  if (state === null) return <span className="font-inter text-xs text-slate-400">{t('access.noExercises')}</span>;

  return (
    <label className="flex shrink-0 items-center gap-2 font-inter text-xs text-slate-500">
      {t('access.exerciseCount', { count: total })}
      <select
        value={state}
        disabled={busy}
        data-access-exercises={state}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-inter text-xs text-slate-700 disabled:opacity-50"
      >
        {state === 'mixed' && <option value="mixed" disabled>{t('access.exercises.mixed')}</option>}
        {EXERCISE_CHOICES.map((choice) => <option key={choice} value={choice}>{t(`access.exercises.${choice}`)}</option>)}
      </select>
    </label>
  );
}
