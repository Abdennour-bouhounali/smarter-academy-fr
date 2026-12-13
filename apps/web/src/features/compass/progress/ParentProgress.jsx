/**
 * « Depuis le point de départ (12 décembre) : 0 prêt → 4 prêts » — the parent's proof (PARENT_SPACE.md, « Chapitres »;
 * mockup boussole-jeu.html tab 9). Phone first, calm: the counts in words, then each chapter that moved in one line. A
 * chapter that went down is amber, always listed, and always says it is in his plan. Nothing at all while `progress` is null or nothing
 * moved.
 */
import { useTranslation } from 'react-i18next';
import { STATE_DOT } from '../../family/readiness';
import { dayMonth, hasProgress, movedUnits } from './progressModel';

const SHOWN = 5;

export default function ParentProgress({ progress }) {
  const { t } = useTranslation('family');
  if (!hasProgress(progress)) return null;
  // every chapter to take up again is always shown (with its plan); the steps up fill the rest, five lines in all
  const all = movedUnits(progress);
  const work = all.filter((u) => u.way !== 'up');
  const ups = all.filter((u) => u.way === 'up');
  const shownUps = ups.slice(0, Math.max(0, SHOWN - work.length));
  const moved = [...shownUps, ...work];
  const hidden = ups.length - shownUps.length;
  const { first, last } = progress;
  return (
    <section className="rounded-2xl border border-[#E1E4F2] bg-white p-4 lg:p-6" data-parent-progress>
      <h2 className="text-[10.5px] font-extrabold uppercase tracking-[0.09em] text-slate-500">
        {t('compassProgress.title', { date: dayMonth(first.date) })}
      </h2>
      <p className="mt-1.5 font-space text-[17px] font-bold leading-snug" data-progress-ready={`${first.ready}-${last.ready}`}>
        {t('compassProgress.ready', { count: first.ready })} → <span className="text-emerald-700">{t('compassProgress.ready', { count: last.ready })}</span>
      </p>
      <p className="text-[14px] text-slate-600">
        {t('compassProgress.almost', { count: first.almost })} → {t('compassProgress.almost', { count: last.almost })}
      </p>
      <ul className="mt-2.5 grid gap-1.5 border-t border-slate-100 pt-2.5 lg:grid-cols-2 lg:gap-x-8">
        {moved.map((u) => (
          <li key={u.code} className="flex items-start gap-2.5 text-[14.5px]" data-moved={u.code} data-way={u.way}>
            <span aria-hidden="true" className={`mt-[3px] h-3.5 w-3.5 flex-shrink-0 rounded-full border-2 ${STATE_DOT[u.way === 'up' ? u.to : 'to_work']}`} />
            <span className="min-w-0">
              {u.way === 'up'
                ? t('compassProgress.up', { title: u.title, state: t(`compassProgress.state.${u.to}`) })
                : t(`compassProgress.${u.way}`, { title: u.title })}
            </span>
          </li>
        ))}
        {hidden > 0 && <li className="text-[13.5px] text-slate-500">{t('compassProgress.more', { count: hidden })}</li>}
      </ul>
    </section>
  );
}
