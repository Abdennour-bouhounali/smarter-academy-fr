/**
 * « TON CONTRÔLE, ÇA S'EST PASSÉ COMMENT ? » — ONE light question in Zéro's bubble, the first time he comes after the
 * day of a test he announced (`plan.testAfter`, the server's). Three faces drawn in code; the answer is his own (never
 * the parent's) and only keeps (« moyen », « pas terrible ») or drops the chapter at the top of his plan.
 */
import { useState } from 'react';
import { sendTestFeeling } from '../../services/planService';
import { fx } from '../../sound/service';
import { T } from './text';

const MOUTH = { good: 'M-7 5 Q0 11 7 5', medium: 'M-7 6 L7 6', bad: 'M-7 8 Q0 2 7 8' };

function Face({ kind }) {
  return (
    <svg viewBox="-14 -14 28 28" aria-hidden="true">
      <circle r="12.5" fill="#ffd25e" stroke="#16203d" strokeWidth="2" />
      <circle cx="-4.5" cy="-3" r="1.8" fill="#16203d" />
      <circle cx="4.5" cy="-3" r="1.8" fill="#16203d" />
      <path d={MOUTH[kind]} fill="none" stroke="#16203d" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function TestFeeling({ plan, token, setPlan }) {
  const [busy, setBusy] = useState(false);
  const ask = plan?.testAfter;
  if (!ask) return null;
  const answer = async (feeling) => {
    if (busy) return;
    setBusy(true);
    fx('press');
    try {
      const next = await sendTestFeeling(token, feeling);
      if (next) setPlan(next);
    } catch {
      /* he can answer next time */
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="pl-feel" data-plan-feel>
      <p>{T.feel.ask(ask.unit?.title ?? '')}</p>
      <div className="pl-feel-row">
        {['good', 'medium', 'bad'].map((k) => (
          <button key={k} type="button" disabled={busy} onClick={() => answer(k)} data-plan-feel-answer={k}>
            <Face kind={k} />
            {T.feel[k]}
          </button>
        ))}
      </div>
    </div>
  );
}
