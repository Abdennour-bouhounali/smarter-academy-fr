/**
 * THE TWO SHEETS OF « TON PLAN »: « D'ici le brevet » (the lighthouse opens it: today, the next sessions, the test, the
 * periods of the year, the exam, as the stops of one voyage) and « Ce que voit ton parent » (each question and its
 * result, a page at a time, never what he typed).
 */
import { useEffect, useState } from 'react';
import { Pager, Sheet, usePages } from '../hub/PortKit';
import { fetchCompassDetail } from '../../services/planService';
import { brevetStrip, departure, detailRows, diffDays, relDay, resultChip, upcoming, weekdayName } from './planModel';
import QuestionText from './QuestionText';
import { T, bare } from './text';

const PER_PAGE = 4;
const WIDTH = 1000;

/** The months a period covers: « Déc. à Févr. ». */
function spanOf(bar, months) {
  const inside = months.filter((m) => m.x >= bar.x && m.x <= bar.x + bar.w);
  return inside.length ? T.span(inside[0].label, inside.at(-1).label) : '';
}

export function VoyageSheet({ plan, open, onClose }) {
  const lay = brevetStrip(plan.periods, plan.today, plan.exam, WIDTH);
  const test = plan.test ?? null;
  const stops = upcoming(plan).map((s) => {
    const d = departure(s, plan.today, test);
    return {
      key: s.date,
      date: s.date,
      tone: d.tone,
      name: T.holds(d.day, s.unit?.title ?? T.oneSession),
      line: bare(d.chip),
      handles: { 'data-plan-dep': d.tone || 'planned' },
    };
  });
  if (test)
    stops.push({
      key: 'test',
      date: test.on,
      tone: 'test',
      name: T.testSetTitle(test.unit?.title ?? '', weekdayName(test.on)),
      line: `${relDay(test.on, plan.today)}. ${T.testOnHint}`,
      handles: {},
    });
  stops.sort((a, b) => diffDays(b.date, a.date));
  return (
    <Sheet open={open} onClose={onClose} title={T.toBrevet} className="pt-card pt-sheet pt-way" data-plan-voyage>
      <p className="pt-mut">{T.nextDeps}</p>
      <ol className="pt-voyage">
        {stops.map((s) => (
          <li key={s.key} data-tone={s.tone || undefined} {...s.handles}>
            <b className="pt-one">{s.name}</b>
            <small>{s.line}</small>
          </li>
        ))}
      </ol>
      {lay && (
        <ol className="pt-voyage pt-year" data-plan-brevet>
          {lay.bars.map((bar, k) => (
            <li key={bar.key} data-tone={k === 0 ? 'now' : undefined}>
              <b>{bar.label}</b>
              <small>
                {spanOf(bar, lay.months)}
                {k === 0 ? `, ${T.youAreHere}` : ''}
              </small>
            </li>
          ))}
          <li data-tone="end">
            <b>{T.brevet}</b>
            <small>{T.weeks(lay.weeks)}</small>
          </li>
        </ol>
      )}
    </Sheet>
  );
}

const TONE = { ok: 'pt-h1', retry: 'pt-h3', unsure: 'pt-h4' };

export function ParentSheet({ token, onClose }) {
  const [rows, setRows] = useState(null);
  useEffect(() => {
    let alive = true;
    fetchCompassDetail(token)
      .then((d) => alive && setRows(detailRows(d.checks)))
      .catch(() => alive && setRows([]));
    return () => {
      alive = false;
    };
  }, [token]);
  const { shown, ...pager } = usePages(rows ?? [], PER_PAGE);
  return (
    <Sheet open onClose={onClose} title={T.parentTitle} className="pt-card pt-sheet pt-parent" data-plan-parent-panel>
      <p className="pt-mut">{T.parentLead}</p>
      {rows && rows.length === 0 && <p className="pt-none">{T.parentNone}</p>}
      <ul className="pt-seen">
        {shown.map((r) => {
          const said = resultChip(r.result);
          return (
            <li key={r.key} data-plan-question>
              <span className={`pt-chip ${TONE[said.tone]}`} data-plan-result={said.tone}>
                {said.label}
              </span>
              <small>{r.unit?.title}</small>
              <div className="pt-cut2">
                <QuestionText content={r.content} />
              </div>
            </li>
          );
        })}
      </ul>
      <div className="pt-foot" data-plan-pager={pager.pages > 1 ? '' : undefined}>
        <button type="button" className="pt-key" onClick={onClose} data-plan-parent-close>
          {T.close}
        </button>
        <Pager {...pager} />
      </div>
    </Sheet>
  );
}
