/**
 * THE NOTEBOOK'S REVIEW: ONE CARD (founder, 2026-12-17: « redesign all the remaining pages ») — a big index card on the
 * desk: on its front Zéro's question and the lines where he writes what he remembers; he turns it over, and reads his
 * own note beside his answer, then says « Je la connais » or « À revoir plus tard ». The pile beside it is what remains.
 *
 * The page (`features/practice/notebook/space/ReviewSession`) keeps the queue, the answer and the requests; this
 * screen draws the step it is handed. Nothing scrolls but a note or an answer longer than its side of the card.
 */
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fx } from '../../sound/service';
import NotebookContent from '../practice/notebook/NotebookContent';
import PortStage, { Draw, Scene, ZeroArt } from './PortStage';
import { PortHead } from './PortKit';
import { TYPE_HUE, closedBook, deskFront, pile } from './cahierArt';
import { useHat } from './useHat';
import './portCahier.css';

const T = {
  back: 'Mon cahier',
  wait: 'Tes cartes arrivent…',
  left: (n) => (n === 0 ? 'Dernière carte' : `Encore ${n} carte${n > 1 ? 's' : ''}`),
};

/**
 * @param {string} backTo  the notebook, on its « à revoir » view
 * @param {string} doneTo  the notebook
 * @param {'loading'|'error'|'empty'|'done'|'ask'} state
 * @param {string|null} error
 * @param {{ current: number, total: number }|null} progress
 * @param {string} prompt  Zéro's question
 * @param {string} typeId  the note's type  @param {string} trailLine  where it comes from
 * @param {string} answer  @param {(text: string) => void} onAnswer
 * @param {boolean} revealed  @param {() => void} onReveal  @param {() => void} onSkip
 * @param {{ title: string|null, content: string }|null} note
 * @param {boolean} busy  @param {() => void} onKnown  @param {() => void} onAgain
 * @param {number} doneCount  notes gone through, for the last screen
 */
export default function HubReview({ backTo, doneTo, state, error = null, progress = null, prompt = '', typeId = 'note', trailLine = '', answer = '', onAnswer, revealed = false, onReveal, onSkip, note = null, busy = false, onKnown, onAgain, doneCount = 0 }) {
  const { t } = useTranslation('student');
  const r = (key, opts) => t(`notebook.space.review.${key}`, opts);
  const [hat] = useHat();
  const ask = state === 'ask';
  const left = ask && progress ? progress.total - progress.current : 0;
  const played = (name, go) => () => {
    fx(name);
    go();
  };

  // the keyboard follows the card: on its back once it is turned over, on the lines of the next one
  const card = useRef(null);
  const step = `${progress?.current ?? 0}${revealed ? 'b' : 'a'}`;
  const was = useRef(step);
  const [down, setDown] = useState(null); // the card that has finished moving
  useEffect(() => {
    if (was.current === step) return;
    was.current = step;
    (card.current?.querySelector('textarea') ?? card.current)?.focus({ preventScroll: true });
  }, [step]);

  return (
    <PortStage screen="revision" data-nb-review={ask ? '' : undefined}>
      <Scene aria-hidden="true">
        <Draw html={deskFront() + (ask ? pile(1150, 512, left) : state === 'loading' ? '' : closedBook(992, 628) + (doneCount > 0 ? pile(590, 600, doneCount) : ''))} />
      </Scene>
      <PortHead back={{ to: backTo, label: T.back }} title={r('title')} />

      {!ask && (
        <div className="pt-rvend" aria-busy={state === 'loading'} role="status">
          {state === 'loading' && <p>{T.wait}</p>}
          {state === 'error' && (
            <p className="pt-err" role="alert">
              {error}
            </p>
          )}
          {state === 'empty' && (
            <div data-nb-review-empty>
              <h2>{r('nothingTitle')}</h2>
              <p>{r('nothingBody')}</p>
            </div>
          )}
          {state === 'done' && (
            <div data-nb-review-done>
              <h2>{r('doneTitle')}</h2>
              <p>{r('doneBody', { count: doneCount })}</p>
            </div>
          )}
          {state !== 'loading' && (
            <Link className="pt-go" to={doneTo}>
              {r('back')}
            </Link>
          )}
        </div>
      )}
      <ZeroArt className={`pt-rvzero${ask ? '' : ' pt-rvbig'}`} pose={state === 'done' ? 'cheer' : ask ? 'point' : 'hello'} hat={hat} />

      {ask && (
        <>
          {progress && (
            <p className="pt-rvleft">
              <b data-nb-review-progress>{r('progress', progress)}</b>
              {T.left(left)}
            </p>
          )}
          <div className="pt-rvplace">
            <section key={step} ref={card} className={`pt-rvcard${down === step ? '' : revealed ? ' pt-turned' : ' pt-dealt'}`} onAnimationEnd={() => setDown(step)} tabIndex={-1} aria-label={prompt}>
              {revealed && <i className="pt-rvfront" aria-hidden="true" />}
              <div className="pt-rvside">
                <p className="pt-rvtop">
                  <span className="pt-chip" style={{ background: TYPE_HUE[typeId] }}>
                    {t(`notebook.space.types.${typeId}`)}
                  </span>
                  {trailLine && <span className="pt-one">{trailLine}</span>}
                </p>
                {!revealed ? (
                  <div className="pt-rvask">
                    <p className="pt-mut">{r('eyebrow')}</p>
                    <h2 className="pt-cut3" role="status">
                      {prompt}
                    </h2>
                    <label htmlFor="pt-rv-answer">{r('answerLabel')}</label>
                    <textarea id="pt-rv-answer" value={answer} onChange={(event) => onAnswer(event.target.value)} placeholder={r('answerPlaceholder')} data-nb-review-answer />
                  </div>
                ) : (
                  <div className="pt-rvtwo">
                    <section className="pt-rvmine">
                      <h3>{r('myAnswer')}</h3>
                      <p>{answer.trim() || '—'}</p>
                    </section>
                    <section className="pt-rvnote" data-nb-look="game" data-nb-review-note>
                      <h3>{r('myNote')}</h3>
                      {note?.title && <h2>{note.title}</h2>}
                      <NotebookContent content={note?.content ?? ''} />
                    </section>
                  </div>
                )}
              </div>
            </section>
          </div>
          {error && (
            <p className="pt-err pt-rverr" role="alert">
              {error}
            </p>
          )}
          <div className="pt-rvkeys">
            {!revealed ? (
              <>
                <button type="button" className="pt-go" onClick={played('card', onReveal)} data-nb-review-reveal>
                  {r('reveal')}
                </button>
                <button type="button" className="pt-go pt-quiet" onClick={played('press', onSkip)} data-nb-review-skip>
                  {r('skip')}
                </button>
              </>
            ) : (
              <>
                <button type="button" className="pt-go" onClick={onKnown} disabled={busy} data-nb-review-known>
                  {r('known')}
                </button>
                <button type="button" className="pt-go pt-quiet" onClick={onAgain} disabled={busy} data-nb-review-again>
                  {r('again')}
                </button>
              </>
            )}
          </div>
        </>
      )}
    </PortStage>
  );
}
