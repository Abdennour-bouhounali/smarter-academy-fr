import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FOLDED_STATES, STATE_DOT, groupUnits } from './readiness';

function UnitRow({ unit, linkTo }) {
  const row = (
    <>
      <span aria-hidden="true" className={`h-3.5 w-3.5 flex-shrink-0 rounded-full border-2 ${STATE_DOT[unit.state]}`} />
      <span className="min-w-0 flex-1 text-[14.5px]">{unit.title}</span>
    </>
  );
  const to = unit.state === 'coming' || !linkTo ? null : linkTo(unit);
  if (!to) return <li className={`flex min-h-[44px] items-center gap-3 px-1 ${unit.state === 'coming' ? 'text-slate-500' : ''}`} data-unit={unit.code}>{row}</li>;
  return (
    <li>
      <Link to={to} className="flex min-h-[48px] items-center gap-3 rounded-lg px-1 hover:bg-slate-50" data-unit={unit.code}>
        {row}
        <span aria-hidden="true" className="text-slate-400">›</span>
      </Link>
    </li>
  );
}

/**
 * The chapters ranged by what asks for the parent's attention (maquette, écran 8 ; PARENT_SPACE.md §4ter), for the
 * private link and the student's « Ce que voit ton parent ». A chapter the class has not reached is never shown as a
 * weakness: that group is folded. `linkTo(unit)` gives a row its page, or nothing (the link has no chapter page).
 */
export default function ChapterGroups({ units, linkTo = null }) {
  const { t } = useTranslation('family');
  const groups = groupUnits(units);
  if (groups.length === 0) return <p className="rounded-2xl border border-[#E1E4F2] bg-white p-4 text-sm text-slate-600">{t('space.chapters.empty')}</p>;
  return (
    <div className="space-y-3.5" data-chapter-groups>
      {groups.map(({ state, units: list }) =>
        FOLDED_STATES.includes(state) ? (
          <details key={state} className="rounded-2xl border border-[#E1E4F2] bg-white px-3 py-1 lg:px-5" data-group={state}>
            <summary className="flex min-h-[48px] cursor-pointer items-center justify-between text-[14px] font-bold text-slate-600">
              {t(`space.chapters.group.${state}`)}
              <span className="font-normal text-slate-500">{list.length}</span>
            </summary>
            <ul className="pb-1 lg:grid lg:grid-cols-2 lg:gap-x-8">{list.map((u) => <UnitRow key={u.code} unit={u} linkTo={linkTo} />)}</ul>
          </details>
        ) : (
          <section key={state} className="rounded-2xl border border-[#E1E4F2] bg-white px-3 pb-1 pt-3 lg:px-5 lg:pt-4" data-group={state}>
            <h3 className="px-1 text-[10.5px] font-extrabold uppercase tracking-[0.09em] text-slate-500">{t(`space.chapters.group.${state}`)}</h3>
            <ul className="lg:grid lg:grid-cols-2 lg:gap-x-8">{list.map((u) => <UnitRow key={u.code} unit={u} linkTo={linkTo} />)}</ul>
          </section>
        ),
      )}
    </div>
  );
}
