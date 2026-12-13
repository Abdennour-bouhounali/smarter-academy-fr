/**
 * « CONTRÔLE DEMAIN ? 15 MINUTES. » — /espace/controle (the product map's platform line: « the pupil picks a chapter and
 * gets 15 minutes of revision »; YEAR_COMPASS.md §10). ONE question at a time on the departures board, Zéro beside it:
 * « Ton contrôle porte sur quel chapitre ? » (the chapters of his grade, those with a built lesson first; one with
 * nothing built says « Bientôt » and is not pickable), then « C'est pour quand ? » — demain, dans 2 ou 3 jours, la
 * semaine prochaine. Demain: the server notes the test AND starts today's session on that chapter, and he lands on the
 * plan's session (its first station: the chapter's essentials). Later: the test is noted and he lands on his board.
 * No boussole needed first: the server gives his line its stops from the day he announced the test.
 * This is the plan's ONE door for a test (« J'ai un contrôle bientôt » on the board opens it too).
 */
import { useContext, useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { courseLevels, getUnitById } from '@smarter-academy/core';
import { AuthContext } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import HubStage, { Scene, Zero } from '../../features/hub/HubStage';
import { streetBands, streetScene } from '../../features/hub/hubArt';
import { unitsOfGrade } from '../../features/hub/hubData';
import { Board, Posts } from '../../features/plan/DepartureBoard';
import { WHEN, eveChapters, weekdayName } from '../../features/plan/planModel';
import { usePlan, writeSession } from '../../features/plan/usePlan';
import { T } from '../../features/plan/text';
import { declareTest, savePlan } from '../../services/planService';
import { fx } from '../../sound/service';

const BOARD = { left: 300, top: 40, width: 1022, height: 640 };
const isOpen = (u) => (getUnitById(u.id)?.lessons ?? u.lessons ?? []).some((l) => l.status === 'available');

export default function TestEvePage() {
  useDocumentMeta('Contrôle demain');
  const { token, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const { plan, setPlan, status } = usePlan(token);
  const [unit, setUnit] = useState(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const scene = useMemo(() => streetBands() + streetScene(55, 21, 1150, 150, 70), []);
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

  return (
    <HubStage screen="controle" data-eve-page data-eve-step={picked ? 'when' : 'chapter'}>
      <Scene html={scene} />
      <div className="pl-say hb-pop" style={{ left: 36, top: 186, '--d': 400 }} data-eve-say>
        {say}
      </div>
      <Zero className="pl-zero" style={{ position: 'absolute', left: 26, top: 336, width: 262, zIndex: 2 }} />
      <Posts {...BOARD} down={60} />
      <Board title={T.eve.title.toUpperCase()} count={false} style={{ ...BOARD, '--d': 150 }} data-eve-board>
        <div className="pl-one pl-eve">
          {!picked ? (
            <>
              <h3 className="pl-h pl-eve-q">{T.eve.askChapter}</h3>
              <div className="pl-eve-grid">
                {chapters.map((c, k) =>
                  c.open ? (
                    <button
                      key={c.id}
                      type="button"
                      className="pl-eve-tile"
                      onClick={() => (fx('press'), setUnit(c.id))}
                      data-eve-unit={c.id}
                    >
                      <i>{c.number ?? k + 1}</i>
                      <span>{c.title}</span>
                    </button>
                  ) : (
                    <div key={c.id} className="pl-eve-tile pl-eve-soon" data-eve-unit={c.id} data-eve-soon>
                      <i>{c.number ?? k + 1}</i>
                      <span>{c.title}</span>
                      <em>{T.eve.soon}</em>
                    </div>
                  ),
                )}
              </div>
            </>
          ) : (
            <>
              <span className="pl-kick">{picked.title.toUpperCase()}</span>
              <h3 className="pl-h pl-eve-q" style={{ fontSize: 40 }}>
                {T.eve.askWhen}
              </h3>
              <div className="pl-eve-when">
                {WHEN.map((w) => (
                  <button
                    key={w}
                    type="button"
                    className={`pl-eve-w${w === 'tomorrow' ? ' pl-eve-first' : ''}`}
                    disabled={busy}
                    onClick={() => choose(w)}
                    data-eve-when={w}
                  >
                    <b>{T.eve.when[w].label}</b>
                    <span>{T.eve.when[w].line}</span>
                  </button>
                ))}
              </div>
              <span className="pl-fill" />
              <button type="button" className="pl-link pl-eve-back" onClick={() => setUnit(null)} data-eve-back>
                {T.eve.back}
              </button>
            </>
          )}
          {test && !picked && (
            <div className="pl-row pl-eve-noted" data-eve-noted>
              <span className="pl-mut">{T.eve.current(test.unit?.title ?? '', weekdayName(test.on))}</span>
              <button type="button" className="pl-link" disabled={busy} onClick={cancel} data-eve-cancel>
                {T.eve.cancel}
              </button>
            </div>
          )}
        </div>
      </Board>
    </HubStage>
  );
}
