import { useTranslation } from 'react-i18next';
import { Check, Hand, Keyboard, ListChecks, MousePointerClick, NotebookPen, Award } from 'lucide-react';
import MathText from '../../../lessons/common/components/MathText';

/**
 * The script's rows (scriptRows.js) as a READABLE DOCUMENT for the teacher — his page's look, not the student's game:
 * each sentence with who says it, each thing the student does in words, formulas typeset with MathText.
 */
const M = ({ children }) => <MathText>{String(children ?? '')}</MathText>;

function Who({ who }) {
  const { t } = useTranslation('thinking');
  const tone = who === 's' ? 'text-violet-800' : 'text-nav-accent';
  return <span className={`w-16 shrink-0 pt-0.5 font-space text-xs font-black uppercase tracking-wide ${tone}`}>{t(`teacherScript.who.${who === 's' ? 's' : 'z'}`)}</span>;
}

/** A sentence someone says, aligned on the speaker column. */
export function SaidLine({ line, prefix = null }) {
  if (!line) return null;
  return (
    <p className="flex gap-3 font-inter text-sm leading-7 text-slate-800">
      <Who who={line.who} />
      <span className="min-w-0 flex-1">{prefix && <span className="me-1.5 font-semibold text-slate-500">{prefix}</span>}<M>{line.text}</M></span>
    </p>
  );
}

function Student({ icon: Icon, label, children }) {
  const { t } = useTranslation('thinking');
  return (
    <div className="flex gap-3 rounded-2xl bg-sky-50/70 px-3 py-2.5 ring-1 ring-sky-100" data-teacher-script-student>
      <span className="w-16 shrink-0 pt-0.5 font-space text-xs font-black uppercase tracking-wide text-sky-900">{t('teacherScript.student')}</span>
      <div className="min-w-0 flex-1 space-y-1.5">
        <p className="flex items-center gap-1.5 font-inter text-sm font-bold text-sky-950"><Icon size={15} aria-hidden="true" /> <M>{label}</M></p>
        {children}
      </div>
    </div>
  );
}

function Row({ row, statement }) {
  const { t } = useTranslation('thinking');
  switch (row.kind) {
    case 'say':
      return <SaidLine line={row} />;
    case 'statement':
      return (
        <div className="rounded-2xl bg-white px-4 py-3 ring-1 ring-slate-300" data-teacher-script-statement>
          <p className="mb-1 font-inter text-xs font-bold text-slate-500">{t('teacherScript.statement')}</p>
          <div className="whitespace-pre-line font-inter text-base leading-8 text-slate-900"><M>{statement}</M></div>
        </div>
      );
    case 'search':
      return <p className="font-inter text-xs font-bold text-slate-500">{t('teacherScript.searchOpens')}</p>;
    case 'jot':
      return (
        <p className="flex items-center gap-2 ps-[76px] font-inter text-sm text-slate-700">
          <NotebookPen size={14} className="shrink-0 text-slate-400" aria-hidden="true" />
          <span className="text-xs font-semibold text-slate-500">{t('teacherScript.jot')}</span>
          <span className={row.tone === 'ok' ? 'font-semibold text-emerald-800' : ''}><M>{row.text}</M></span>
        </p>
      );
    case 'strike':
      return row.text ? (
        <p className="flex items-center gap-2 ps-[76px] font-inter text-sm text-slate-500">
          <span className="text-xs font-semibold">{t('teacherScript.strike')}</span>
          <span className="line-through"><M>{row.text}</M></span>
        </p>
      ) : null;
    case 'press':
      return <Student icon={MousePointerClick} label={t('teacherScript.does.press', { label: row.label })} />;
    case 'choose':
      return (
        <Student icon={ListChecks} label={t('teacherScript.does.choose')}>
          <ul className="space-y-1.5">
            {row.options.map((o, i) => (
              <li key={i} className={`rounded-xl px-3 py-1.5 ring-1 ${o.ok ? 'bg-emerald-50 ring-emerald-200' : 'bg-white ring-slate-200'}`} data-teacher-option={o.ok ? 'right' : 'wrong'}>
                <p className="flex items-start gap-1.5 font-inter text-sm text-slate-900">
                  {o.ok && <Check size={15} className="mt-1 shrink-0 text-emerald-700" aria-label={t('teacherScript.right')} />}
                  <span><M>{o.text}</M></span>
                </p>
                <SaidLine line={o.reply} />
              </li>
            ))}
          </ul>
          <p className="font-inter text-xs text-slate-500">{t('teacherScript.shuffled')}</p>
        </Student>
      );
    case 'type':
      return (
        <Student icon={Keyboard} label={t('teacherScript.does.type')}>
          <p className="font-inter text-sm text-slate-800"><M>{row.label}</M> <span className="ms-1 rounded-lg bg-emerald-50 px-2 py-0.5 font-bold text-emerald-800 ring-1 ring-emerald-200">{row.answer}</span></p>
          <SaidLine line={row.right} prefix={t('teacherScript.ifRight')} />
          {row.wrongs.map((w, i) => <SaidLine key={i} line={w.reply} prefix={t('teacherScript.ifValue', { value: w.is })} />)}
          <SaidLine line={row.wrong} prefix={t('teacherScript.ifWrong')} />
        </Student>
      );
    case 'act':
      return (
        <Student icon={Hand} label={t('teacherScript.does.act')}>
          {row.hint && <p className="font-inter text-sm text-slate-800"><M>{row.hint}</M></p>}
          {row.replies.length > 0 && (
            <ul className="space-y-1">
              {row.replies.map((r, i) => <li key={i}><SaidLine line={r} prefix={r.ok ? '✓' : null} /></li>)}
            </ul>
          )}
        </Student>
      );
    case 'rule':
      return (
        <div className="rounded-2xl bg-amber-50 px-4 py-3 ring-1 ring-amber-200" data-teacher-script-rule>
          <p className="font-inter text-xs font-bold text-amber-800">{t('teacherScript.rule')}</p>
          <p className="mt-0.5 font-space text-base font-black text-slate-900"><M>{row.title}</M></p>
          <ol className="mt-1.5 list-decimal space-y-1 ps-5 font-inter text-sm leading-7 text-slate-800">
            {row.items.map((it, i) => <li key={i}><M>{it}</M></li>)}
          </ol>
        </div>
      );
    case 'sheet':
      return (
        <div className="rounded-2xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200" data-teacher-script-sheet>
          <p className="font-inter text-xs font-bold text-slate-500">{t('teacherScript.sheet')} · <M>{row.title}</M></p>
          {row.statement && <p className="mt-1 font-inter text-sm leading-7 text-slate-900"><M>{row.statement}</M></p>}
          {row.questions.length > 0 && (
            <ol className="mt-1 list-decimal space-y-0.5 ps-5 font-inter text-sm leading-7 text-slate-800">
              {row.questions.map((q, i) => <li key={i}><M>{q}</M></li>)}
            </ol>
          )}
        </div>
      );
    case 'card':
      return <p className="flex items-center gap-2 font-inter text-sm font-bold text-amber-800"><Award size={16} aria-hidden="true" /> {t('teacherScript.cardWon')}</p>;
    default:
      return null;
  }
}

export default function ScriptRows({ rows, statement = '' }) {
  return (
    <div className="space-y-2.5" data-teacher-script-rows>
      {rows.map((row, i) => <Row key={i} row={row} statement={statement} />)}
    </div>
  );
}
