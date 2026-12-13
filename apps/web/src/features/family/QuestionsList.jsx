import { useTranslation } from 'react-i18next';
import QuestionText from '../plan/QuestionText';
import { LOCALE } from '../../locale.js';

const CHIP = {
  ok: 'bg-[#d9f5e5] text-[#17663d]',
  retry: 'bg-[#fff3cf] text-[#7a5200]',
  unsure: 'bg-[#eef0f7] text-slate-600',
};

/**
 * « Voir le détail » — each question asked to the child and its result (réussi, à revoir, pas sûr), the latest check
 * first. NEVER what the child wrote: the server does not send it. One body for the parent's account (ParentQuestions),
 * the private link and the student's « Ce que voit ton parent ».
 */
export default function QuestionsList({ name, checks }) {
  const { t } = useTranslation('family');
  const sorted = [...checks].sort((a, b) => String(b.finishedAt ?? '').localeCompare(String(a.finishedAt ?? '')));
  const day = (iso) => (iso ? new Date(iso).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long' }) : '');

  return (
    <div className="space-y-3.5 lg:space-y-5" data-parent-questions>
      <h1 className="font-space text-[22px] font-bold leading-tight">{t('space.questions.title')}</h1>
      <p className="text-[14.5px] text-slate-700" data-parent-questions-lead>
        {t('space.questions.lead', { name })}
      </p>
      {sorted.length === 0 && <p className="rounded-2xl border border-[#E1E4F2] bg-white p-4 text-sm text-slate-600">{t('space.questions.none')}</p>}
      {sorted.map((c) => (
        <section key={c.uuid} className="rounded-2xl border border-[#E1E4F2] bg-white px-3 pb-1 pt-3" data-parent-check={c.kind}>
          <h2 className="px-1 text-[10.5px] font-extrabold uppercase tracking-[0.09em] text-slate-500">
            {t(c.kind === 'point' ? 'space.questions.point' : 'space.questions.check', { date: day(c.finishedAt) })}
          </h2>
          <ul>
            {(c.answers ?? []).map((a, k) => (
              <li key={k} className="flex gap-3 border-b border-slate-100 py-2.5 last:border-0" data-parent-answer={a.result}>
                <span className={`mt-0.5 w-[74px] flex-none self-start rounded-md py-0.5 text-center text-[12px] font-bold ${CHIP[a.result] ?? CHIP.unsure}`}>
                  {t(`space.questions.result.${CHIP[a.result] ? a.result : 'unsure'}`)}
                </span>
                <span className="min-w-0 flex-1 text-[14px] leading-snug">
                  {a.unit?.title && <span className="block text-[12px] font-bold text-slate-500">{a.unit.title}</span>}
                  <QuestionText content={a.content} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
