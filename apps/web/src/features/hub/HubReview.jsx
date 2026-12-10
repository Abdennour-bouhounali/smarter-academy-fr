/**
 * THE NOTEBOOK'S REVIEW AS A PLACE (owner, 2026-12-09: the notebook « redesigned and integrated for the student ») —
 * Zéro asks what he wrote; he types what he remembers, then turns his own note over beside his answer and says
 * « Je la connais » or « À revoir plus tard ».
 *
 * The page (`features/practice/notebook/space/ReviewSession`) keeps the queue, the answer and the requests; this
 * screen draws the step it is handed. Nothing scrolls but a note or an answer longer than its sheet.
 */
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import HubStage, { Scene, Zero } from './HubStage';
import { roomScene } from './hubArtPages';
import NotebookContent from '../practice/notebook/NotebookContent';
import './hubPages.css';

const T = { back: '‹ Mon cahier' };
const TYPE_TAG = { erreur: 'hb-c', question: 'hb-p', resume: 'hb-q', rappel: 'hb-s', astuce: 'hb-g' };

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
  const scene = useMemo(() => roomScene(0), []);
  const ask = state === 'ask';
  const says = ask ? prompt : state === 'empty' ? r('nothingTitle') : state === 'done' ? r('doneTitle') : '';

  return (
    <HubStage screen="revision" data-nb-review={ask ? '' : undefined}>
      <Scene html={scene} />
      <div className="hb-hud">
        <Link className="hb-btn" to={backTo} data-nb-back>
          {T.back}
        </Link>
        <h1 className="hb-toon">{r('title')}</h1>
        <span className="hb-sp" />
        {ask && progress && (
          <span className="hb-chip" data-nb-review-progress>
            {r('progress', progress)}
          </span>
        )}
      </div>

      <Zero className="hb-z-rv" wave={!ask} />
      {says && (
        <div className="hb-bubble hb-b-rv hb-left" role="status">
          {ask && <small>{r('eyebrow')}</small>}
          <b>{says}</b>
        </div>
      )}

      <div className="hb-card hb-rv" aria-busy={state === 'loading'}>
        {state === 'error' && (
          <p className="hb-err" role="alert">
            {error}
          </p>
        )}
        {state === 'empty' && (
          <div className="hb-rvend" data-nb-review-empty>
            <p>{r('nothingBody')}</p>
            <Link className="hb-btn hb-y" to={doneTo}>
              {r('back')}
            </Link>
          </div>
        )}
        {state === 'done' && (
          <div className="hb-rvend" data-nb-review-done>
            <p>{r('doneBody', { count: doneCount })}</p>
            <Link className="hb-btn hb-y" to={doneTo}>
              {r('back')}
            </Link>
          </div>
        )}
        {ask && (
          <>
            <div className="hb-meta">
              <span className={`hb-tg ${TYPE_TAG[typeId] ?? ''}`}>{t(`notebook.space.types.${typeId}`)}</span>
              {trailLine && <span className="hb-one">{trailLine}</span>}
            </div>
            {!revealed ? (
              <>
                <label className="hb-lbl" htmlFor="hb-rv-answer">
                  {r('answerLabel')}
                </label>
                <textarea id="hb-rv-answer" className="hb-fld hb-rvtext" value={answer} onChange={(event) => onAnswer(event.target.value)} placeholder={r('answerPlaceholder')} data-nb-review-answer />
                <div className="hb-rvkeys">
                  <button type="button" className="hb-btn hb-y" onClick={onReveal} data-nb-review-reveal>
                    {r('reveal')}
                  </button>
                  <button type="button" className="hb-btn" onClick={onSkip} data-nb-review-skip>
                    {r('skip')}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="hb-rvtwo">
                  <section className="hb-rvmine">
                    <h3>{r('myAnswer')}</h3>
                    <p>{answer.trim() || '—'}</p>
                  </section>
                  <section className="hb-rvnote" data-nb-look="game" data-nb-review-note>
                    <h3>{r('myNote')}</h3>
                    {note?.title && <b>{note.title}</b>}
                    <NotebookContent content={note?.content ?? ''} />
                  </section>
                </div>
                {error && (
                  <p className="hb-err" role="alert">
                    {error}
                  </p>
                )}
                <div className="hb-rvkeys">
                  <button type="button" className="hb-btn hb-y" onClick={onKnown} disabled={busy} data-nb-review-known>
                    {r('known')}
                  </button>
                  <button type="button" className="hb-btn" onClick={onAgain} disabled={busy} data-nb-review-again>
                    {r('again')}
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </HubStage>
  );
}
