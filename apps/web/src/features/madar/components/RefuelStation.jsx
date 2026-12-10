import { useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, DoorOpen, Fuel, Home, Loader2, Rocket, Target, Timer, X } from 'lucide-react';
import { AuthContext } from '../../../context/AuthContext';
import ExerciseStatement from '../../practice/ExerciseStatement';
import QuestionRenderer from '../../practice/QuestionRenderer';
import RichText from '../../practice/RichText';
import { canSubmit, correctAnswerText } from '../../dailyChallenge/challengeModel';
import { answerRefuel, fetchRefuel, markRefuelLeft } from '../../../services/madarService';
import { useLeaveDetector } from '../useLeaveDetector';
import { stationArt } from '../art/zero.js';
import '../madar.css';
import Art from './Art';
import RefuelTimer from './RefuelTimer';
import HeartsRow from './HeartsRow';
import Stage from './Stage';
import MathLabel from '../../../lessons/common/components/MathLabel';

/**
 * « Station de ravitaillement » — là où le jeu rejoint l'apprentissage.
 *
 * Une question à la fois, choisie par le serveur dans les savoir-faire de l'élève (ceux à reprendre d'abord), servie
 * SANS clé de réponse. Juste : une vie, qui bat dans la jauge. Faux : aucune vie, la bonne réponse et une phrase
 * d'explication (c'est le serveur qui les donne : la station enseigne) — puis une autre question.
 *
 * Le regard de l'accueil, un seul écran : à gauche la STATION (Zéro à la pompe, les vies, le chronomètre et la règle,
 * dite AVANT de répondre) ; à droite la carte blanche de l'exercice — les mathématiques se lisent en foncé sur blanc, les
 * widgets de réponse sont ceux du moteur d'exercices (QuestionRenderer), pas un second clavier ; les boutons restent au
 * pied de la carte. Un exercice plus long que l'écran défile DANS sa carte, jamais la page.
 *
 * `context="revive"` : on vient d'une chute sans vie ; après une réponse juste, « Reprendre la partie » reprend la partie
 * là où elle s'était arrêtée.
 *
 * Intégrité (MADAR_GAME.md §5bis) — rendre l'aide extérieure coûteuse, sans prétendre la prouver : un chronomètre
 * (l'horloge du serveur ; à zéro, la réponse part telle quelle), quitter la page pendant la question fait perdre la vie
 * (signalé au serveur), coller dans le champ est bloqué.
 */
export default function RefuelStation({ context = 'base', hearts, maxHearts, audio, onHearts, onClose, onContinue, onPlay, canPlay }) {
  const { t } = useTranslation('madar');
  const { token } = useContext(AuthContext);
  const reduce = useReducedMotion();
  const [refuel, setRefuel] = useState(null);
  const [value, setValue] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState(null);
  const [error, setError] = useState(null);
  const [pulse, setPulse] = useState(null);
  const [left, setLeft] = useState(false);
  const [pasteBlocked, setPasteBlocked] = useState(false);
  const formId = useId();
  const headingRef = useRef(null);
  const submitting = useRef(false);

  const load = useCallback(async () => {
    setBusy(true);
    setError(null);
    setResult(null);
    setValue(null);
    try {
      const data = await fetchRefuel(token);
      setRefuel({ ...data.refuel, receivedAt: Date.now() });
      setLeft(Boolean(data.refuel.left));
      setPasteBlocked(false);
      setBlocked(null);
      onHearts?.({ hearts: data.hearts });
    } catch (err) {
      if (err.reason) setBlocked(err.reason);
      else setError(err.message);
    } finally {
      setBusy(false);
    }
  }, [token, onHearts]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (refuel && !result) headingRef.current?.focus(); }, [refuel, result]);

  const question = refuel?.content?.question;
  const statement = refuel?.content?.statement;
  const ready = canSubmit(question, value) && !busy;

  // Quitter la page pendant la question : le serveur le sait tout de suite.
  useLeaveDetector(Boolean(refuel) && !result && !blocked, (awayMs) => {
    setLeft(true);
    if (refuel) markRefuelLeft(token, refuel.id, awayMs).catch(() => {});
  });

  // `force` : le temps est écoulé — la réponse part telle quelle (même vide).
  const submit = async (force = false) => {
    if ((!ready && !force) || submitting.current || result) return;
    submitting.current = true;
    setBusy(true);
    setError(null);
    try {
      const answer = canSubmit(question, value) ? value : null;
      const data = await answerRefuel(token, refuel.id, answer, left);
      setResult(data.result);
      onHearts?.({ hearts: data.hearts, refuel: data.refuel, unlocked: data.unlocked });
      if (data.result.heartsAwarded > 0) {
        setPulse(data.hearts - 1);
        audio?.heart();
      } else {
        audio?.wrong();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  const blockPaste = (e) => {
    e.preventDefault();
    setPasteBlocked(true);
  };

  const full = hearts >= maxHearts;
  const answerText = result ? correctAnswerText(question, result.reveal) : null;
  const correct = result?.isCorrect;
  const partial = result?.outcome === 'partially_correct';
  const closeLabel = context === 'revive' ? t('crash.end') : t('refuel.backToBase');

  // Les gestes après le verdict, du plus utile au moins utile.
  const actions = [];
  if (result) {
    if (context === 'revive' && hearts > 0) actions.push({ key: 'continue', label: t('refuel.continueFlight'), icon: Rocket, onClick: onContinue, primary: true });
    if (!full) actions.push({ key: 'next', label: t('refuel.next'), icon: Fuel, onClick: load, primary: actions.length === 0 });
    if (context === 'base' && canPlay) actions.push({ key: 'play', label: t('refuel.play'), icon: Rocket, onClick: onPlay, primary: actions.length === 0 });
  }

  const mood = !result ? (left ? 'focus' : 'happy') : correct ? 'wow' : 'hurt';

  return (
    <div className="mg mg-sky absolute inset-0 z-30" data-madar-refuel={context}>
      <Stage>
        <div className="mg-refuel">
          {/* ── La station ── */}
          <aside className="mg-refuel__side">
            <button type="button" onClick={onClose} className="mg-chip self-start" aria-label={closeLabel}>
              <X size={18} strokeWidth={3} aria-hidden="true" /> {closeLabel}
            </button>
            <div>
              <h1 className="mg-toon text-[31px]">{t('refuel.title')}</h1>
              <p className="mt-3 text-[14.5px] font-black text-[#2a50c8]">{context === 'revive' ? t('refuel.forRevive') : t('refuel.subtitle')}</p>
            </div>
            <Art html={stationArt(mood)} className={`mg-zero mg-refuel__art ${result && !correct ? 'mg-shake' : ''}`} />
            <div className="mg-card mg-card--sm flex items-center justify-center px-3 py-2.5">
              <HeartsRow hearts={hearts} max={maxHearts} size={30} pulseIndex={pulse} />
            </div>
            {!blocked && refuel && (
              <div className="mg-card mg-card--sm flex items-center gap-2.5 px-2.5 py-2">
                <RefuelTimer servedAt={refuel.servedAt} serverNow={refuel.serverNow} receivedAt={refuel.receivedAt} timeLimitS={refuel.timeLimitS}
                  frozen={Boolean(result)} onExpire={() => submit(true)} />
                <p className="min-w-0 flex-1 text-[12px] font-bold leading-snug text-[#5c6689]" data-refuel-rules>{t('refuel.rules')}</p>
              </div>
            )}
          </aside>

          {/* ── L'exercice ── */}
          <main className="mg-refuel__main">
            {blocked && (
              <div className="mg-card m-auto w-full max-w-[520px] p-6 text-center" role="status">
                <p className="text-[22px] font-black leading-snug">{t(`reasons.${blocked}`, { defaultValue: t('reasons.disabled') })}</p>
                <div className="mx-auto mt-5 grid max-w-sm gap-3">
                  {blocked === 'hearts_full' && context === 'revive' && (
                    <button type="button" onClick={onContinue} className="mg-btn mg-btn--go mg-btn--big"><Rocket size={22} aria-hidden="true" /> {t('refuel.continueFlight')}</button>
                  )}
                  {blocked === 'hearts_full' && context === 'base' && canPlay && (
                    <button type="button" onClick={onPlay} className="mg-btn mg-btn--go mg-btn--big"><Rocket size={22} aria-hidden="true" /> {t('refuel.play')}</button>
                  )}
                  <button type="button" onClick={onClose} className="mg-btn"><Home size={17} aria-hidden="true" /> {closeLabel}</button>
                </div>
              </div>
            )}

            {!blocked && !refuel && (
              <div className="m-auto text-center" role={error ? 'alert' : 'status'}>
                {error ? <p className="mg-alert">{error}</p> : <p className="flex items-center gap-2 text-[16px] font-black"><Loader2 className="mg-spin" size={18} aria-hidden="true" /> {t('loading')}</p>}
              </div>
            )}

            {!blocked && refuel && (
              <AnimatePresence mode="wait" initial={false}>
                <motion.article
                  key={refuel.id}
                  initial={reduce ? false : { opacity: 0, y: 18, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduce ? undefined : { opacity: 0, y: -12 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="mg-card mg-refuel__card"
                >
                  <div className="mg-refuel__body">
                    {left && !result && (
                      <p role="alert" className="mb-3 flex items-start gap-2 rounded-2xl border-2 border-solid border-[#f2b84b] bg-[#fff3c4] p-2.5 text-[13.5px] font-bold leading-snug" data-refuel-left>
                        <DoorOpen size={18} className="mt-0.5 shrink-0" aria-hidden="true" /> {t('refuel.leftWarning')}
                      </p>
                    )}
                    {refuel.learningPoint?.title && (
                      <p className="mb-2 text-[12.5px] font-black text-[#2a50c8]">{t('refuel.skill')} : <MathLabel>{refuel.learningPoint.title}</MathLabel></p>
                    )}
                    {statement?.content && (
                      <div className="mb-3 rounded-2xl bg-[#eef2ff] p-3">
                        <ExerciseStatement content={statement.content} visual={statement.visual} formulas={statement.formulas} table={statement.table} figure={statement.figure} />
                      </div>
                    )}
                    <h2 ref={headingRef} tabIndex={-1} className="text-[21px] font-black leading-relaxed text-[#16203d] focus:outline-none">
                      <RichText>{question?.statement ?? ''}</RichText>
                    </h2>

                    <form id={formId} className="mt-4 text-slate-900" onSubmit={(e) => { e.preventDefault(); if (!result) submit(); }} onPasteCapture={blockPaste} onDropCapture={blockPaste}>
                      {question && <QuestionRenderer question={question} value={value} onChange={setValue} disabled={Boolean(result) || busy} />}
                    </form>
                    {pasteBlocked && !result && <p className="mt-2 text-[12.5px] font-bold text-[#5c6689]" role="status">{t('refuel.noPaste')}</p>}

                    {result && (
                      <motion.div
                        initial={reduce ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        role="status"
                        className="mt-4 rounded-2xl border-[3px] border-solid p-3"
                        style={correct ? { borderColor: '#2fbf71', background: '#e6f8ee' } : partial ? { borderColor: '#19a3a8', background: '#e3f6f6' } : { borderColor: '#c9d6ff', background: '#f6f8ff' }}
                        data-feedback={correct ? 'correct' : partial ? 'partial' : 'wrong'}
                      >
                        <div className="flex items-center gap-3">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-[3px] border-solid border-[#3b6cf6] text-[#16203d]" style={{ background: correct ? '#2fbf71' : partial ? '#8fdde0' : '#fff' }}>
                            {correct || partial ? <Check size={22} strokeWidth={3.4} color="#fff" aria-hidden="true" /> : <X size={22} strokeWidth={3.4} aria-hidden="true" />}
                          </span>
                          <p className="text-[20px] font-black">
                            {correct ? (result.heartsAwarded > 0 ? t('refuel.correct', { n: result.heartsAwarded }) : t('refuel.correctNoHeart')) : partial ? t('refuel.partial') : result.outcome === 'abandoned' ? t('refuel.noAnswer') : t('refuel.wrong')}
                          </p>
                        </div>
                        {result.flag === 'timeout' && (
                          <p className="mt-2 flex items-center gap-1.5 text-[13.5px] font-black text-[#b02e6c]" data-flag="timeout"><Timer size={16} aria-hidden="true" /> {t('refuel.timedOut')}</p>
                        )}
                        {result.flag === 'left' && (
                          <p className="mt-2 flex items-center gap-1.5 text-[13.5px] font-black text-[#8a5a00]" data-flag="left"><DoorOpen size={16} aria-hidden="true" /> {t('refuel.leftResult')}</p>
                        )}
                        {!correct && !result.flag && <p className="mt-2 text-[13.5px] font-bold text-[#5c6689]">{t('refuel.noHeart')}</p>}
                        {!correct && answerText && (
                          <div className="mt-2.5 rounded-xl bg-white p-2.5" style={{ border: '2px solid #c9d6ff' }} data-correct-answer>
                            <p className="text-[12px] font-black uppercase tracking-wider text-[#5c6689]">{t('refuel.correctAnswer')}</p>
                            <p className="mt-0.5 text-[18px] font-black"><RichText>{answerText}</RichText></p>
                          </div>
                        )}
                        {result.reveal?.explanation && (
                          <p className="mt-2 text-[14px] font-semibold leading-relaxed">
                            <span className="font-black text-[#2a50c8]">{t('refuel.why')} </span>
                            <RichText>{result.reveal.explanation}</RichText>
                          </p>
                        )}
                      </motion.div>
                    )}
                    {error && <p role="alert" className="mg-alert mt-3">{error}</p>}

                    {/* Pourquoi CETTE question : la raison du sélecteur, dite vraie (jamais « à renforcer » pour une révision). */}
                    {refuel.reason && (
                      <p className="mg-note mt-3 flex items-start gap-2 leading-snug" data-refuel-reason={refuel.reason}>
                        <Target size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
                        {t(`refuel.reason.${refuel.reason}`, { defaultValue: t('refuel.reason.review') })}
                      </p>
                    )}
                  </div>

                  {/* Les boutons : au pied de la carte, toujours visibles. */}
                  <div className="mg-refuel__foot">
                    {!result ? (
                      <button type="submit" form={formId} disabled={!ready} data-action="check" className="mg-btn mg-btn--go mg-btn--big min-w-[240px]">
                        {busy ? <Loader2 size={20} className="mg-spin" aria-hidden="true" /> : <Check size={22} strokeWidth={3.2} aria-hidden="true" />}
                        {busy ? t('refuel.checking') : t('refuel.check')}
                      </button>
                    ) : (
                      <>
                        {actions.map(({ key, label, icon: Icon, onClick, primary }) => (
                          <button key={key} type="button" onClick={onClick} disabled={busy} data-action={key} className={primary ? 'mg-btn mg-btn--go mg-btn--big min-w-[240px]' : 'mg-btn'}>
                            <Icon size={primary ? 22 : 18} aria-hidden="true" /> {label}
                          </button>
                        ))}
                        <button type="button" onClick={onClose} data-action="close" className="mg-btn mg-btn--quiet">
                          <Home size={16} aria-hidden="true" /> {closeLabel}
                        </button>
                      </>
                    )}
                  </div>
                </motion.article>
              </AnimatePresence>
            )}
          </main>
        </div>
      </Stage>
    </div>
  );
}
