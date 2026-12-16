import { useCallback, useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Printer, Plus, Ban } from 'lucide-react';
import { AdminPage, AdminSection, AdminCard, ErrorBox, Loading, btnPrimary, btnSecondary, btnDanger, input, label } from '../../../pages/admin/adminUi';
import Modal from '../../../components/admin/ui/Modal';
import { useAdminResource } from '../../../hooks/useAdminResource';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { AuthContext } from '../../../context/AuthContext';
import { AssociationSlip, PrintSlip } from './AssociationSlip';
import { longDay as longDate } from '../../../utils/longDay';
import { createAssociationCode, fetchAssociationCode, fetchAssociationCodes, stopAssociationCode } from './associationService';

const STATE_TONE = {
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  full: 'bg-amber-50 text-amber-800 border-amber-200',
  expired: 'bg-slate-100 text-slate-600 border-slate-200',
  stopped: 'bg-slate-100 text-slate-600 border-slate-200',
};

const STATE_LABEL = {
  active: 'admin.state.active',
  full: 'admin.state.full',
  expired: 'admin.state.expired',
  stopped: 'admin.state.stopped',
};

/** Le dernier jour d'une saisie par défaut : trois mois devant (une rentrée de janvier, une de printemps). */
function inThreeMonths() {
  const d = new Date();
  d.setMonth(d.getMonth() + 3);
  return d.toISOString().slice(0, 10);
}

/**
 * /admin/codes-association — « A free code for an association's children » : créer un code (nom, places, date limite
 * de saisie, accès offert jusqu'à…), suivre les places prises, arrêter, imprimer la fiche A5 de l'association.
 */
export default function AdminAssociationCodes() {
  const { t } = useTranslation('association');
  useDocumentMeta(t('admin.meta'));
  const { token } = useContext(AuthContext);

  const loader = useCallback((authToken) => fetchAssociationCodes(authToken), []);
  const { data, loading, error, reload } = useAdminResource(loader, [loader]);
  const codes = data?.codes ?? [];

  const [form, setForm] = useState({ associationName: '', seats: '20', redeemUntil: inThreeMonths(), accessUntil: '' });
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [slip, setSlip] = useState(null);
  const accessUntil = form.accessUntil || data?.defaultAccessUntil || '';

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setFormError(null);
    try {
      const res = await createAssociationCode(token, {
        associationName: form.associationName.trim(),
        seats: Number(form.seats),
        redeemUntil: form.redeemUntil,
        accessUntil: accessUntil || null,
      });
      setNotice(t('admin.created', { name: res.code.associationName }));
      setForm((f) => ({ ...f, associationName: '' }));
      setSlip(res.code);
      reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const openSlip = async (row) => {
    try {
      const res = await fetchAssociationCode(token, row.id);
      setSlip(res.code);
    } catch (err) {
      setNotice(err.message);
    }
  };

  const stop = async (row) => {
    if (!window.confirm(t('admin.stopConfirm', { name: row.associationName }))) return;
    try {
      await stopAssociationCode(token, row.id);
      reload();
    } catch (err) {
      setNotice(err.message);
    }
  };

  return (
    <AdminPage eyebrow={t('admin.eyebrow')} title={t('admin.title')} subtitle={t('admin.subtitle')}>
      <div className="grid gap-6">
        <AdminCard title={t('admin.newTitle')}>
          <form onSubmit={submit} className="grid items-start gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)_auto]" data-association-form>
            <label className="block">
              <span className={label}>{t('admin.name')}</span>
              <input className={input} required maxLength={120} value={form.associationName} onChange={set('associationName')} data-field="name" />
            </label>
            <label className="block">
              <span className={label}>{t('admin.seats')}</span>
              <input className={input} type="number" inputMode="numeric" min={1} max={5000} required value={form.seats} onChange={set('seats')} data-field="seats" />
            </label>
            <label className="block">
              <span className={label}>{t('admin.redeemUntil')}</span>
              <input className={input} type="date" required value={form.redeemUntil} onChange={set('redeemUntil')} data-field="redeemUntil" />
            </label>
            <label className="block">
              <span className={label}>{t('admin.accessUntil')}</span>
              <input className={input} type="date" value={accessUntil} onChange={set('accessUntil')} data-field="accessUntil" />
              <span className="mt-1 block text-xs text-slate-500">{t('admin.accessUntilHint')}</span>
            </label>
            <button type="submit" className={`${btnPrimary} whitespace-nowrap lg:mt-[22px]`} disabled={busy}>
              <Plus size={16} aria-hidden="true" /> {busy ? t('admin.creating') : t('admin.create')}
            </button>
            {formError && <p role="alert" className="rounded-xl bg-rose-50 p-2.5 text-sm text-rose-700 lg:col-span-5">{formError}</p>}
          </form>
        </AdminCard>

        <AdminSection title={t('admin.listTitle')} className="min-w-0">
          {notice && <p role="status" className="mb-3 rounded-xl bg-violet-50 p-2.5 text-sm text-violet-800">{notice}</p>}
          {loading && !data ? (
            <Loading rows={3} />
          ) : error ? (
            <ErrorBox message={error} onRetry={reload} />
          ) : codes.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">{t('admin.empty')}</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-left font-inter text-[13px]" data-association-table>
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5">{t('admin.col.association')}</th>
                    <th className="px-3 py-2.5">{t('admin.col.seats')}</th>
                    <th className="px-3 py-2.5">{t('admin.col.redeemUntil')}</th>
                    <th className="px-3 py-2.5">{t('admin.col.accessUntil')}</th>
                    <th className="px-3 py-2.5">{t('admin.col.state')}</th>
                    <th className="px-3 py-2.5 text-right">{t('admin.col.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {codes.map((row) => (
                    <tr key={row.id} className="border-t border-slate-100" data-association-row={row.id}>
                      <td className="px-3 py-2.5">
                        <span className="block font-semibold text-slate-900">{row.associationName}</span>
                        <span className="font-mono text-xs text-slate-400">…{row.hint}</span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 tabular-nums">{t('admin.seatsValue', { used: row.seatsUsed, total: row.seats })}</td>
                      <td className="whitespace-nowrap px-3 py-2.5">{longDate(row.redeemUntil)}</td>
                      <td className="whitespace-nowrap px-3 py-2.5">{longDate(row.accessUntil)}</td>
                      <td className="px-3 py-2.5">
                        <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${STATE_TONE[row.state] ?? STATE_TONE.stopped}`} data-state={row.state}>
                          {t(STATE_LABEL[row.state] ?? 'admin.state.stopped')}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex justify-end gap-2">
                          <button type="button" className={`${btnSecondary} whitespace-nowrap !px-3 !py-1.5 text-xs`} onClick={() => openSlip(row)} data-action="slip">
                            <Printer size={15} aria-hidden="true" /> {t('admin.slip')}
                          </button>
                          {row.status !== 'stopped' && (
                            <button type="button" className={`${btnDanger} whitespace-nowrap`} onClick={() => stop(row)} data-action="stop">
                              <Ban size={14} aria-hidden="true" /> {t('admin.stop')}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AdminSection>
      </div>

      <Modal
        open={slip !== null}
        onClose={() => setSlip(null)}
        title={t('admin.slipPreview')}
        closeLabel={t('admin.close')}
        footer={
          <button type="button" className={btnPrimary} onClick={() => window.print()} data-action="print">
            <Printer size={16} aria-hidden="true" /> {t('admin.print')}
          </button>
        }
      >
        {slip && (
          <div className="mx-auto w-full max-w-[340px]">
            <AssociationSlip code={slip} />
          </div>
        )}
      </Modal>
      {slip && <PrintSlip code={slip} />}
    </AdminPage>
  );
}
