import { useContext, useEffect, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { fetchChildReadinessUnit } from '../../services/familyService';
import { STATE_CHIP } from '../../features/family/readiness';

/** Un parent n'a pas le temps d'une longue liste : trois points, puis combien il en reste. */
const SHOWN = 3;

function Block({ title, items, empty, mark, more }) {
  return (
    <section className="rounded-2xl border border-[#E1E4F2] bg-white p-4">
      <h2 className="mb-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.09em] text-slate-500">{title}</h2>
      {items.length === 0 ? (
        <p className="text-[14px] text-slate-600">{empty}</p>
      ) : (
        <ul className="grid gap-1.5 text-[14.5px]">
          {items.slice(0, SHOWN).map((p) => (
            <li key={p.code} className="grid grid-cols-[18px_1fr] gap-1.5">
              <span aria-hidden="true" className={mark === '✓' ? 'font-extrabold text-emerald-700' : 'font-extrabold text-amber-600'}>{mark}</span>
              {p.title}
            </li>
          ))}
          {items.length > SHOWN && <li className="ps-[24px] text-[13px] text-slate-500" data-more>{more(items.length - SHOWN)}</li>}
        </ul>
      )}
    </section>
  );
}

/**
 * UN chapitre (maquette, écran 9 ; PARENT_SPACE.md §4ter) : ce qu'il sait faire, ce qui reste à travailler. Les
 * tableaux complets restent derrière le lien discret du bas.
 */
export default function ParentChapter() {
  const { t } = useTranslation('family');
  useDocumentMeta(t('meta.parentChapters'));
  const { unitCode } = useParams();
  const { token } = useContext(AuthContext);
  const { child, loadError } = useOutletContext();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const childId = child?.id ?? null;

  useEffect(() => {
    if (childId === null) return undefined;
    let alive = true;
    fetchChildReadinessUnit(token, childId, unitCode)
      .then((d) => alive && setData({ key: `${childId}/${unitCode}`, unit: d.unit }))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [token, childId, unitCode]);

  const back = (
    <Link to="/parent/chapitres" className="inline-flex min-h-[44px] items-center gap-1 text-sm font-bold text-nav-accent">
      <span aria-hidden="true">‹</span> {t('space.chapter.back')}
    </Link>
  );
  if (loadError || error) return <div>{back}<p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{loadError || error}</p></div>;
  if (!data || data.key !== `${childId}/${unitCode}`) return <div className="h-64">{back}</div>;

  const { unit } = data;
  const quiet = unit.state === 'not_seen' || unit.state === 'coming';

  return (
    <div className="space-y-3.5 lg:mx-auto lg:max-w-3xl lg:space-y-5" data-parent-chapter={unit.code}>
      {back}
      <div>
        <h1 className="text-balance font-space text-[22px] font-bold leading-tight">{unit.title}</h1>
        <span className={`mt-2 inline-block rounded-full px-2.5 py-1 text-[12px] font-bold ${STATE_CHIP[unit.state]}`} data-state={unit.state}>
          {t(`space.state.${unit.state}`)}
        </span>
      </div>
      {quiet ? (
        <p className="rounded-2xl border border-[#E1E4F2] bg-white p-4 text-[14.5px] text-slate-700">
          {t(unit.state === 'not_seen' ? 'space.chapter.notSeen' : 'space.chapter.coming')}
        </p>
      ) : (
        <>
          <Block title={t('space.chapter.known', { name: child.firstName })} items={unit.known} empty={t('space.chapter.knownNone')} mark="✓" more={(count) => t('space.chapter.more', { count })} />
          <Block title={t('space.chapter.missing')} items={unit.missing} empty={t('space.chapter.missingNone')} mark="→" more={(count) => t('space.chapter.more', { count })} />
          {unit.notMeasured.length > 0 && <p className="px-1 text-[13px] text-slate-500">{t('space.chapter.open', { count: unit.notMeasured.length })}</p>}
          <p className="pt-1 text-center">
            <Link to={`/parent/enfants/${child.id}`} className="text-sm text-slate-500 underline underline-offset-2">{t('space.chapter.detail')}</Link>
          </p>
        </>
      )}
    </div>
  );
}
