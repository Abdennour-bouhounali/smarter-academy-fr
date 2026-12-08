import { useCallback, useRef } from 'react';
import MathText from '../../lessons/common/components/MathText';

/**
 * « Vers le brevet » — the pieces every step uses: rich text, the marked statement, the robot's bar, confetti, the
 * sound, the chunky key. The pictures and the manipulations are the UNIT's (its `brevet.js`), never named here.
 */

/** Text with `$…$` maths. */
export function Rich({ children }) {
  return <MathText>{String(children ?? '')}</MathText>;
}

const MARK = /\[([dcg]):([^\]]+)\]/g;

/** A statement whose key words carry their role: `[d:…]` given, `[c:…]` condition, `[g:…]` asked. */
export function Statement({ text, alert }) {
  const out = [];
  let last = 0;
  for (const m of text.matchAll(MARK)) {
    if (m.index > last) out.push(<Rich key={`t${last}`}>{text.slice(last, m.index)}</Rich>);
    out.push(
      <span key={`k${m.index}`} className={`vb-kw vb-kw--${m[1]}${alert === m[1] ? ' is-alert' : ''}`}>
        {m[2]}
      </span>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(<Rich key={`t${last}`}>{text.slice(last)}</Rich>);
  return <div className="vb-statement">{out}</div>;
}

/** The robot: its eyes and mouth follow `mood` — idle, oops, think, win. */
function Robot({ mood = 'idle' }) {
  return (
    <svg className="vb-robot" data-mood={mood} viewBox="0 0 80 80" aria-hidden="true">
      <path className="vb-robot__head" d="M40 12V4" />
      <circle className="vb-robot__eye" cx="40" cy="4" r="3" />
      <rect className="vb-robot__head" x="8" y="12" width="64" height="58" rx="18" />
      <circle className="vb-robot__eye vb-robot__eye--l" cx="28" cy="36" r="6" />
      <circle className="vb-robot__eye vb-robot__eye--r" cx="52" cy="36" r="6" />
      <path className="vb-robot__mouth" data-for="idle" d="M30 54h20" />
      <path className="vb-robot__mouth" data-for="oops" d="M35 55a5 5 0 1 0 10 0a5 5 0 1 0 -10 0" />
      <path className="vb-robot__mouth" data-for="think" d="M30 55q5 -5 10 0t10 0" />
      <path className="vb-robot__mouth" data-for="win" d="M27 50q13 16 26 0" />
    </svg>
  );
}

/** The bottom bar: the robot says ONE thing; the action of the moment stands at its right. */
export function Bar({ mood, say, children }) {
  return (
    <div className="vb-bar">
      <div className="vb-bot">
        <Robot mood={mood} />
        <div className="vb-bubble" aria-live="polite">
          <Rich>{say}</Rich>
        </div>
      </div>
      <div className="vb-actions">{children}</div>
    </div>
  );
}

const CONFETTI = ['#ffd23f', '#ff6fa8', '#3be8d8', '#6f5cff', '#ffffff'];

/** A burst of paper, once per change of `run`. */
export function Confetti({ run }) {
  if (!run) return null;
  return (
    <div className="vb-confetti" key={run} aria-hidden="true">
      {Array.from({ length: 46 }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            background: CONFETTI[i % 5],
            '--dx': `${(i % 7) * 18 - 54}px`,
            '--rot': `${i * 53}deg`,
            animationDelay: `${(i % 9) * 40}ms`,
          }}
        />
      ))}
    </div>
  );
}

const NOTES = {
  tap: [[330, 0]],
  good: [
    [523, 0],
    [659, 0.09],
  ],
  bad: [
    [220, 0],
    [170, 0.12],
  ],
  win: [
    [523, 0],
    [659, 0.1],
    [784, 0.2],
    [1046, 0.32],
  ],
};

/** Short notes on the student's own gesture, only while the sound is on. */
export function useSound(on) {
  const ctx = useRef(null);
  return useCallback(
    (kind) => {
      if (!on || typeof window === 'undefined') return;
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      ctx.current = ctx.current || new Audio();
      const audio = ctx.current;
      if (audio.state === 'suspended') audio.resume(); // a browser keeps it asleep until a touch
      for (const [freq, at] of NOTES[kind] ?? []) {
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        const t = audio.currentTime + at;
        osc.type = 'triangle';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.3, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        osc.connect(gain).connect(audio.destination);
        osc.start(t);
        osc.stop(t + 0.2);
      }
    },
    [on],
  );
}

/** A chunky key. */
export function Key({ children, kind = 'main', ...rest }) {
  return (
    <button type="button" className={`vb-key vb-key--${kind}`} {...rest}>
      {children}
    </button>
  );
}
