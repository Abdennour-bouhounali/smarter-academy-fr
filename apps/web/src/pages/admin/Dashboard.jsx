import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Activity, BookOpen, CircleCheckBig, CreditCard, TriangleAlert } from 'lucide-react';
import StatTile from '../../components/common/StatTile';
import StatusBadge from '../../components/admin/ui/StatusBadge';
import { ArrowForward } from '../../components/common/DirectionalIcons';
import { useAdminResource } from '../../hooks/useAdminResource';
import { fetchDashboard } from '../../services/admin/dashboardService';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { AdminPage, AdminSection, AdminCard, Loading, ErrorBox, Num, formatDate } from './adminUi';
import { fetchRegistration } from '../../services/admin/registrationService';
import { fetchPaymentsSwitch } from '../../services/admin/paymentsSwitchService';
import { fetchManagedAccounts } from '../../services/admin/managedAccountsService';
import { fetchUsage } from '../../services/admin/usageService';
import { TopContents, UsageFigures } from './usage/UsageOverview';
import { DailyChart } from './usage/usageUi';

/**
 * La phrase d'une alerte, écrite ICI et non par le serveur.
 *
 * Le serveur envoie un `kind` et des `params` ; la phrase est arabe et vient
 * du catalogue. Il renvoie aussi un `label` français, gardé comme FILET : si
 * un jour il invente un `kind` que cette version ne connaît pas, mieux vaut
 * une phrase française qu'une ligne vide. Voir DashboardService::alerts().
 */
function useAlertLabel() {
  const { t } = useTranslation('admin');

  return (alert) => {
    const key = `dashboard.alerts.${alert.kind}`;
    if (!alert.kind || !alert.params) return alert.label;

    // « où » se dit de deux façons : l'exercice quand on le connaît, sinon la
    // vedette du module. Le serveur donne les deux ; la phrase se compose ici.
    // `count` est ce sur quoi i18next choisit la forme du pluriel. Chaque
    // alerte compte quelque chose de différent : le nombre de bulletins pour
    // les unes, le nombre de réponses pour « faible réussite ».
    const params = { ...alert.params };
    if (alert.kind === 'low_success_exercise') params.count = alert.params.total;
    if (alert.kind === 'repeated_reports') {
      params.where = alert.params.exerciseCode
        ? t('dashboard.alerts.whereExercise', { code: alert.params.exerciseCode })
        : (alert.params.moduleNumber != null
          ? t('dashboard.alerts.whereModule', { number: alert.params.moduleNumber })
          : t('dashboard.alerts.whereModuleUnknown'));
    }

    const text = t(key, params);
    // i18next rend la CLÉ quand elle manque : on retombe alors sur le filet.
    return text === key ? alert.label : text;
  };
}

/** La fenêtre de l'accueil : la semaine, comparée à la précédente. */
const WEEK = 7;
const fetchWeek = (token) => fetchUsage(token, 'overview', WEEK);

/** L'état des trois interrupteurs. Un état illisible est dit inconnu, jamais « fermé ». */
const fetchSwitches = async (token) => {
  const [registration, payments, managedAccounts] = await Promise.allSettled([
    fetchRegistration(token), fetchPaymentsSwitch(token), fetchManagedAccounts(token),
  ]);
  return { registration, payments, managedAccounts };
};

/**
 * L'accueil du panneau — « Tableau de bord » (ADMIN_PANEL_ARCHITECTURE.md §5). Il répond à trois questions, dans cet
 * ordre : qu'est-ce qui attend une décision ; les élèves viennent-ils, et pour quoi ; qu'est-ce qui vient de se passer.
 * Le détail de chaque sujet est dans son espace ; les interrupteurs sont dans « Réglages », l'accueil dit leur état.
 *
 * Tout vient du serveur : ce que l'API ne mesure pas n'apparaît pas.
 */
export default function AdminDashboard() {
  const { t } = useTranslation('admin');
  useDocumentMeta(t('dashboard.metaTitle'));

  const { data, loading, error, reload } = useAdminResource(fetchDashboard);
  const week = useAdminResource(fetchWeek);
  const switches = useAdminResource(fetchSwitches);

  return (
    <AdminPage title={t('dashboard.title')} subtitle={t('dashboard.subtitle')}>
      <div className="space-y-7">
        {loading && <Loading label={t('dashboard.loading')} />}
        {error && <ErrorBox message={error} onRetry={reload} />}
        {data && <Alerts alerts={data.alerts} />}

        <AdminSection title={t('dashboard.weekTitle')} actions={<More to="/admin/usage">{t('dashboard.allUsage')}</More>}>
          {week.loading && <Loading />}
          {week.error && <ErrorBox message={week.error} onRetry={week.reload} />}
          {week.data && (
            <div className="space-y-4">
              <UsageFigures data={week.data} />
              <div className="grid items-start gap-4 lg:grid-cols-2 [&>*]:min-w-0">
                <DailyChart daily={week.data.daily} />
                <TopContents rows={week.data.top.slice(0, 5)} days={WEEK} />
              </div>
            </div>
          )}
        </AdminSection>

        {switches.data && <Switches states={switches.data} />}
        {data && <Totals kpis={data.kpis} />}
        {data && <Recent recent={data.recent} />}
      </div>
    </AdminPage>
  );
}

function More({ to, children }) {
  return (
    <Link to={to} className="inline-flex items-center gap-1 font-inter text-sm font-semibold text-violet-700 hover:underline">
      {children} <ArrowForward size={14} />
    </Link>
  );
}

/** Ce qui attend une décision. Rien : une ligne, pas un grand cadre vide. */
function Alerts({ alerts }) {
  const { t } = useTranslation('admin');
  const alertLabel = useAlertLabel();
  return (
    <AdminSection title={t('dashboard.alertsTitle')}>
      {alerts.length === 0 ? (
        <p className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 font-inter text-sm text-slate-600">
          <CircleCheckBig size={17} className="shrink-0 text-emerald-600" /> {t('dashboard.noAlertsTitle')}
        </p>
      ) : (
        <ul className="space-y-2">
          {alerts.map((alert, index) => (
            <li key={`${alert.kind}-${index}`}>
              <Link
                to={alert.link}
                className={`flex items-start gap-3 rounded-xl border p-3 transition-colors ${
                  alert.severity === 'critical'
                    ? 'border-rose-200 bg-rose-50 hover:bg-rose-100'
                    : 'border-amber-200 bg-amber-50 hover:bg-amber-100'
                }`}
              >
                <TriangleAlert
                  size={17}
                  className={alert.severity === 'critical' ? 'mt-0.5 text-rose-600' : 'mt-0.5 text-amber-600'}
                />
                <span className={`font-inter text-sm ${alert.severity === 'critical' ? 'text-rose-900' : 'text-amber-900'}`}>
                  {alertLabel(alert)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AdminSection>
  );
}

function Switches({ states }) {
  const { t } = useTranslation('admin');
  return (
    <AdminSection title={t('dashboard.switchesTitle')} actions={<More to="/admin/reglages">{t('dashboard.change')}</More>}>
      <ul className="grid gap-3 lg:grid-cols-3">
        {Object.entries(states).map(([key, result]) => {
          const open = result.status === 'fulfilled' ? Boolean(result.value?.open) : null;
          return (
            <li key={key} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3" data-admin-switch={key}>
              <span className="min-w-0 truncate font-inter text-sm text-slate-700">{t(`dashboard.switch.${key}`)}</span>
              <span className={`shrink-0 rounded-full px-2.5 py-0.5 font-inter text-xs font-semibold ${open ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                {open === null ? t('common.unknown') : t(open ? 'dashboard.switchOpen' : 'dashboard.switchClosed')}
              </span>
            </li>
          );
        })}
      </ul>
    </AdminSection>
  );
}

function Totals({ kpis }) {
  const { t } = useTranslation('admin');
  return (
    <AdminSection title={t('dashboard.kpisTitle')}>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile icon={Activity} value={kpis.newRegistrations7d} label={t('dashboard.newRegistrations')} accent="bg-violet-50 text-violet-600" hint={t('dashboard.studentsHint', { count: kpis.totalStudents })} />
        <StatTile icon={CircleCheckBig} value={kpis.questionsAnswered} label={t('dashboard.questionsAnswered')} accent="bg-blue-50 text-blue-600" hint={t('dashboard.attemptsHint', { count: kpis.exerciseAttempts })} />
        <StatTile icon={BookOpen} value={kpis.publishedLessons} label={t('dashboard.publishedLessons')} accent="bg-emerald-50 text-emerald-600" hint={t('dashboard.lessonsHint', { hidden: kpis.hiddenLessons, draft: kpis.draftLessons })} />
        <StatTile icon={CreditCard} value={kpis.activeSubscriptions} label={t('dashboard.activeSubscriptions')} accent="bg-amber-50 text-amber-600" hint={t('dashboard.expiredHint', { count: kpis.expiredSubscriptions })} />
      </div>
    </AdminSection>
  );
}

function Recent({ recent }) {
  const { t } = useTranslation('admin');
  // `[&>*]:min-w-0` : un titre long se tronque au lieu d'élargir la page.
  return (
    <section className="grid items-start gap-5 lg:grid-cols-2 [&>*]:min-w-0">
      <RecentCard title={t('dashboard.recentReports')} empty={t('dashboard.recentReportsEmpty')}>
        {recent.reports.slice(0, 5).map((report) => (
          <li key={report.id} className="flex items-center justify-between gap-3 py-2">
            <Link to={`/admin/signalements/${report.id}`} className="min-w-0 flex-1 hover:underline">
              <p className="truncate font-inter text-xs font-semibold text-slate-800">
                {report.lesson?.title ?? report.lesson_code ?? t('dashboard.unknownContent')}
              </p>
              <p className="truncate font-inter text-xs text-slate-500">{report.note || t('dashboard.noMessage')}</p>
            </Link>
            <StatusBadge status={report.status} />
          </li>
        ))}
      </RecentCard>

      <RecentCard title={t('dashboard.recentRegistrations')} empty={t('dashboard.recentRegistrationsEmpty')}>
        {recent.registrations.slice(0, 5).map((student) => (
          <li key={student.id} className="flex items-center justify-between gap-3 py-2">
            <Link to={`/admin/eleves/${student.id}`} className="min-w-0 flex-1 hover:underline">
              {/* Le courriel est une identité TECHNIQUE : LTR, toujours. */}
              <p className="truncate font-inter text-xs font-semibold text-slate-800" dir="ltr">{student.email}</p>
              <p className="font-inter text-xs text-slate-500">{student.grade ?? t('dashboard.noGrade')}</p>
            </Link>
            <span className="shrink-0 font-inter text-xs text-slate-400">
              <Num>{formatDate(student.created_at, { withTime: true })}</Num>
            </span>
          </li>
        ))}
      </RecentCard>

      <RecentCard title={t('dashboard.recentContentChanges')} empty={t('dashboard.recentContentChangesEmpty')}>
        {recent.contentChanges.slice(0, 5).map((log) => (
          <li key={log.id} className="flex items-center justify-between gap-3 py-2">
            {/* `action` et `entity_type` sont des identifiants TECHNIQUES
                du journal (lesson.published, chapter…) : ils restent tels
                quels, isolés en LTR, comme PGCD ou CSV ailleurs. */}
            <span className="min-w-0 flex-1 truncate font-inter text-xs text-slate-700" dir="ltr">
              {log.action} · {log.entity_type} #{log.entity_id}
            </span>
            <span className="shrink-0 font-inter text-xs text-slate-400">
              <Num>{formatDate(log.created_at, { withTime: true })}</Num>
            </span>
          </li>
        ))}
      </RecentCard>

      <RecentCard title={t('dashboard.recentCompletions')} empty={t('dashboard.recentCompletionsEmpty')}>
        {recent.completions.slice(0, 5).map((row) => (
          <li key={`${row.user_id}-${row.lesson_id}`} className="flex items-center justify-between gap-3 py-2">
            <span className="min-w-0 flex-1 truncate font-inter text-xs text-slate-700">
              {row.lesson?.title ?? '—'}
            </span>
            <span className="shrink-0 font-inter text-xs text-slate-400">
              <Num>{formatDate(row.completed_at, { withTime: true })}</Num>
            </span>
          </li>
        ))}
      </RecentCard>
    </section>
  );
}

function RecentCard({ title, empty, children }) {
  const items = React.Children.toArray(children);

  return (
    <AdminCard title={title}>
      {items.length === 0 ? (
        <p className="py-4 text-center font-inter text-xs text-slate-400">{empty}</p>
      ) : (
        <ul className="divide-y divide-slate-100">{items}</ul>
      )}
    </AdminCard>
  );
}
