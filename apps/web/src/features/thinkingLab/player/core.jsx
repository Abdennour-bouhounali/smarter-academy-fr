/**
 * WHAT A VOICED CHALLENGE AND A LESSON OF METHOD SHARE (THINKING_LAB.md « Voiced challenges », « Lessons of method »):
 * one stage of 1366 × 732 scaled to what the shell leaves, one voice at a time that no step cuts (only his gesture),
 * the director's screen (Zéro's bubble, the thinker's, a notebook, the zone where he acts, the rule window), the bar
 * on top. `VoicedChallenge` and `VoicedLesson` lay these out; neither re-writes them.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import '../../hub/port.css';
import './player.css';
import MathText from '../../../lessons/common/components/MathText';
import { useFullscreen } from '../../../lessons/common/classroom/useFullscreen';
import { playSfx } from '../../../lessons/common/utils/playEffect';
import { say as soundSay, setSoundPrefs, soundPrefs, stopVoice, subscribeSound } from '../../../sound/service';
import { createDirector, typedInteger } from './director';
import { createClips, readingTime } from './clips';
import { useHat } from '../../hub/useHat';
import { zeroStanding } from './art';
import { harbourOfTheLab } from './coverArt';

const W = 1366;
const H = 732;
/** The effects a script or a scene may ask for → the recordings of the one sound system. */
const FX = { tap: 'stepTick', up: 'tooth', down: 'slide', win: 'win', jot: 'tick' };
export const fx = (name) => playSfx(FX[name] ?? name);

export const Art = ({ html, ...props }) => <div {...props} dangerouslySetInnerHTML={{ __html: html }} />;
/** A sentence on screen: its formulas between dollars are typeset (owner: KaTeX for every symbol). */
// French spacing at display: no « ? », « ! », « ; », « : », « » », « € » or « % » starts a line alone. Formulas ($…$) are left as written.
export const typo = (text) =>
  String(text)
    .split('$')
    .map((part, i) => (i % 2 ? part : part.replace(/ (?=[?!;:»])/g, '\u00a0').replace(/« /g, '«\u00a0').replace(/(\d) (?=[€%])/g, '$1\u00a0')))
    .join('$');
export const Said = ({ children }) => {
  const text = typo(children);
  return text.includes('$') ? <MathText>{text}</MathText> : text;
};

/** The stage fills what the shell leaves, scaled; the whole screen on the full-screen key. */
export function useStage() {
  const root = useRef(null);
  const [box, setBox] = useState({ k: 1, x: 0, y: 0, h: H });
  const { isFullscreen, request, exit, supported } = useFullscreen(root);
  useLayoutEffect(() => {
    const fit = () => {
      const el = root.current;
      if (!el) return;
      const w = el.clientWidth;
      const h = isFullscreen ? window.innerHeight : Math.max(320, window.innerHeight - el.getBoundingClientRect().top);
      const k = Math.min(w / W, h / H);
      setBox({ k, x: (w - W * k) / 2, y: (h - H * k) / 2, h });
    };
    fit();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    if (root.current) ro?.observe(root.current);
    window.addEventListener('resize', fit);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, [isFullscreen]);
  return { root, box, isFullscreen, canFull: supported, toggleFull: () => (isFullscreen ? exit() : request()) };
}

/**
 * The player: the voice, what is on the screen, and a director bound to both and to the scene (`sceneRef`).
 * `lines`: every sentence that may be said now (id → { who, text, say? }) · `thoughts`: the thinker's labels ·
 * `on`: { statement, search, card, at(i) } — what the screen that uses the player does of these beats.
 */
export function usePlayer({ fetchClip, lines, thoughts = [], on = {} }) {
  const [bubble, setBubble] = useState(null); // Zéro's: { text, mood }
  const [sophie, setSophie] = useState(null); // the thinker's: { label, text }
  const [talking, setTalking] = useState(null);
  const [thought, setThought] = useState(-1);
  const [notebook, setNotebook] = useState([]);
  const [zone, setZone] = useState(null);
  const [typed, setTyped] = useState('');
  const [rule, setRule] = useState(null); // { title, items, shown }
  const [voiceOn, setVoiceOn] = useState(() => soundPrefs().voice);
  useEffect(() => subscribeSound((p) => setVoiceOn(p.voice)), []);

  const live = useRef({});
  live.current = { lines, thoughts, on };
  const thoughtName = useRef('');
  const clips = useMemo(() => createClips(fetchClip), [fetchClip]);
  useEffect(() => () => clips.dispose(), [clips]);
  const cur = useRef({ done: null, timer: null, last: null });

  const hush = useCallback(() => {
    const c = cur.current;
    const d = c.done;
    c.done = null;
    clearTimeout(c.timer);
    stopVoice();
    d?.();
  }, []);

  const lineOf = (ref) => (typeof ref === 'string' ? { id: ref, ...live.current.lines[ref] } : ref);

  /** A sentence put on the screen WITHOUT its voice (he comes back where he left: it was already said). */
  const show = useCallback((ref, mood) => {
    const line = lineOf(ref);
    if (!line?.text) return;
    cur.current.last = line;
    if (line.who === 's') setSophie({ label: thoughtName.current, text: line.text });
    else setBubble({ text: line.text, mood: mood ?? null });
  }, []);

  /** One sentence: its bubble, its voice. The promise holds until its last word, or until his gesture. */
  const speak = useCallback(
    (ref, mood) => {
      const line = lineOf(ref);
      if (!line?.text) return Promise.resolve();
      hush(); // one voice at a time: what was being said ends here
      const c = cur.current;
      show(line, mood);
      if (mood === 'good') playSfx('correct');
      if (mood === 'bad') playSfx('notyet');
      setTalking(line.who);
      return new Promise((resolve) => {
        let over = false;
        const end = () => {
          if (over) return;
          over = true;
          if (c.done === end) {
            c.done = null;
            setTalking(null);
          }
          resolve();
        };
        c.done = end;
        const read = () => {
          if (!over) c.timer = setTimeout(end, readingTime(line.text));
        };
        clips.url(line.id).then((url) => {
          if (over) return;
          if (!url) return read();
          soundSay([url]).then((played) => (played ? end() : read()));
        });
      });
    },
    [clips, hush, show],
  );

  const again = useCallback(() => {
    const l = cur.current.last;
    if (l && !cur.current.done) speak(l, null);
  }, [speak]);

  const sceneRef = useRef(null);
  const picker = useRef(null);
  const pick = useCallback((value) => {
    const p = picker.current;
    picker.current = null;
    p?.(value);
  }, []);

  const director = useMemo(
    () =>
      createDirector({
        ui: {
          say: (id, mood) => speak(id, mood),
          show,
          hush,
          wait: (ms) => new Promise((r) => setTimeout(r, ms)),
          thought: (i) => {
            thoughtName.current = live.current.thoughts[i] ?? '';
            setThought(i);
          },
          jot: (j) => {
            fx('jot');
            setNotebook((n) => [...n, j]);
          },
          strike: (as) => setNotebook((n) => n.map((j) => (j.as === as ? { ...j, struck: true } : j))),
          statement: () => live.current.on.statement?.(),
          search: () => live.current.on.search?.(),
          card: () => {
            fx('win');
            live.current.on.card?.();
          },
          rule: (r) => setRule(r ? { title: r.title, items: r.items, shown: 0 } : null),
          reveal: (n) => setRule((r) => (r ? { ...r, shown: Math.max(r.shown, n + 1) } : r)),
          at: (i) => live.current.on.at?.(i),
          zone: (z) => {
            setTyped('');
            setZone(z);
          },
          pick: () => new Promise((r) => (picker.current = r)),
          mark: (i, s) => setZone((z) => (z?.options ? { ...z, lock: s === 'yes', options: z.options.map((o, k) => (k === i ? { ...o, state: s } : o)) } : z)),
          fx,
        },
        scene: {
          do: (name, args) => sceneRef.current?.do(name, args) ?? Promise.resolve(),
          act: (name, args, ctx) => sceneRef.current?.act(name, args, ctx) ?? Promise.resolve(),
          settle: (name, args) => sceneRef.current?.settle?.(name, args) ?? Promise.resolve(),
        },
      }),
    [speak, show, hush],
  );
  useEffect(() => () => director.cut(), [director]);

  /** An empty screen for a new script: no bubble, no notebook, nothing asked. */
  const clear = useCallback(() => {
    setBubble(null);
    setSophie(null);
    setNotebook([]);
    setZone(null);
    setRule(null);
    setThought(-1);
    thoughtName.current = '';
  }, []);

  const toggleVoice = () => {
    if (voiceOn) hush();
    setSoundPrefs({ voice: !voiceOn });
  };

  return { bubble, setBubble, sophie, talking, thought, notebook, zone, setZone, typed, setTyped, rule, voiceOn, toggleVoice, clips, cur, hush, show, speak, again, pick, director, sceneRef, clear };
}

/** The bar on top: back to where he came from, what this is, then the three keys (say again, voice, full screen). */
export function Hud({ t, back, backLabel, chip, player, stage, children }) {
  return (
    <div className="tlp-hud">
      <Link className="tlp-back" to={back}>
        {backLabel}
      </Link>
      <b className="tlp-what">{chip}</b>
      <span className="sp" />
      {children}
      <button type="button" className="tlp-disc" title={t('voiced.again')} aria-label={t('voiced.again')} onClick={player.again}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12a8 8 0 108-8H7M10 1L7 4l3 3" /></svg>
      </button>
      <button type="button" className={`tlp-disc${player.voiceOn ? '' : ' off'}`} title={t('voiced.voice')} aria-label={t('voiced.voice')} aria-pressed={player.voiceOn} data-tl-voice onClick={player.toggleVoice}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="var(--c2)" /><path d="M17 9a4 4 0 010 6" /></svg>
      </button>
      {stage.canFull && (
        <button type="button" className="tlp-disc" title={t('voiced.full')} aria-label={t('voiced.full')} onClick={stage.toggleFull}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
        </button>
      )}
    </div>
  );
}

/**
 * The opening and the end: the port, and a sign in the light. `mark`: what is pinned on top of the sign (a number, a
 * letter, the lab's eye); `won`: Zéro cheers.
 */
export function Cover({ mark = null, won = false, children, ...marks }) {
  const [hat] = useHat();
  const html = useMemo(() => harbourOfTheLab(hat, won), [hat, won]);
  return (
    <div className="tlp-over" {...marks}>
      <svg className="tlp-port" viewBox="0 0 1366 732" aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />
      <div className="tlp-sign tlp-pop">
        {mark && <i className="tlp-mark">{mark}</i>}
        {children}
      </div>
    </div>
  );
}

/** The eye of « J'observe ». */
export const Eye = () => (
  <svg viewBox="0 0 60 40" aria-hidden="true">
    <path d="M3 20Q30-14 57 20Q30 54 3 20Z" fill="var(--card)" />
    <circle cx="30" cy="20" r="10" fill="var(--k1)" />
  </svg>
);

/** Zéro and what he says. */
export function Zero({ t, player }) {
  const { bubble, talking } = player;
  return (
    <>
      <Art className={`tlp-zero${talking === 'z' ? ' talk' : ''}`} html={zeroStanding()} />
      {bubble && (
        <div className={`tlp-bubble tlp-zsay ${bubble.mood ?? ''}`} data-tl-zero-says aria-live="polite">
          <span className="tlp-who">{bubble.mood === 'good' ? t('voiced.good') : bubble.mood === 'bad' ? t('voiced.bad') : t('voiced.zero')}</span>
          <Said>{bubble.text}</Said>
        </div>
      )}
    </>
  );
}

/** Index of the first line on the page: when more lines than rows, the oldest leave. */
export function pageStart(count, rows) {
  return Number.isFinite(rows) && rows > 0 ? Math.max(0, count - rows) : 0;
}

/** The rows the page can hold under its title; Infinity while nothing is laid out (a test's DOM). */
function pageRows(box) {
  if (!box?.clientHeight) return Infinity;
  const cs = getComputedStyle(box);
  const head = box.querySelector('h3');
  const headH = head ? head.offsetHeight + (parseFloat(getComputedStyle(head).marginTop) || 0) : 0;
  const inner = box.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0) - headH;
  return Math.max(1, Math.floor(inner / NB_ROW));
}
const NB_ROW = 31; // player.css: .tlp-nb div line-height
const NB_MIN_FONT = 14;

/** One line of the page: a line wider than the page is written smaller, never below 14 px. */
function NbLine({ j }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const box = el?.parentElement;
    if (!el || !box?.clientWidth) return;
    el.style.fontSize = '';
    const cs = getComputedStyle(box);
    // 6 px kept for the stroke of a struck line (.x::after reaches 4 px past each side)
    const room = box.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0) - 6;
    let size = parseFloat(getComputedStyle(el).fontSize) || 18;
    while (el.scrollWidth > room && size > NB_MIN_FONT) {
      size -= 1;
      el.style.fontSize = `${size}px`;
    }
  }, [j.text]);
  return (
    <div ref={ref} className={[j.tone === 'ok' && 'ok', j.struck && 'x'].filter(Boolean).join(' ')}><MathText>{j.text}</MathText></div>
  );
}

/** Sophie's page. When it is full the page turns: the oldest lines leave, the newest stay in view. */
export function Notebook({ title, lines }) {
  const ref = useRef(null);
  const [rows, setRows] = useState(Infinity);
  useLayoutEffect(() => setRows(pageRows(ref.current)), []);
  const first = pageStart(lines.length, rows);
  return (
    <div className="tlp-nb" data-tl-notebook ref={ref}>
      <h3>{title}</h3>
      {lines.slice(first).map((j, i) => (
        <NbLine key={first + i} j={j} />
      ))}
    </div>
  );
}

/** Where he acts: go on, start, choose, type a number — or what the scene puts there (a label, a log). */
export function Zone({ t, player }) {
  const { zone, typed, setTyped, pick } = player;
  return (
    <div className={`tlp-zone${zone?.lock ? ' lock' : ''}`} data-tl-zone={zone?.kind ?? ''}>
      {zone?.kind === 'next' && <div className="end"><button type="button" className="tlp-btn y" data-tl-next onClick={() => pick(true)}>{t('voiced.next')}</button></div>}
      {zone?.kind === 'press' && <div className="end mid"><button type="button" className="tlp-btn y big" data-tl-press onClick={() => pick(true)}>{zone.label}</button></div>}
      {zone?.kind === 'label' && <div className="end mid"><span className="lbl">{zone.text}</span></div>}
      {zone?.kind === 'log' && <div className="tlp-log">{zone.items.map((it, i) => <span key={it.top} className={i === zone.items.length - 1 ? 'last' : ''}>{it.top}<b>{it.big}</b></span>)}</div>}
      {zone?.kind === 'choose' && zone.options.map((o, i) => (
        <button key={o.text} type="button" className={`tlp-opt ${o.state === 'yes' ? 'yes' : o.state === 'no' ? 'no' : ''}`} data-tl-option={i} onClick={() => pick(i)}><span><Said>{o.text}</Said></span></button>
      ))}
      {zone?.kind === 'type' && (
        <div className="end mid" style={{ flexWrap: 'wrap' }}>
          <span className="lbl"><Said>{zone.label}</Said></span>
          <input className="n" inputMode="numeric" autoComplete="off" placeholder="?" autoFocus aria-label={zone.label} data-tl-typed value={zone.done ?? typed} disabled={Boolean(zone.done)}
            onChange={(e) => setTyped(e.target.value.replace(/[^\d-]/g, '').slice(0, 6))} onKeyDown={(e) => e.key === 'Enter' && pick(typed)} />
          <button type="button" className="tlp-btn y" data-tl-typed-check disabled={Boolean(zone.done) || typedInteger(typed) === null} onClick={() => pick(typed)}>{t('voiced.check')}</button>
          {!zone.done && <p className="tlp-hint" style={{ width: '100%', textAlign: 'center' }}>{t('voiced.typeHint')}</p>}
        </div>
      )}
    </div>
  );
}

/** The big window that STATES what he has just lived: its lines appear one by one as Zéro says them. */
export function RuleWindow({ rule }) {
  if (!rule) return null;
  return (
    <div className="tlp-card tlp-rule tlp-pop" data-tl-rule>
      <h2>{rule.title}</h2>
      <ol>
        {rule.items.map((it, i) => (
          <li key={it} className={i < rule.shown ? 'on' : ''}><Said>{it}</Said></li>
        ))}
      </ol>
    </div>
  );
}

/** Where he was in a script, kept on this device: the index of the beat that was waiting for him. */
export const place = {
  key: (what) => `sa.tl.at.${what}`,
  read(what) {
    try {
      return JSON.parse(window.localStorage.getItem(place.key(what)) ?? 'null');
    } catch {
      return null;
    }
  },
  write(what, value) {
    try {
      if (value === null) window.localStorage.removeItem(place.key(what));
      else window.localStorage.setItem(place.key(what), JSON.stringify(value));
    } catch {
      /* a private window: he starts the script again, nothing breaks */
    }
  },
};
