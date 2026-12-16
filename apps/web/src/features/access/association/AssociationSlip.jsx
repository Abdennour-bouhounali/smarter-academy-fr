import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { longDay as longDate } from '../../../utils/longDay';

/**
 * La FICHE de l'association, format A5, dessinée en DOM : le code en grand, trois gestes, aucun prix. Elle se lit à
 * l'écran (aperçu) et s'imprime telle quelle : à l'impression, seule la copie posée dans `body` par `PrintSlip`
 * apparaît (`@media print`), sur une page A5.
 */
export function AssociationSlip({ code }) {
  const { t } = useTranslation('association');
  const steps = [t('slip.step1'), t('slip.step2'), t('slip.step3')];
  return (
    <article
      data-association-slip
      className="flex aspect-[148/210] w-full max-w-[420px] flex-col overflow-hidden rounded-2xl border border-[#E1E4F2] bg-white font-inter text-[#0B1B3F] print:max-w-none print:rounded-none print:border-0"
    >
      <header className="px-6 pb-5 pt-5 print:px-12 print:pb-7 print:pt-8" style={{ background: 'linear-gradient(170deg, #E6E1FB 0%, #F3E6F4 55%, #FDEADD 100%)' }}>
        <div className="flex items-center gap-2">
          <img src="/brand/mark-color.svg" width="200" height="200" alt="" className="h-6 w-6 print:h-9 print:w-9" />
          <span className="font-space text-sm font-bold text-[#0B2A6F] print:text-[20px]">Smarter <span className="font-medium text-nav-accent">Academy</span></span>
        </div>
        <p className="mt-4 font-space text-[20px] font-bold leading-tight print:mt-5 print:text-[28px]">{t('slip.offered', { association: code.associationName })}</p>
        <p className="mt-1 text-[12.5px] text-slate-600 print:mt-2 print:text-[16px]">{t('slip.lead', { date: longDate(code.accessUntil) })}</p>
      </header>
      <div className="flex flex-1 flex-col gap-4 px-6 py-5 print:gap-7 print:px-12 print:py-8">
        <div className="rounded-xl bg-[#ECEBFE] px-3 py-3 text-center print:rounded-2xl print:py-5">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500 print:text-[13px]">{t('slip.codeLabel')}</p>
          <p data-slip-code className="mt-1 whitespace-nowrap font-mono text-[24px] font-extrabold tracking-[0.08em] text-[#0B2A6F] print:mt-1 print:text-[44px]">{code.code}</p>
        </div>
        <div>
          <p className="mb-2 text-[10.5px] font-extrabold uppercase tracking-[0.09em] text-slate-500 print:mb-4 print:text-[13px]">{t('slip.stepsTitle')}</p>
          <ol className="grid gap-2.5 print:gap-4">
            {steps.map((step, i) => (
              <li key={step} className="grid grid-cols-[26px_1fr] items-start gap-2 text-[13px] leading-snug print:grid-cols-[36px_1fr] print:gap-4 print:text-[17px]">
                <span aria-hidden="true" className="grid h-[26px] w-[26px] place-items-center rounded-full bg-nav-accent font-space text-[13px] font-bold text-white print:h-[36px] print:w-[36px] print:text-[17px]">{i + 1}</span>
                <span className="pt-0.5 print:pt-1.5">{step}</span>
              </li>
            ))}
          </ol>
        </div>
        <p className="mt-auto border-t border-[#EEF0F8] pt-3 text-center text-[11px] text-slate-500 print:pt-5 print:text-[14px]">
          {t('slip.footer', { date: longDate(code.redeemUntil) })}
        </p>
      </div>
    </article>
  );
}

const PRINT_CSS = `
@media print {
  @page { size: A5 portrait; margin: 0; }
  body > *:not([data-association-print]) { display: none !important; }
  [data-association-print] { display: block !important; width: 148mm; height: 210mm; }
  [data-association-print] [data-association-slip] { width: 148mm; height: 210mm; max-width: none; aspect-ratio: auto; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
@media screen { [data-association-print] { display: none; } }
`;

/** La copie imprimable, posée directement dans `body` le temps où une fiche est ouverte. */
export function PrintSlip({ code }) {
  useEffect(() => {
    const style = document.createElement('style');
    style.setAttribute('data-association-print-style', '');
    style.textContent = PRINT_CSS;
    document.head.appendChild(style);
    return () => style.remove();
  }, []);
  return createPortal(
    <div data-association-print>
      <AssociationSlip code={code} />
    </div>,
    document.body,
  );
}
