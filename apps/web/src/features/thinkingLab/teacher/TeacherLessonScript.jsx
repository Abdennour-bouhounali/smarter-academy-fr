import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, Unlock, Wrench } from 'lucide-react';
import { ChevronBack } from '../../../components/common/DirectionalIcons';
import MathText from '../../../lessons/common/components/MathText';
import ScriptRows from './ScriptRows';
import { beatsToRows } from './scriptRows';

/**
 * A LESSON OF METHOD as the teacher reads it (THINKING_LAB.md §8bis, phase 5): its stages in order, each sentence with
 * who says it, what the student does, the exercise sheets, the rule windows, then the card. No gate, no student state.
 */
const M = ({ children }) => <MathText>{String(children ?? '')}</MathText>;

export default function TeacherLessonScript({ lesson: l }) {
  const { t } = useTranslation('thinking');
  const sheets = l.scene?.props?.sheets;
  const stages = useMemo(() => l.stages.map((s) => ({ ...s, rows: beatsToRows(s.beats, l.lines ?? {}, { sheets }) })), [l, sheets]);

  return (
    <div className="mx-auto max-w-4xl space-y-5" data-teacher-lesson={l.id}>
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/enseignant/enigmes" className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 font-inter text-xs font-bold text-slate-600 ring-1 ring-slate-200 hover:text-slate-900">
          <ChevronBack size={14} aria-hidden="true" /> {t('teacher.back')}
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 font-inter text-xs font-bold text-amber-800 ring-1 ring-amber-200"><Eye size={14} aria-hidden="true" /> {t('teacher.banner')}</span>
      </div>

      <header className="flex items-start gap-4">
        {l.letter && <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-nav-accent font-space text-3xl font-black text-white" aria-hidden="true">{l.letter}</span>}
        <div className="space-y-1">
          <p className="font-inter text-sm font-bold text-nav-muted">{t('teacherScript.lessonEyebrow', { n: l.order })}</p>
          <h1 className="font-space text-3xl font-black text-slate-900"><M>{l.title}</M></h1>
          {l.tagline && <p className="font-inter text-base font-semibold text-slate-600"><M>{l.tagline}</M></p>}
        </div>
      </header>

      <p className="flex items-center gap-2 rounded-2xl bg-slate-50 px-4 py-2.5 font-inter text-sm text-slate-700 ring-1 ring-slate-200" data-teacher-lesson-nogate>
        <Unlock size={15} aria-hidden="true" /> {t('teacherScript.lessonNoGate')}
      </p>

      {stages.map((s, i) => (
        <section key={i} className="rounded-3xl bg-white p-5 ring-1 ring-slate-200" data-teacher-stage={i} aria-labelledby={`tl-stage-${i}`}>
          <header className="mb-4 flex items-baseline gap-3 border-b border-slate-100 pb-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-nav-accent font-space text-sm font-black text-white">{i + 1}</span>
            <h2 id={`tl-stage-${i}`} className="font-space text-lg font-black text-slate-900"><M>{s.title}</M></h2>
          </header>
          <ScriptRows rows={s.rows} />
        </section>
      ))}

      {l.card && (
        <section className="rounded-3xl bg-amber-50 p-5 ring-1 ring-amber-200" data-teacher-card>
          <p className="font-inter text-xs font-bold text-amber-800">{t('teacherScript.toolCard')}</p>
          <p className="mt-1 flex items-center gap-2 font-space text-lg font-black text-slate-900"><Wrench size={18} className="text-amber-700" aria-hidden="true" /><M>{l.card.title}</M></p>
          <p className="mt-1 font-inter text-sm leading-7 text-slate-800"><M>{l.card.text}</M></p>
        </section>
      )}

      {l.source && (
        <p className="font-inter text-xs leading-6 text-slate-500" data-teacher-lesson-source><span className="font-bold">{t('teacher.meta.source')} :</span> {l.source}</p>
      )}
    </div>
  );
}
