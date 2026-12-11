import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import RunnerTex from './RunnerTex';

const PER_PAGE = 2;

/**
 * « Les rails de Zéro », le bilan : chaque porte ratée — la question, SON choix et ce qui ne va pas avec lui, jamais la
 * bonne réponse (règle du propriétaire). Une porte évitée dit seulement qu'il n'a pas choisi. Deux par page : rien ne
 * défile.
 */
export default function RunnerMisses({ misses }) {
  const { t } = useTranslation('madar');
  const [page, setPage] = useState(0);
  if (!misses?.length) return null;
  const pages = Math.ceil(misses.length / PER_PAGE);
  const arrow = 'mg-btn mg-btn--sm !h-8 !min-h-0 !w-9 !px-0';
  return (
    <section className="mg-tile mt-2 !block px-3 py-2" data-runner-misses={misses.length}>
      <div className="flex h-8 items-center justify-between">
        <h3 className="m-0 text-[14px] font-black text-[#16203d]">{t('odd.results.misses')}</h3>
        {pages > 1 && (
          <span className="flex items-center gap-2">
            <button type="button" className={arrow} onClick={() => setPage((p) => p - 1)} disabled={page === 0} aria-label={t('odd.results.morePrev')}><ChevronLeft size={18} strokeWidth={3} aria-hidden="true" /></button>
            <span className="mg-num text-[13px] font-black text-[#5c6689]" dir="ltr">{page + 1}{'\u00a0/\u00a0'}{pages}</span>
            <button type="button" className={arrow} onClick={() => setPage((p) => p + 1)} disabled={page === pages - 1} aria-label={t('odd.results.moreNext')}><ChevronRight size={18} strokeWidth={3} aria-hidden="true" /></button>
          </span>
        )}
      </div>
      <ul className="m-0 mt-1 list-none space-y-1.5 p-0" style={{ minHeight: pages > 1 ? 106 : undefined }}>
        {misses.slice(page * PER_PAGE, (page + 1) * PER_PAGE).map((m) => (
          <li key={m.q.i} className="text-[14px] font-bold leading-tight text-[#5c6689]" data-runner-miss={m.lane === null ? 'ignored' : 'wrong'}>
            <span className="flex items-center gap-2">
              <RunnerTex tokens={m.q.rule} className="text-[16px] text-[#16203d]" />
              {m.lane !== null && (
                <span className="rounded-lg border-2 border-solid border-[#e86fa3] bg-[#fde4ee] px-2 py-0.5">
                  <RunnerTex tokens={m.q.values[m.lane].tokens} className="text-[15px] text-[#16203d]" />
                </span>
              )}
            </span>
            <span className="mt-0.5 block min-h-[20px] text-[#b02e6c]">
              {m.lane === null ? t('odd.results.noChoice') : <>{t('odd.hud.wrong')} <RunnerTex tokens={m.why} className="text-[15px] text-[#16203d]" /></>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
