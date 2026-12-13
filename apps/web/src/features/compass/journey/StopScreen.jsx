/**
 * WHAT A STOP SHOWS — every question is asked here, Zéro standing at the shelter (owner, 2026-12-13: « the robot-velo
 * must always stops in every question »). The shelter's screen holds:
 *   - a typed question: its field in its own shape (`TemplateInput`, the practice's), « Valider » (Enter too), « Pas sûr »;
 *   - a choice: the balloon PARCELS hung in the screen, dealt in a new order at each display — he clicks one, or picks it
 *     with ← → and Entrée, or 1 2 3 4 — or, when a choice is too long for a parcel, the big keys; « Pas sûr » in both;
 *   - after EVERY answer, THE FEEDBACK CARD (owner: « always gives the feedback … specially when it is wrong, giving the
 *     rule »): the verdict, then the server's `feedback` — his answer as he gave it, the bank's remark, « 💡 La règle »;
 *     right: « Ta méthode ». Never the expected answer, never which choice was right. It stays until his « On repart ▶ »
 *     (Entrée / espace too), and it fits the screen: the font shrinks by steps, then a text is cut at a sentence end.
 * Every text is rendered by the practice's `RichText` (KaTeX for every symbol), the statement by `ExerciseStatement`.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import ExerciseStatement from '../../practice/ExerciseStatement';
import RichText from '../../practice/RichText';
import TemplateInput from '../../practice/answerTemplates/TemplateInput';
import { templateFor } from '../../practice/answerTemplates/templateFor';
import { canSubmit } from '../../dailyChallenge/challengeModel';
import { readLength } from './journeyModel';
import { fitPlan } from './feedback';

const COLORS = { right: '#1d8f54', wrong: '#b0760a', unsure: '#5c6689' };
const BALLOONS = ['#ff8fb1', '#7ec8ff', '#ffd25e', '#b9a8ff'];
const letter = (k) => String.fromCharCode(65 + k);
const PICK_MS = 420;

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

function Statement({ content }) {
  const st = content?.statement;
  if (!st || !(st.content || st.formulas || st.table || st.figure)) return null;
  return (
    <div className="cj-statement">
      <ExerciseStatement content={st.content} visual={st.visual} formulas={st.formulas} table={st.table} figure={st.figure} />
    </div>
  );
}

const typing = (e) => ['INPUT', 'TEXTAREA'].includes(e.target?.tagName) || e.target?.isContentEditable;

/** The parcels hung in the shelter's screen: a click, ← → and Entrée, or 1 2 3 4. */
function ShelterParcels({ choices, busy, onPick }) {
  const { t } = useTranslation('compass');
  const [sel, setSel] = useState(0);
  const [picked, setPicked] = useState(-1);
  const pick = (k) => {
    if (busy || picked >= 0 || !choices[k]) return;
    setPicked(k);
    setSel(k);
    onPick(k);
  };
  const pickRef = useRef(pick);
  pickRef.current = pick;
  useEffect(() => {
    const key = (e) => {
      if (typing(e) || e.repeat) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSel((s) => (s + 1) % choices.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSel((s) => (s - 1 + choices.length) % choices.length);
      } else if (/^[1-4]$/.test(e.key)) pickRef.current(Number(e.key) - 1);
      else if (e.key === 'Enter' && e.target?.tagName !== 'BUTTON') {
        e.preventDefault();
        setSel((s) => {
          pickRef.current(s);
          return s;
        });
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [choices.length]);
  return (
    <>
      <div className="cj-sparcels" role="group" aria-label={t('stop.pickHint')}>
        {choices.map((c, k) => (
          <button
            key={c.id}
            type="button"
            className={`cj-sparcel${sel === k ? ' is-sel' : ''}${picked === k ? ' is-picked' : ''}${picked >= 0 && picked !== k ? ' is-off' : ''}${readLength(c.content) > 12 ? ' is-long' : ''}`}
            style={{ '--d': k * 160 }}
            disabled={busy}
            onClick={() => pick(k)}
            onMouseEnter={() => setSel(k)}
            data-cj-sparcel={k}
            data-cj-choice-id={c.id}
          >
            <svg className="cj-sparcel__balloon" viewBox="-40 -50 80 112" aria-hidden="true">
              <path d="M0 34 q-6 12 4 20 q8 6 -2 10" fill="none" stroke="#5b6588" strokeWidth="2" />
              <ellipse cy="-4" rx="30" ry="36" fill={BALLOONS[k % 4]} stroke="#16203d" strokeWidth="3" />
              <path d="M-4 32 h8 l-4 6 Z" fill="#16203d" />
              <ellipse cx="-11" cy="-18" rx="7" ry="11" fill="#fff" opacity=".55" />
            </svg>
            <span className="cj-sparcel__box">
              <b className="cj-sparcel__k">{k + 1}</b>
              <span className="cj-sparcel__t">
                <RichText>{c.content}</RichText>
              </span>
            </span>
          </button>
        ))}
      </div>
      <p className="cj-typehint">{t('stop.pickHint')}</p>
    </>
  );
}

/**
 * The shelter's screen. `stop` = { q (the server's pending question), mode: 'typed' | 'parcels' | 'buttons', choices
 * (dealt) }, `onAnswer(value, unsure, k)` (k: the parcel or key chosen).
 */
export function ShelterScreen({ stop, busy, onAnswer, onPick }) {
  const { t } = useTranslation('compass');
  const q = stop.q.content?.question;
  const tpl = stop.mode === 'typed' && q ? templateFor(q) : null;
  const [value, setValue] = useState(null);
  const root = useRef(null);
  const ready = canSubmit(q, value);
  // the field is his at once: the caret is in it
  useEffect(() => {
    const id = setTimeout(() => root.current?.querySelector('input[data-template-box]')?.focus(), 120);
    return () => clearTimeout(id);
  }, [stop.q.id]);
  const send = () => {
    if (busy || !ready) return;
    onAnswer(value, false, null);
  };
  const choose = (k) => {
    onPick?.(k);
    setTimeout(() => onAnswer({ choiceId: stop.choices[k].id }, false, k), PICK_MS);
  };
  return (
    <div ref={root} className={`cj-screen is-${stop.mode}`} data-cj-screen={stop.mode}>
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
        {stop.mode === 'parcels' && <ShelterParcels key={stop.q.id} choices={stop.choices} busy={busy} onPick={choose} />}
        {stop.mode === 'buttons' && (
          <div className="cj-choices">
            {stop.choices.map((c, k) => (
              <button key={c.id} type="button" className="cj-choice" disabled={busy} onClick={() => onAnswer({ choiceId: c.id }, false, k)} data-cj-choice={k}>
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
          <button type="button" className="cj-btn is-quiet" disabled={busy} onClick={() => onAnswer(null, true, null)} data-cj-unsure>
            {t('stop.unsure')}
          </button>
        </div>
      </Fit>
    </div>
  );
}

/**
 * THE FEEDBACK CARD, in the shelter's screen after every answer. `blocks` = feedbackBlocks(...) (feedback.js). It
 * measures itself and takes the next `fitPlan` step while it overflows; only « On repart ▶ » (Entrée / espace) leaves.
 */
export function FeedbackCard({ blocks, onGo }) {
  const { t } = useTranslation('compass');
  const { kind } = blocks;
  const [step, setStep] = useState(0);
  const box = useRef(null);
  const body = useRef(null);
  const plan = fitPlan(step, { text: blocks.method ?? blocks.text, rule: blocks.rule });
  useLayoutEffect(() => {
    const b = body.current;
    if (!b || plan.last) return;
    // the height only: a formula's own overflow (KaTeX struts) must not cut the text
    // step + 1, not a running count: two renders measuring the same step ask for the same next one
    if (b.scrollHeight > b.clientHeight + 1) setStep(step + 1);
  });
  // the formulas' fonts may arrive after the first measure: measure again then
  const [, setFonts] = useState(0);
  useEffect(() => {
    let on = true;
    document.fonts?.ready?.then(() => on && setFonts((n) => n + 1));
    return () => {
      on = false;
    };
  }, []);
  const goRef = useRef(onGo);
  goRef.current = onGo;
  useEffect(() => {
    const id = setTimeout(() => box.current?.querySelector('[data-cj-go]')?.focus(), 60);
    const key = (e) => {
      if (e.repeat || typing(e)) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        goRef.current();
      }
    };
    // the key that gave the answer is not the one that leaves
    const on = setTimeout(() => window.addEventListener('keydown', key), 250);
    return () => {
      clearTimeout(id);
      clearTimeout(on);
      window.removeEventListener('keydown', key);
    };
  }, []);
  const sub = kind === 'unsure' || blocks.fallback ? t(`feedback.${kind}Sub`) : null;
  return (
    <div ref={box} className={`cj-screen cj-fb is-${kind}`} role="status" data-cj-feedback={kind} data-cj-fit-step={step}>
      <div ref={body} className="cj-fb__body" style={{ fontSize: `${(20 * plan.scale).toFixed(2)}px` }}>
        <h2 className="cj-toon cj-fb__verdict" style={{ color: COLORS[kind] }} data-cj-verdict={kind}>
          {t(`feedback.${kind}`)}
        </h2>
        {sub && <p className="cj-fb__sub">{sub}</p>}
        {blocks.yours && (
          <p className="cj-fb__yours" data-cj-yours>
            <span>{t('feedback.yours')}</span> <RichText>{blocks.yours}</RichText>
          </p>
        )}
        {plan.text && (
          <div className="cj-fb__text" data-cj-fb-text>
            {kind === 'right' && <b className="cj-fb__label">{t('feedback.method')}</b>}
            <RichText>{plan.text}</RichText>
          </div>
        )}
        {plan.rule && (
          <div className="cj-fb__rule" data-cj-fb-rule>
            <b className="cj-fb__label">{t('feedback.rule')}</b>
            <RichText>{plan.rule}</RichText>
          </div>
        )}
      </div>
      <div className="cj-fb__go">
        <button type="button" className="cj-btn is-y is-big" onClick={() => onGo()} data-cj-go>
          {t('feedback.go')}
        </button>
      </div>
    </div>
  );
}

