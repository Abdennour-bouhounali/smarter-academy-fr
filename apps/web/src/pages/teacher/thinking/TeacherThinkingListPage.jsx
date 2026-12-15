import { useContext, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mountain, Eye, Mic } from 'lucide-react';
import { AuthContext } from '../../../context/AuthContext';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { fetchTeacherChallenges } from '../../../services/teacher/thinkingLabTeacherService';
import { fetchTeacherLessons } from '../../../services/thinkingLabService';
import { groupChallenges } from '../../../features/thinkingLab/teacher/scriptRows';
import MathText from '../../../lessons/common/components/MathText';
import { TeacherPage, Loading, ErrorBox } from '../teacherUi';

const BANDS = ['primary', 'middle', 'secondary', 'university'];
const BAND_TONE = {
  primary: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  middle: 'bg-sky-50 text-sky-800 ring-sky-200',
  secondary: 'bg-violet-50 text-violet-800 ring-violet-200',
  university: 'bg-amber-50 text-amber-800 ring-amber-200',
};

function Group({ name, title, hint, count, children }) {
  return (
    <section className="space-y-3" data-teacher-group={name} aria-labelledby={`tl-group-${name}`}>
      <div>
        <h2 id={`tl-group-${name}`} className="font-space text-xl font-black text-slate-900">{title} <span className="ms-1 font-inter text-sm font-bold text-slate-400">{count}</span></h2>
        {hint && <p className="font-inter text-sm text-slate-500">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function VoicedChip() {
  const { t } = useTranslation('thinking');
  return <span className="ms-2 inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700 ring-1 ring-indigo-200"><Mic size={11} aria-hidden="true" /> {t('teacherScript.voicedChip')}</span>;
}

/**
 * « Le labo des énigmes » côté enseignant — ses trois lieux dans le vocabulaire du labo : les leçons de méthode,
 * l'échelle des énigmes (avec leur cycle, caché aux élèves), les défis du programme par chapitre. Lecture seule : rien
 * n'est écrit (THINKING_LAB.md §8bis).
 */
export default function TeacherThinkingListPage() {
  const { t } = useTranslation('thinking');
  useDocumentMeta(t('teacher.title'));
  const { token } = useContext(AuthContext);
  const [list, setList] = useState(null);
  const [lessons, setLessons] = useState(null);
  const [error, setError] = useState(null);
  const [band, setBand] = useState('all');

  const load = () => {
    setError(null);
    Promise.all([fetchTeacherChallenges(token), fetchTeacherLessons(token)]).then(([c, l]) => {
      setList(c.challenges);
      setLessons(l.lessons);
    }, (e) => setError(e.message));
  };
  useEffect(() => { if (token) load(); }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const groups = useMemo(() => groupChallenges(list ?? []), [list]);
  const shown = useMemo(() => groups.ladder.filter((c) => band === 'all' || c.band === band), [groups, band]);
  const ready = list && lessons;

  return (
    <TeacherPage eyebrow={t('teacher.banner')} title={t('teacher.title')} subtitle={t('teacher.subtitle')}>
      {error && <ErrorBox message={error} onRetry={load} />}
      {!ready && !error && <Loading />}
      {ready && (
        <div className="space-y-8" data-teacher-thinking-list>
          <p className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 font-inter text-xs font-bold text-amber-800 ring-1 ring-amber-200">
            <Eye size={14} aria-hidden="true" /> {t('teacher.banner')}
          </p>

          <Group name="lessons" title={t('teacherScript.groups.lessons')} hint={t('teacherScript.groupHint.lessons')} count={lessons.length}>
            {lessons.length === 0 ? <p className="font-inter text-sm text-slate-500">{t('teacherScript.noneYet')}</p> : (
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {lessons.map((l) => (
                  <li key={l.id}>
                    <Link to={`/enseignant/enigmes/methode/${l.id}`} data-teacher-lesson-link={l.id}
                      className="flex h-full items-start gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 transition hover:ring-nav-accent">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-nav-accent font-space text-xl font-black text-white" aria-hidden="true">{l.letter}</span>
                      <span className="min-w-0">
                        <span className="block font-space text-base font-black text-slate-900"><MathText>{l.title}</MathText></span>
                        {l.tagline && <span className="block font-inter text-sm text-slate-600"><MathText>{l.tagline}</MathText></span>}
                        <span className="mt-0.5 block font-inter text-xs font-semibold text-slate-400">{t('teacherScript.stages', { count: l.stages })}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Group>

          <Group name="ladder" title={t('teacherScript.groups.ladder')} hint={t('teacherScript.groupHint.ladder')} count={groups.ladder.length}>
            <div className="flex flex-wrap items-center gap-2">
              {['all', ...BANDS].map((b) => (
                <button key={b} type="button" onClick={() => setBand(b)} aria-pressed={band === b}
                  className={`rounded-full px-3 py-1.5 font-inter text-xs font-bold ring-1 transition ${band === b ? 'bg-nav-accent text-white ring-nav-accent' : 'bg-white text-slate-600 ring-slate-200 hover:ring-slate-300'}`}>
                  {b === 'all' ? t('teacher.filterAll') : t(`teacher.band.${b}`)}
                </button>
              ))}
              <span className="font-inter text-xs text-slate-500">{t('teacher.count', { count: shown.length })}</span>
            </div>
            <p className="font-inter text-xs text-slate-500">{t('teacher.listHint')}</p>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full min-w-[560px] text-start font-inter text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-4 py-2 text-start">{t('teacher.columns.number')}</th>
                    <th className="px-4 py-2 text-start">{t('teacher.columns.title')}</th>
                    <th className="px-4 py-2 text-start">{t('teacher.columns.band')}</th>
                    <th className="px-4 py-2 text-start">{t('teacher.columns.family')}</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((c) => (
                    <tr key={c.id} className="border-t border-slate-100 hover:bg-slate-50" data-teacher-challenge={c.number}>
                      <td className="px-4 py-2.5">
                        <Link to={`/enseignant/enigmes/${c.id}`} className="inline-flex items-center gap-1.5 font-space text-base font-black text-nav-accent hover:underline" dir="ltr">
                          {c.summit && <Mountain size={14} aria-label={t('summit')} />}{c.number}
                        </Link>
                      </td>
                      <td className="px-4 py-2.5 text-slate-800">
                        <Link to={`/enseignant/enigmes/${c.id}`} className="hover:underline">{c.title}</Link>
                        {c.voiced && <VoicedChip />}
                        {c.world?.label && <span className="ms-2 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200">{t('teacherScript.world', { label: c.world.label })}</span>}
                        {c.examTag && <span className="ms-2 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-sky-700 ring-1 ring-sky-200">{c.examTag === 'bac' ? 'BAC' : 'BEM'}</span>}
                      </td>
                      <td className="px-4 py-2.5"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${BAND_TONE[c.band] ?? 'bg-slate-50 text-slate-700 ring-slate-200'}`}>{t(`teacher.band.${c.band}`)}</span></td>
                      <td className="px-4 py-2.5 text-slate-600">{t(`teacher.family.${c.family}`)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Group>

          <Group name="programme" title={t('teacherScript.groups.programme')} hint={t('teacherScript.groupHint.programme')} count={groups.programme.reduce((n, ch) => n + ch.challenges.length, 0)}>
            {groups.programme.length === 0 ? <p className="font-inter text-sm text-slate-500">{t('teacherScript.noneYet')}</p> : (
              <div className="space-y-3">
                {groups.programme.map((ch) => (
                  <div key={`${ch.grade}|${ch.unit}`} className="rounded-2xl bg-white p-4 ring-1 ring-slate-200" data-teacher-chapter={ch.unit}>
                    <p className="font-inter text-xs font-bold uppercase tracking-wide text-nav-muted">{t('teacherScript.programmeChip', { grade: ch.grade, unit: ch.unit })}</p>
                    <ul className="mt-2 space-y-1.5">
                      {ch.challenges.map((c) => (
                        <li key={c.id}>
                          <Link to={`/enseignant/enigmes/${c.id}`} className="font-space text-base font-black text-nav-accent hover:underline" data-teacher-programme={c.id}>
                            <MathText>{c.track.title}</MathText>
                          </Link>
                          {c.track.tagline && <span className="ms-2 font-inter text-sm text-slate-600"><MathText>{c.track.tagline}</MathText></span>}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </Group>
        </div>
      )}
    </TeacherPage>
  );
}
