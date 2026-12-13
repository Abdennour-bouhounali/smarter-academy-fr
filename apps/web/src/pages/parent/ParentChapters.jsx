import { useContext, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { fetchChildReadiness } from '../../services/familyService';
import { FOLDED_STATES, STATE_DOT, groupUnits } from '../../features/family/readiness';
import ParentProgress from '../../features/compass/progress/ParentProgress';
import CardLine from '../../features/family/share/CardLine';

function UnitRow({ unit }) {
  const row = (
    <>
      <span aria-hidden="true" className={`h-3.5 w-3.5 flex-shrink-0 rounded-full border-2 ${STATE_DOT[unit.state]}`} />
      <span className="min-w-0 flex-1 text-[14.5px]">{unit.title}</span>
    </>
  );
  // Un chapitre sans leçon sur la plateforme n'a pas de page : rien à y lire.
  if (unit.state === 'coming') return <li className="flex min-h-[48px] items-center gap-3 px-1 text-slate-500">{row}</li>;
  return (
    <li>
      <Link to={`/parent/chapitres/${unit.code}`} className="flex min-h-[48px] items-center gap-3 rounded-lg px-1 hover:bg-slate-50" data-unit={unit.code}>
        {row}
        <span aria-hidden="true" className="text-slate-400">›</span>
      </Link>
    </li>
  );
}

/**
 * « Chapitres » (maquette, écran 8 ; PARENT_SPACE.md §4ter) : rangés par ce qui demande l'attention du parent. Un
 * chapitre que la classe n'a pas atteint n'est jamais montré comme une faiblesse : ce groupe est replié.
 */
export default function ParentChapters() {
  const { t } = useTranslation('family');
  useDocumentMeta(t('meta.parentChapters'));
  const { token } = useContext(AuthContext);
  const { child, children, loadError } = useOutletContext();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const childId = child?.id ?? null;

  useEffect(() => {
    if (childId === null) return undefined;
    let alive = true;
    fetchChildReadiness(token, childId)
      .then((d) => alive && setData({ childId, readiness: d.readiness }))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [token, childId]);

  if (loadError || error) return <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{loadError || error}</p>;
  if (children && !child) return <p className="rounded-2xl border border-[#E1E4F2] bg-white p-4 text-sm text-slate-600">{t('space.chapters.empty')}</p>;
  if (!data || data.childId !== childId) return <div className="h-64" />;

  const groups = groupUnits(data.readiness.units);

  return (
    <div className="space-y-3.5 lg:space-y-5" data-parent-chapters>
      <h1 className="font-space text-[22px] font-bold leading-tight lg:text-[28px]">{t('space.chapters.title')}</h1>
      {/* the before / after since the first diagnostic: here, beside the chapters it names */}
      <ParentProgress progress={data.readiness.progress} />
      {groups.length === 0 && <p className="rounded-2xl border border-[#E1E4F2] bg-white p-4 text-sm text-slate-600">{t('space.chapters.empty')}</p>}
      {groups.map(({ state, units }) =>
        FOLDED_STATES.includes(state) ? (
          <details key={state} className="rounded-2xl border border-[#E1E4F2] bg-white px-3 py-1 lg:px-5" data-group={state}>
            <summary className="flex min-h-[48px] cursor-pointer items-center justify-between text-[14px] font-bold text-slate-600">
              {t(`space.chapters.group.${state}`)}
              <span className="font-normal text-slate-500">{units.length}</span>
            </summary>
            <ul className="pb-1 lg:grid lg:grid-cols-2 lg:gap-x-8">{units.map((u) => <UnitRow key={u.code} unit={u} />)}</ul>
          </details>
        ) : (
          <section key={state} className="rounded-2xl border border-[#E1E4F2] bg-white px-3 pb-1 pt-3 lg:px-5 lg:pt-4" data-group={state}>
            <h2 className="px-1 text-[10.5px] font-extrabold uppercase tracking-[0.09em] text-slate-500">{t(`space.chapters.group.${state}`)}</h2>
            <ul className="lg:grid lg:grid-cols-2 lg:gap-x-8">{units.map((u) => <UnitRow key={u.code} unit={u} />)}</ul>
          </section>
        ),
      )}
      {/* the result card she can send, only when there is good news to show (features/family/share) */}
      <CardLine child={child} readiness={data.readiness} />
      {/* ONE quiet link: each question asked and its result (mockup boussole-jeu.html, tab 10) */}
      <p className="pt-1 text-center">
        <Link to="/parent/questions" className="text-sm text-slate-500 underline underline-offset-2" data-parent-detail-link>
          {t('space.chapters.detail')}
        </Link>
      </p>
    </div>
  );
}
