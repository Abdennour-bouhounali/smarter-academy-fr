/**
 * « CONTRÔLE DEMAIN ? 15 MINUTES. » — /espace/controle (the product map's platform line: « the pupil picks a chapter and
 * gets 15 minutes of revision »; YEAR_COMPASS.md §10). In the port since 2026-12-17: his school bag on his
 * desk, ONE question at a time:
 * « Ton contrôle porte sur quel chapitre ? » (the chapters of his grade as numbered stops, those with a built lesson first; one with
 * nothing built says « Bientôt » and is not pickable), then « C'est pour quand ? » — demain, dans 2 ou 3 jours, la
 * semaine prochaine — while the steps of the 15 minutes go in the bag one by one. Demain: the server notes the test AND starts today's session on that chapter, and he lands on the
 * plan's session (its first station: the chapter's essentials). Later: the test is noted and he lands on his week.
 * No boussole needed first: the server gives his line its stops from the day he announced the test.
 * This is the plan's ONE door for a test (« J'ai un contrôle bientôt » on « Ton plan » opens it too).
 */
import { useContext, useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { courseLevels, getUnitById } from '@smarter-academy/core';
import { AuthContext } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import PortStage, { Draw, Icon, Scene } from '../../features/hub/PortStage';
import { PortHead } from '../../features/hub/PortKit';
import { useHat } from '../../features/hub/useHat';
import { unitsOfGrade } from '../../features/hub/hubData';
import { bag, desk, zeroOnDesk } from '../../features/plan/eveArt';
import { WHEN, eveChapters, weekdayName } from '../../features/plan/planModel';
import { usePlan, writeSession } from '../../features/plan/usePlan';
import { T, bare } from '../../features/plan/text';
import { declareTest, savePlan } from '../../services/planService';
import { fx } from '../../sound/service';
import '../../features/plan/portEve.css';

/** The stops stand four to a column, each column a line. */
const ROWS = 4;
const COL_W = 240;
const ROW_H = 102;
const isOpen = (u) => (getUnitById(u.id)?.lessons ?? u.lessons ?? []).some((l) => l.status === 'available');

export default function TestEvePage() {
  useDocumentMeta('Contrôle demain');
  const { token, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const { plan, setPlan, status } = usePlan(token);
  const [unit, setUnit] = useState(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [hat] = useHat();
  const chapters = useMemo(
    () => eveChapters(unitsOfGrade(courseLevels.flatMap((l) => l.grades).find((g) => g.id === user?.grade)), isOpen),
    [user?.grade],
  );

  if (status === 'off' || (plan && plan.enabled === false)) return <Navigate to="/espace" replace />;

  const picked = chapters.find((c) => c.id === unit) ?? null;
  const test = plan?.test ?? null;

  const choose = async (when) => {
    if (busy || !picked) return;
    setBusy(true);
    setFailed(false);
    fx('press');
    try {
      const next = await declareTest(token, { unit: picked.id, when });
      if (when === 'tomorrow' && next?.now?.state === 'session') {
        // the session is started on the server: the plan opens on its first station
        writeSession(next.today, { started: true, ticked: [] });
      }
      navigate('/espace/plan', { replace: false });
    } catch {
      setFailed(true);
      setBusy(false);
    }
  };

  const cancel = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const next = await savePlan(token, { test: null });
      if (next) setPlan(next);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const say = failed ? T.eve.error : picked ? T.eve.zeroWhen(picked.title) : T.eve.zeroChapter;

  const columns = Math.ceil(chapters.length / ROWS);
  const at = (k) => [Math.floor(k / ROWS) * COL_W, (k % ROWS) * ROW_H];

  return (
    <PortStage screen="controle" data-eve-page data-eve-step={picked ? 'when' : 'chapter'}>
      <Scene aria-hidden="true">
        {/* remounted when the question changes: the things go in the bag one by one */}
        <Draw
          key={picked ? 'when' : 'chapter'}
          html={
            desk() +
            (picked
              ? zeroOnDesk('point', hat, 748, 604, 150) + bag(1010, 640, 1.5, T.eve.bag)
              : zeroOnDesk('hello', hat, 940, 660, 112) + bag(1124, 668, 0.94))
          }
        />
      </Scene>
      <PortHead
        back={{ to: '/espace', label: T.back }}
        title={picked ? T.eve.askWhen : T.eve.askChapter}
        sub={picked?.title}
      />

      {!picked ? (
        <ol className="pt-eve-stops" style={{ width: columns * COL_W }} data-eve-board>
          <svg aria-hidden="true">
            {Array.from({ length: columns }, (_, c) => {
              const last = Math.min(ROWS, chapters.length - c * ROWS) - 1;
              return last > 0 ? <path key={c} d={`M${c * COL_W + 33} 33V${last * ROW_H + 33}`} /> : null;
            })}
          </svg>
          {chapters.map((c, k) => {
            const [left, top] = at(k);
            return (
              <li key={c.id} style={{ left, top }}>
                {c.open ? (
                  <button type="button" onClick={() => (fx('press'), setUnit(c.id))} data-eve-unit={c.id}>
                    <i>{c.number ?? k + 1}</i>
                    <span>{c.title}</span>
                  </button>
                ) : (
                  <div data-eve-unit={c.id} data-eve-soon>
                    <i>{c.number ?? k + 1}</i>
                    <span>
                      {c.title} <em>{T.eve.soon}</em>
                    </span>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="pt-eve-when" data-eve-board>
          {WHEN.map((w) => (
            <button
              key={w}
              type="button"
              className={w === 'tomorrow' ? 'pt-first' : undefined}
              disabled={busy}
              onClick={() => choose(w)}
              data-eve-when={w}
            >
              <b>{T.eve.when[w].label}</b>
              <span>{T.eve.when[w].line}</span>
              <Icon id="right" />
            </button>
          ))}
          <button type="button" className="pt-link" onClick={() => setUnit(null)} data-eve-back>
            {bare(T.eve.back)}
          </button>
        </div>
      )}

      <p className="pt-card pt-eve-say" aria-live="polite" data-eve-say>
        {say}
      </p>
      {test && !picked && (
        <div className="pt-eve-noted" data-eve-noted>
          <span>{T.eve.current(test.unit?.title ?? '', weekdayName(test.on))}</span>
          <button type="button" className="pt-link" disabled={busy} onClick={cancel} data-eve-cancel>
            {T.eve.cancel}
          </button>
        </div>
      )}
    </PortStage>
  );
}
