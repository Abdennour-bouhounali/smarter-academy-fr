import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, Lock, Wrench } from 'lucide-react';
import { ChevronBack, ChevronForward } from '../../../components/common/DirectionalIcons';
import MathText from '../../../lessons/common/components/MathText';
import { PhaseChip, answerText, prettyMath } from '../ThinkingParts';
import ScriptRows, { SaidLine } from './ScriptRows';
import { beatsToRows, gateSentence, lineOf } from './scriptRows';

/**
 * A VOICED challenge as the teacher reads it (THINKING_LAB.md §8bis, phase 5): the whole script in the three moments —
 * « Zéro raconte », « L’élève cherche seul », « La séance guidée de Sophie » — then the tool card. A document: it may
 * scroll. Everything comes from the teacher's payload (`challenge.script`), never from a student's state.
 */
const M = ({ children }) => <MathText>{String(children ?? '')}</MathText>;
const REPLIES = ['generic', 'repeat', 'soon', 'draft', 'tomorrow'];

function Moment({ n, title, hint, name, children }) {
  return (
    <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200" data-teacher-moment={name} aria-labelledby={`tl-moment-${name}`}>
      <header className="mb-4 flex items-baseline gap-3 border-b border-slate-100 pb-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-nav-accent font-space text-sm font-black text-white">{n}</span>
        <div>
          <h2 id={`tl-moment-${name}`} className="font-space text-lg font-black text-slate-900">{title}</h2>
          {hint && <p className="font-inter text-xs font-semibold text-slate-500">{hint}</p>}
        </div>
      </header>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Sub({ title, children, name }) {
  return (
    <div className="space-y-2" data-teacher-script-part={name}>
      <h3 className="font-space text-sm font-black text-slate-700">{title}</h3>
      {children}
    </div>
  );
}

export default function TeacherVoicedScript({ challenge: c, onTuple }) {
  const { t } = useTranslation('thinking');
  const s = c.script;
  const lines = s.lines ?? {};
  const tell = useMemo(() => beatsToRows(s.presentation, lines), [s, lines]);
  const copy = useMemo(() => (s.search.copy ?? []).map((q) => ({ ...q, rows: beatsToRows(q.beats, lines) })), [s, lines]);
  const thoughts = useMemo(() => (s.session.thoughts ?? []).map((g) => ({ ...g, rows: beatsToRows(g.beats, lines) })), [s, lines]);
  const values = Object.entries(c.tuple?.values ?? {});
  const programme = c.track?.kind === 'programme';

  return (
    <div className="mx-auto max-w-4xl space-y-5" data-teacher-script={c.id}>
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/enseignant/enigmes" className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 font-inter text-xs font-bold text-slate-600 ring-1 ring-slate-200 hover:text-slate-900">
          <ChevronBack size={14} aria-hidden="true" /> {t('teacher.back')}
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 font-inter text-xs font-bold text-amber-800 ring-1 ring-amber-200"><Eye size={14} aria-hidden="true" /> {t('teacher.banner')}</span>
      </div>

      <header className="space-y-1.5">
        <p className="font-inter text-sm font-bold text-nav-muted" data-teacher-script-place>
          {programme ? t('teacherScript.programmeChip', { grade: c.track.grade, unit: c.track.unit }) : t('challengeNumber', { number: c.number })}
          {c.world?.label && <> · {t('teacherScript.world', { label: c.world.label })}</>}
        </p>
        <h1 className="font-space text-3xl font-black text-slate-900"><M>{programme ? c.track.title : c.title}</M></h1>
        {programme && c.track.tagline && <p className="font-inter text-base font-semibold text-slate-600"><M>{c.track.tagline}</M></p>}
        <p className="max-w-3xl font-inter text-sm text-slate-600">{t('teacherScript.intro')}</p>
      </header>

      {c.tuple?.count > 1 && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-slate-50 px-4 py-2.5 ring-1 ring-slate-200" data-teacher-script-numbers>
          <span className="font-inter text-sm text-slate-700">{t('teacherScript.numbers', { values: values.map(([k, v]) => `${k} = ${v}`).join(' · '), n: c.tuple.index + 1, count: c.tuple.count })}</span>
          <span className="ms-auto flex items-center gap-1.5">
            <button type="button" onClick={() => onTuple(c.tuple.index - 1)} disabled={c.tuple.index <= 0} aria-label={t('teacherScript.prevVersion')}
              className="rounded-lg p-1.5 ring-1 ring-slate-200 enabled:hover:bg-white disabled:opacity-40"><ChevronBack size={16} /></button>
            <button type="button" onClick={() => onTuple(c.tuple.index + 1)} disabled={c.tuple.index >= c.tuple.count - 1} aria-label={t('teacherScript.nextVersion')}
              className="rounded-lg p-1.5 ring-1 ring-slate-200 enabled:hover:bg-white disabled:opacity-40"><ChevronForward size={16} /></button>
          </span>
        </div>
      )}

      <Moment n={1} name="tell" title={t('teacherScript.moments.tell')} hint={t('teacherScript.momentHint.tell')}>
        <ScriptRows rows={tell} statement={c.statement} />
      </Moment>

      <Moment n={2} name="search" title={t('teacherScript.moments.search')} hint={t('teacherScript.momentHint.search')}>
        <p className="flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 font-inter text-sm font-semibold text-white" data-teacher-gate>
          <Lock size={15} aria-hidden="true" /> {s.gate && t(...gateSentence(s.gate))}
        </p>
        {s.search.sandbox?.title && <p className="font-inter text-sm text-slate-700">{t('teacherScript.sandbox', { title: s.search.sandbox.title })}</p>}
        {copy.map((q, i) => (
          <Sub key={i} name={`copy-${i}`} title={t('teacherScript.copyQuestion', { title: q.title ?? i + 1 })}>
            <ScriptRows rows={q.rows} statement={c.statement} />
            {q.keep && <p className="rounded-xl bg-slate-50 px-3 py-1.5 font-inter text-sm text-slate-800 ring-1 ring-slate-200"><span className="me-1.5 text-xs font-bold text-slate-500">{t('teacherScript.kept')}</span><M>{q.keep}</M></p>}
          </Sub>
        ))}
        <Sub name="answer" title={copy.length > 0 ? t('teacherScript.lastQuestion', { last: s.search.last ?? '' }) : t('teacherScript.theAnswer')}>
          {s.search.prompt && <p className="font-inter text-sm text-slate-700">{t('teacherScript.prompt')} <span className="font-semibold text-slate-900"><M>{s.search.prompt}</M></span></p>}
          <p className="font-inter text-sm text-slate-700">{t('teacher.answer')} : <bdi dir="ltr" className="rounded-lg bg-emerald-50 px-2 py-0.5 font-space text-base font-black text-emerald-900 ring-1 ring-emerald-200" data-teacher-answer>{answerText(c.answer)}</bdi></p>
        </Sub>
        {c.mistakes?.length > 0 && (
          <Sub name="mistakes" title={t('teacher.mistakes')}>
            <ul className="space-y-1.5">
              {c.mistakes.map((m, i) => (
                <li key={i} className="rounded-xl bg-amber-50 px-3 py-1.5 ring-1 ring-amber-200">
                  <p className="font-inter text-sm font-bold text-amber-900">{m.value !== null ? <bdi dir="ltr">{prettyMath(m.value)}</bdi> : <M>{t('teacher.mistakeRange', { lo: m.outside[0], hi: m.outside[1] })}</M>}</p>
                  <SaidLine line={{ who: 'z', text: m.reply }} />
                </li>
              ))}
            </ul>
          </Sub>
        )}
        <Sub name="keys" title={t('teacherScript.keys')}>
          <ol className="space-y-1.5">
            {c.keys.map((k, i) => (
              <li key={i} className="flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-1.5 ring-1 ring-slate-200"><PhaseChip phase={k.phase} /><span className="font-inter text-sm leading-7 text-slate-800"><M>{k.text}</M></span></li>
            ))}
          </ol>
        </Sub>
        <Sub name="replies" title={t('teacherScript.replies.title')}>
          {REPLIES.map((k) => {
            const line = lineOf(lines, s.search.replies?.[k]);
            return line ? <SaidLine key={k} line={line} prefix={t(`teacherScript.replies.${k}`)} /> : null;
          })}
        </Sub>
      </Moment>

      <Moment n={3} name="session" title={t('teacherScript.moments.session')} hint={t('teacherScript.momentHint.session')}>
        {lineOf(lines, s.session.solved) && <SaidLine line={lineOf(lines, s.session.solved)} prefix={t('teacherScript.solved')} />}
        {thoughts.map((g, i) => (
          <Sub key={i} name={`thought-${g.index ?? 'start'}`} title={g.label ? t('teacherScript.thought', { n: g.index + 1, label: g.label }) : t('teacherScript.opening')}>
            <ScriptRows rows={g.rows} statement={c.statement} />
          </Sub>
        ))}
      </Moment>

      {s.session.card && (
        <section className="rounded-3xl bg-amber-50 p-5 ring-1 ring-amber-200" data-teacher-card>
          <p className="font-inter text-xs font-bold text-amber-800">{t('teacherScript.toolCard')}</p>
          <p className="mt-1 flex items-center gap-2 font-space text-lg font-black text-slate-900"><Wrench size={18} className="text-amber-700" aria-hidden="true" /><M>{s.session.card.title}</M></p>
          <p className="mt-1 font-inter text-sm leading-7 text-slate-800"><M>{s.session.card.text}</M></p>
        </section>
      )}
    </div>
  );
}
