/**
 * WHAT A STOP SHOWS (mockup tabs 4 and 5): the shelter's screen — a typed question, its field in its own shape
 * (`TemplateInput`, the practice's), « Valider » (Enter too) and « Pas sûr » — or a choice too long for a parcel as big
 * keys; the parcels' card above the balloons and the parcels themselves (the kit's `cj-parcel`). Every text of a question
 * is rendered by the practice's `RichText` (KaTeX for every symbol), the statement by `ExerciseStatement`, as the old page
 * did. After the server's verdict the same place says « Bravo ! On repart. », « Pas cette fois. On y reviendra
 * ensemble. » or « C’est noté. » — never the right answer.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import ExerciseStatement from '../../practice/ExerciseStatement';
import RichText from '../../practice/RichText';
import TemplateInput from '../../practice/answerTemplates/TemplateInput';
import { templateFor } from '../../practice/answerTemplates/templateFor';
import { canSubmit } from '../../dailyChallenge/challengeModel';
import { readLength } from './journeyModel';

const COLORS = { right: '#1d8f54', wrong: '#b0760a', unsure: '#5c6689' };
const BALLOONS = ['#ff8fb1', '#7ec8ff', '#ffd25e', '#b9a8ff'];
const letter = (k) => String.fromCharCode(65 + k);

/** Scales its content down (never up, never under ×0.6) until it fits its box: a stop never scrolls. */
function Fit({ children, className = '' }) {
  const box = useRef(null);
  const inner = useRef(null);
  const [k, setK] = useState(1);
  useLayoutEffect(() => {
    const measure = () => {
      if (!box.current || !inner.current) return;
      const bh = box.current.clientHeight;
      const bw = box.current.clientWidth;
      const ih = inner.current.scrollHeight;
      const iw = inner.current.scrollWidth;
      const next = Math.max(0.6, Math.min(1, bh / Math.max(1, ih), bw / Math.max(1, iw)));
      setK((was) => (Math.abs(was - next) < 0.01 ? was : next));
    };
    measure();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    if (ro && inner.current) ro.observe(inner.current);
    return () => ro?.disconnect();
  }, [children]);
  return (
    <div ref={box} className={className} style={{ height: '100%', width: '100%', display: 'flex', alignItems: 'center' }}>
      <div ref={inner} className="cj-fit" style={{ transform: `scale(${k})`, width: `${100 / k}%` }} data-cj-fit={k.toFixed(2)}>
        {children}
      </div>
    </div>
  );
}

function Verdict({ kind, big = true }) {
  const { t } = useTranslation('compass');
  return (
    <div className="cj-verdict" role="status" data-cj-verdict={kind}>
      <h2 className="cj-toon" style={{ color: COLORS[kind], fontSize: big ? 54 : 44 }}>
        {t(`feedback.${kind}`)}
      </h2>
      <p style={{ fontSize: big ? 22 : 21, fontWeight: 500 }}>{t(`feedback.${kind}Sub`)}</p>
    </div>
  );
}

function Statement({ content }) {
  const st = content?.statement;
  if (!st || !(st.content || st.formulas || st.table || st.figure)) return null;
  return (
    <div className="cj-statement">
      <ExerciseStatement content={st.content} visual={st.visual} formulas={st.formulas} table={st.table} figure={st.figure} />
    </div>
  );
}

/**
 * The shelter's screen. `stop` = { q (the server's pending question), mode: 'typed' | 'buttons', choices (dealt) },
 * `verdict` once the server answered, `onAnswer(value, unsure)`.
 */
export function ShelterScreen({ stop, verdict, busy, onAnswer }) {
  const { t } = useTranslation('compass');
  const q = stop.q.content?.question;
  const tpl = stop.mode === 'typed' && q ? templateFor(q) : null;
  const [value, setValue] = useState(null);
  const root = useRef(null);
  const ready = canSubmit(q, value);
  // the field is his at once: the caret is in it
  useEffect(() => {
    if (verdict) return undefined;
    const id = setTimeout(() => root.current?.querySelector('input[data-template-box]')?.focus(), 120);
    return () => clearTimeout(id);
  }, [verdict, stop.q.id]);
  const send = () => {
    if (busy || verdict || !ready) return;
    onAnswer(value, false);
  };
  return (
    <div ref={root} className="cj-screen" data-cj-screen={stop.mode}>
      {verdict ? (
        <Verdict kind={verdict} />
      ) : (
        <Fit>
          <Statement content={stop.q.content} />
          {q?.lead && (
            <p className="cj-lead">
              <RichText>{q.lead}</RichText>
            </p>
          )}
          {tpl?.kind !== 'gap' && (
            <p className="cj-ask">
              <RichText>{q?.statement ?? ''}</RichText>
            </p>
          )}
          {stop.mode === 'typed' && q && tpl && (
            <div className="cj-answer" data-cj-answer>
              <TemplateInput key={stop.q.id} template={tpl} question={q} onChange={setValue} disabled={busy} onEnter={send} ariaLabel={t('stop.answer')} />
              <span className="cj-typehint">{t('stop.typeHint')}</span>
            </div>
          )}
          {stop.mode === 'buttons' && (
            <div className="cj-choices">
              {stop.choices.map((c, k) => (
                <button key={c.id} type="button" className="cj-choice" disabled={busy} onClick={() => onAnswer({ choiceId: c.id }, false)} data-cj-choice={k}>
                  <b>{letter(k)}</b>
                  <span>
                    <RichText>{c.content}</RichText>
                  </span>
                </button>
              ))}
            </div>
          )}
          <div className="cj-acts">
            {stop.mode === 'typed' && (
              <button type="button" className="cj-btn is-y" disabled={!ready || busy} onClick={send} data-cj-check>
                {t('stop.check')}
              </button>
            )}
            <button type="button" className="cj-btn is-quiet" disabled={busy} onClick={() => onAnswer(null, true)} data-cj-unsure>
              {t('stop.unsure')}
            </button>
          </div>
        </Fit>
      )}
    </div>
  );
}

/** The parcels' card: the chapter, the question — then the verdict in its place. */
export function ZoneCard({ stop, verdict }) {
  const { t } = useTranslation('compass');
  const q = stop.q.content?.question;
  return (
    <div className="cj-zq cj-card" data-cj-zone-card>
      {verdict ? (
        <Verdict kind={verdict} big={false} />
      ) : (
        <>
          <h3>{t('ride.zoneKicker', { unit: stop.title })}</h3>
          {stop.q.content?.statement?.content && (
            <div className="cj-statement">
              <RichText>{stop.q.content.statement.content}</RichText>
            </div>
          )}
          {q?.lead && (
            <div className="cj-statement">
              <RichText>{q.lead}</RichText>
            </div>
          )}
          <p>
            <RichText>{q?.statement ?? ''}</RichText>
          </p>
        </>
      )}
    </div>
  );
}

/** The parcels on their balloons (kit2d's look): a click asks Zéro to jump under that one. */
export function Parcels({ choices, onWant }) {
  return choices.map((c, k) => (
    <button
      key={c.id}
      type="button"
      className={`cj-parcel${readLength(c.content) > 12 ? ' is-long' : ''}`}
      data-cj-parcel={k}
      data-cj-choice-id={c.id}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        onWant(k);
      }}
      style={{ translate: '2000px 0' }}
    >
      <svg className="cj-parcel__balloon" viewBox="-40 -50 80 120" aria-hidden="true">
        <path d="M0 34 q-6 14 4 22 q8 8 -2 14" fill="none" stroke="#5b6588" strokeWidth="2" />
        <ellipse cy="-4" rx="30" ry="36" fill={BALLOONS[k % 4]} stroke="#16203d" strokeWidth="3" />
        <path d="M-4 32 h8 l-4 6 Z" fill="#16203d" />
        <ellipse cx="-11" cy="-18" rx="7" ry="11" fill="#fff" opacity=".55" />
      </svg>
      <span className="cj-parcel__box">
        <b className="cj-parcel__k">{letter(k)}</b>
        <span className="cj-parcel__t">
          <RichText>{c.content}</RichText>
        </span>
      </span>
    </button>
  ));
}
