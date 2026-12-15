/**
 * A VOICED CHALLENGE of « Le labo des énigmes » (THINKING_LAB.md « Voiced challenges »; owner, 2026-12-14) — three
 * moments on one stage:
 *   1. THE PRESENTATION  Zéro tells the problem like a story while the scene plays it;
 *   2. THE SEARCH        he looks alone: a small sandbox, his answer, three keys that are questions. The SERVER judges,
 *                        counts and opens the gate — this screen only sends a raw answer and a draft;
 *   3. THE GUIDED SESSION  once the gate is open (found, or three honest tries and a day), Sophie, a mathematician,
 *                        thinks aloud — her first wrong idea included — and Zéro makes HIM do each step.
 * The scripts of 1 and 3 come with the challenge (`voiced`); `director.js` plays them, a scene family draws the world.
 * The session's script and its voices only reach this page when the server has opened the gate.
 *
 * The voice: every sentence is on screen and spoken; a step never cuts a sentence, only his gesture does; with the
 * voice off, a sentence stays the time it takes to read. Where he was: a challenge he already tried opens on the
 * search, a finished one on its cover with the session one press away; inside the session he comes back at the beat
 * that was waiting for him (`place`, on this device).
 *
 * A problem in SEVERAL questions (« Les défis du programme », `voiced.search.copy`): the questions before the last are
 * asked one after the other in his copy and judged here; the last one is the challenge's answer, judged by the server.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import MathText from '../../../lessons/common/components/MathText';
import { fetchVoiceClip } from '../../../services/thinkingLabService';
import { SCENES } from './scenes';
import { typedInteger } from './director';
import { Art, Hud, Notebook, Said, Zero, Zone, fx, place, usePlayer, useStage } from './core';
import { sophiePortrait } from './art';

/** The statement, its last question apart (it is what he must answer). */
function splitStatement(text) {
  const m = String(text).match(/^(.*[.!…])\s+([^.!?…]+\?)\s*$/s);
  return m ? [m[1], m[2]] : [text, null];
}

export default function VoicedChallenge({ challenge, replay, token, busy, error, onSubmit, onOpenKey, onPostpone, onOpenReplay }) {
  const { t } = useTranslation('thinking');
  const voiced = challenge.voiced;
  const after = replay?.voiced ?? null;
  const state = challenge.state;
  const done = ['solved', 'learned'].includes(state.status);
  const Scene = SCENES[voiced.scene.family];
  const track = challenge.track ?? null;
  const home = track ? '/espace/enigmes/programme' : '/espace/enigmes/echelle';
  const copy = voiced.search.copy ?? [];

  const stageBox = useStage();
  const { root, box, isFullscreen } = stageBox;

  // ── what is on the stage ──
  const [stage, setStage] = useState(() => (done ? 'cover' : challenge.attempts.length ? 'search' : 'cover'));
  const [showStatement, setShowStatement] = useState(stage === 'search');
  const [showSearch, setShowSearch] = useState(stage === 'search');
  const [answer, setAnswer] = useState('');
  const [draft, setDraft] = useState('');
  /** His copy: how many of the first questions are done (all of them once he has tried the last one). */
  const copyKey = `copy.${challenge.id}`;
  const [copyAt, setCopyAt] = useState(() => (done || challenge.attempts.length ? copy.length : Math.min(copy.length, Number(place.read(copyKey) ?? 0))));
  const sessionKey = `session.${challenge.id}`;

  const fetchClip = useCallback((line) => fetchVoiceClip(token, challenge.id, line), [token, challenge.id]);
  const lines = useMemo(() => ({ ...voiced.lines, ...(after?.lines ?? {}) }), [voiced, after]);
  const player = usePlayer({
    fetchClip,
    lines,
    thoughts: after?.thoughts ?? [],
    on: {
      statement: () => setShowStatement(true),
      search: () => setShowSearch(true),
      card: () => {
        place.write(sessionKey, null);
        setStage('won');
      },
      at: (i) => stageRef.current === 'session' && place.write(sessionKey, i),
    },
  });
  const { bubble, setBubble, sophie, talking, thought, notebook, setZone, clips, cur, hush, speak, director, sceneRef, clear } = player;
  const stageRef = useRef(stage);
  stageRef.current = stage;

  /** The sentence that asks the question: the last one said before the search opens. */
  const question = useMemo(() => {
    const before = voiced.presentation.slice(0, voiced.presentation.findIndex((b) => 'search' in b));
    return before.filter((b) => 'say' in b).at(-1)?.say ?? null;
  }, [voiced]);

  useEffect(() => {
    clips.preload(Object.keys(voiced.lines));
  }, [clips, voiced]);
  useEffect(() => {
    if (after) clips.preload(Object.keys(after.lines));
  }, [clips, after]);

  const openSearch = useCallback(() => {
    director.cut();
    sceneRef.current?.stop();
    sceneRef.current?.do('data', { n: 3 });
    setShowStatement(true);
    setShowSearch(true);
    setStage('search');
    setZone(null);
    if (question) {
      cur.current.last = { id: question, ...lines[question] };
      setBubble({ text: lines[question].text, mood: null });
    }
  }, [director, question, lines, sceneRef, setZone, cur, setBubble]);

  const present = async () => {
    fx('tap');
    setStage('present');
    setShowStatement(false);
    setShowSearch(false);
    clear();
    await sceneRef.current?.stop();
    sceneRef.current?.do('data', { n: 0 });
    if (await director.run(voiced.presentation)) setStage('search');
  };

  /** `fresh`: from her first thought (« Revoir la séance »); else from the beat that was waiting for him. */
  const session = useCallback(
    async (fresh = false) => {
      if (!after) return;
      const from = fresh ? 0 : Math.min(Number(place.read(sessionKey) ?? 0), after.session.length - 1);
      if (fresh) place.write(sessionKey, null);
      setStage('session');
      stageRef.current = 'session';
      clear();
      await sceneRef.current?.stop();
      await director.run(after.session, { from });
    },
    [after, director, clear, sceneRef, sessionKey],
  );

  // The session he asked for arrives with the gate (the page fetched the replay): start it then.
  const wanted = useRef(null);
  useEffect(() => {
    if (!after || !wanted.current) return;
    const what = wanted.current;
    wanted.current = null;
    if (what === 'session') session();
    else speak(after.solved, 'good');
  }, [after, session, speak]);

  useEffect(() => {
    if (stage === 'search' && question && !bubble) setBubble({ text: lines[question]?.text ?? '', mood: null });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── his copy: the questions before the last, one after the other, judged here ──
  const copyRun = useRef(-1);
  useEffect(() => {
    if (stage !== 'search' || !showSearch || copyAt >= copy.length || copyRun.current === copyAt) return;
    copyRun.current = copyAt;
    director.run(copy[copyAt].beats).then((ended) => {
      if (!ended) return void (copyRun.current = -1);
      setZone(null);
      place.write(copyKey, copyAt + 1);
      setCopyAt(copyAt + 1);
    });
  }, [stage, showSearch, copyAt, copy, director, setZone, copyKey]);
  const copying = copyAt < copy.length;

  // ── the search: the server judges ──
  const replies = voiced.search.replies;
  const submit = async () => {
    const value = typedInteger(answer);
    if (value === null || busy || done) return;
    hush();
    wanted.current = 'solved'; // if this is the answer, the page opens the replay and the « found » line is said
    const data = await onSubmit(String(value), draft.trim() || null);
    if (!data || data.attempt.correct) return;
    wanted.current = null;
    const a = data.attempt;
    if (a.reason === 'syntax') return;
    if (a.reason === 'repeat') return void speak(replies.repeat, 'bad');
    if (a.reason === 'too_soon') return void speak(replies.soon, 'bad');
    if (a.reason === 'no_draft') return void speak(replies.draft, 'bad');
    setDraft('');
    const said = a.reply?.kind === 'mistake' ? speak({ id: a.reply.voice, who: 'z', text: a.reply.text }, 'bad') : speak(replies.generic, 'bad');
    const s = data.challenge.state;
    if (s.attemptsCounted === s.attemptsToUnlock && !s.canReplay) {
      await said;
      speak(replies.tomorrow, null);
    }
  };

  const key = async (k) => {
    if (busy) return;
    hush();
    let text = k.text;
    if (k.state !== 'open') {
      const next = await onOpenKey(k.k);
      text = next?.keys?.find((x) => x.k === k.k)?.text ?? null;
    }
    if (text) speak({ id: `key-${k.k}`, who: 'z', text }, null);
  };

  const toSession = (fresh = false) => {
    fx('tap');
    hush();
    if (after) return void session(fresh);
    wanted.current = 'session';
    onOpenReplay();
  };

  const [body, ask] = splitStatement(challenge.statement);
  const counted = state.attemptsCounted;
  const waiting = !done && counted >= state.attemptsToUnlock && !state.canReplay;
  const gateOpen = done || state.canReplay;
  const when = state.unlockAt ? new Date(state.unlockAt) : null;
  const clock = (d) => `${String(d.getHours()).padStart(2, '0')} h ${String(d.getMinutes()).padStart(2, '0')}`;
  const nextAt = state.nextCountedAt && new Date(state.nextCountedAt) > new Date() ? new Date(state.nextCountedAt) : null;
  const inSession = stage === 'session' || stage === 'won';

  return (
    <div ref={root} className="tlp" style={{ height: isFullscreen ? '100vh' : box.h }} data-tl-stage={stage} data-tl-talking={talking ?? ''}>
      <div className="tlp-stage" style={{ transform: `translate(${box.x}px,${box.y}px) scale(${box.k})` }}>
        <Scene ref={sceneRef} props={voiced.scene.props} sandbox={showSearch && !inSession && stage !== 'cover' ? voiced.search.sandbox : null} say={speak} hush={hush} fx={fx} />

        <Hud t={t} back={home} backLabel={track ? t('voiced.backProgramme') : t('voiced.back')} chip={track ? track.title : t('voiced.number', { number: challenge.number })} player={player} stage={stageBox}>
          {stage === 'present' && !showSearch && <button type="button" className="tlp-btn" data-tl-skip onClick={() => { fx('tap'); openSearch(); }}>{t('voiced.skip')}</button>}
        </Hud>

        <Zero t={t} player={player} />

        <div className={`tlp-work${copy.length ? ' copy' : ''}`}>
          {!inSession && (
            <>
              {showStatement && (
                <div className="tlp-card tlp-stmt tlp-pop" data-tl-statement>
                  <h2>{t('voiced.statement')}</h2>
                  {copy.length ? <p className="qs"><Said>{challenge.statement}</Said></p> : <p>{body}{ask && <b>{ask}</b>}</p>}
                </div>
              )}
              {showSearch && (
                <>
                  <div className="tlp-card tlp-ans tlp-pop">
                    <h3>{copy.length ? t('voiced.copyTitle', { title: copying ? copy[copyAt].title : voiced.search.last ?? '' }) : t('voiced.answerTitle')}</h3>
                    {copy.slice(0, copyAt).map((q) => <p key={q.title} className="tlp-kept" data-tl-kept><MathText>{q.keep}</MathText></p>)}
                    {copying && <Zone t={t} player={player} />}
                    {!copying && <>
                    <div className="row">
                      <span className="lb">{voiced.search.prompt}</span>
                      <input className="n" inputMode="numeric" autoComplete="off" placeholder="?" aria-label={t('voiced.answerTitle')} data-tl-answer value={answer} disabled={done}
                        onChange={(e) => setAnswer(e.target.value.replace(/[^\d-]/g, '').slice(0, 6))} onKeyDown={(e) => e.key === 'Enter' && submit()} />
                      <button type="button" className="tlp-btn y" data-tl-check disabled={busy || done || typedInteger(answer) === null} onClick={submit}>{t('voiced.check')}</button>
                    </div>
                    {!done && <p className="tlp-hint">{t('voiced.typeHint')}</p>}
                    {!done && state.minDraftChars > 0 && (
                      <textarea className="tlp-draft" data-tl-draft maxLength={300} placeholder={t('voiced.draft')} aria-label={t('voiced.draft')} value={draft} onChange={(e) => setDraft(e.target.value)} />
                    )}
                    {waiting ? (
                      <p className="tlp-hint" data-tl-wait><b>{t('voiced.gateWait', { day: when.toLocaleDateString('fr-FR', { weekday: 'long' }), time: clock(when) })}</b> {t('voiced.gateWaitMore')}</p>
                    ) : (
                      <div className="tlp-tries" data-tl-tries={counted}>
                        {Array.from({ length: state.attemptsToUnlock }, (_, i) => <i key={i} className={i < counted ? 'u' : ''} />)}
                        <span>{t('voiced.tries', { count: Math.min(counted, state.attemptsToUnlock), max: state.attemptsToUnlock })}</span>
                      </div>
                    )}
                    {nextAt && !waiting && <p className="tlp-hint">{t('voiced.nextCounted', { time: clock(nextAt) })}</p>}
                    {error && <p className="tlp-err" role="alert">{error}</p>}
                    </>}
                  </div>
                  {gateOpen ? (
                    <div className="tlp-card tlp-gate tlp-pop" data-tl-gate>
                      <p><b>{done && state.outcome !== 'learned' ? t('voiced.gateSolved') : t('voiced.gateOpen')}</b>{t('voiced.gateInvite')}</p>
                      <button type="button" className="tlp-btn y" data-tl-session onClick={() => toSession()}>{t('voiced.seeSession')}</button>
                    </div>
                  ) : (
                    <div className="tlp-card tlp-keys tlp-pop">
                      <h3>{copy.length ? t('voiced.keysTitleLast', { title: voiced.search.last ?? '' }) : t('voiced.keysTitle')}</h3>
                      <p>{t('voiced.keysHint')}</p>
                      {challenge.keys.map((k) => (
                        <button key={k.k} type="button" className={`tlp-keyb${k.state === 'open' ? ' used' : ''}`} data-tl-key={k.k} disabled={k.state === 'locked' || busy} onClick={() => key(k)}>
                          <i>{k.k}</i>
                          {k.state === 'open' ? t('voiced.keyAgain', { k: k.k }) : k.state === 'available' ? t('voiced.keyOpen', { k: k.k }) : t('voiced.keyLocked', { k: k.k })}
                        </button>
                      ))}
                    </div>
                  )}
                  {!done && state.status === 'trying' && <button type="button" className="tlp-aside" onClick={onPostpone}>{t('workspace.postpone')}</button>}
                </>
              )}
            </>
          )}

          {inSession && after && (
            <>
              <div className="tlp-rail">
                {after.thoughts.map((name, i) => (
                  // a short label (« Je lis ») keeps its line; the long ones take two lines when eight must fit
                  <span key={name} className={[i < thought ? 'ok' : i === thought ? 'on' : '', name.length <= 11 && 'one'].filter(Boolean).join(' ')}>{name}</span>
                ))}
              </div>
              {sophie && (
                <>
                  <div className={`tlp-soph${talking === 's' ? ' talk' : ''}`}>
                    <Art html={sophiePortrait()} />
                    <b>{t('voiced.sophie')}</b>
                    <small>{t('voiced.mathematician')}</small>
                  </div>
                  <div className="tlp-bubble tlp-ssay" data-tl-sophie-says aria-live="polite">
                    <span className="tlp-who">{sophie.label || t('voiced.sophie')}</span>
                    <Said>{sophie.text}</Said>
                  </div>
                </>
              )}
              <Notebook title={t('voiced.notebook')} lines={notebook} />
              <Zone t={t} player={player} />
            </>
          )}
        </div>

        {stage === 'cover' && (
          <div className="tlp-over" data-tl-cover>
            <div>
              {track ? <h1 className="tlp-toon" style={{ fontSize: 52 }}>{track.title}</h1> : <h1 className="tlp-toon">{t('voiced.coverTitle')} <span className="bl">{challenge.number}</span></h1>}
              <p>{track ? t('voiced.coverProgramme', { unit: track.unit }) : t('voiced.coverA')}<br />{t('voiced.coverB')}</p>
              <div className="row">
                {done ? (
                  <>
                    <button type="button" className="tlp-btn" data-tl-start onClick={present}>{t('voiced.hearAgain')}</button>
                    <button type="button" className="tlp-btn y" data-tl-session style={{ height: 60, fontSize: 22, padding: '0 34px' }} onClick={() => toSession()}>{t('voiced.seeSession')}</button>
                  </>
                ) : (
                  <button type="button" className="tlp-btn y" data-tl-start style={{ height: 60, fontSize: 22, padding: '0 34px' }} onClick={present}>{t('voiced.start')}</button>
                )}
              </div>
            </div>
          </div>
        )}
        {stage === 'won' && after && (
          <div className="tlp-over" data-tl-won>
            <div>
              <h1 className="tlp-toon" style={{ fontSize: 46, marginBottom: 18 }}>{t('voiced.cardWonA')} <span className="bl">{t('voiced.cardWonB')}</span></h1>
              <div className="tlp-mcard">
                <small>{t('voiced.tool')}</small>
                <b>{after.card.title}</b>
                <p>{after.card.text}</p>
              </div>
              <div className="row">
                <button type="button" className="tlp-btn" onClick={() => { fx('tap'); session(true); }}>{t('voiced.reviewSession')}</button>
                <Link className="tlp-btn y" to={home}>{track ? t('voiced.backProgrammeList') : t('voiced.backLadder')}</Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
