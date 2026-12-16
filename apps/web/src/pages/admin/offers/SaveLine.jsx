import { useTranslation } from 'react-i18next';
import { btnPrimary } from '../adminUi';

export default function SaveLine({ state, children = null }) {
  const { t } = useTranslation('admin');
  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
      <button type="submit" className={btnPrimary} disabled={state?.busy} data-offer-save>{state?.busy ? t('common.busy') : t('common.save')}</button>
      {state?.error && <p role="alert" className="font-inter text-sm text-rose-700">{state.error}</p>}
      {state?.saved && <p role="status" className="font-inter text-sm text-emerald-700">{t('offers.saved')}</p>}
      {children}
    </div>
  );
}
