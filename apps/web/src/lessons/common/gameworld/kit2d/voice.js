/**
 * KIT2D — ZÉRO'S VOICE (GAME_WORLD.md §0 A13, « kit2d »). Born in « Ligne Express » (owner, 2026-12-07: « generate speech
 * for the lesson … the student could stop it, run it again; the music background becomes very low when the speech
 * starts »; « it starts talking then it gets interrupted … these kinds of problems are so bad »).
 *
 * The lesson's voice script (its `world/voice.js`) names each line `{ id: { say, screen? } }`; one mp3 per line is made
 * OFFLINE by `scripts/voice/generate-voice.mjs` (no key ever reaches the page), with `timings.json` (each word's
 * [start, end], from the generator's ear). A card whose text is a line's `screen` plays it by itself; a sentence built
 * from his answers has no line and stays text (`misses`).
 *
 *   const V = createVoice({
 *     lines, clipUrl: (id) => url, timingsUrl,     // the clips and their timings (a world's folder)
 *     audio: A,                                    // `createAudio(…)`: its context, its music (lowered while he speaks)
 *     root, later, prefix: 'k2',                   // (root: a node or a getter) where the shown lines are: `[data-<prefix>-read="<id> …"]`
 *     able: () => soundOn && save.voice,           // may he speak?
 *     held: () => labOpen,                         // a step does not move on while the lab is open
 *     onPaint: () => card.paintVoice(),            // his card's ⏸ ▶ 🔁, a window's ▶
 *   });
 *   V.voice.play(ids, lead) · then(ids) · go() · pause() · again() · stop() · halt() · cut(by)
 *   V.voice.state   idle · loading · speaking · paused · blocked (no sound yet: off, or before his first gesture)
 *   V.voice.heard   the lines said to their END;  V.cuts  the lines cut by the lesson (a walk fails on one)
 *   V.afterVoice(fn, min)   `fn` once he is silent (paused counts) and not before `min` ms; 25 s at most — the next
 *                           step ALWAYS waits for the end of the sentence, never a timer that cuts it
 *   V.warm(ids)             these clips are downloaded NOW, in order, a few at a time, instead of when they are said
 *                           (`voicePlan.js`: a stage's lines); a new call drops what the last one had not begun.
 *                           Resolves when the FIRST one is there, or has failed
 *   V.touch()               his gesture: a line cut right after one is HIS choice, never a fault
 *   V.follow                the words lit as said (`<prefix>-w.is-now`): `begin(id)`, `clear()`, `now`, `shown`, `unread`
 *   V.report().stale        the STALE clips (`clipStale`, never played: their mp3 may speak an old wording — owner,
 *                           2026-12-08, a clip said « 45 » where the screen read 30,25), and the lines whose timings
 *                           count other words than their `say`; a walk FAILS while it is not empty
 *   V.report().untimed      the lines with no timings
 * The words that light up are an extra that can never break the speech.
 */

/** A word as compared between the screen and the speech: lower case, no accent, a light stem. PURE. */
export const normWord = (w) => {
  const s = w
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/’/g, "'")
    .replace(/[^a-z0-9']+/g, '');
  return s.length > 3 ? s.replace(/(ez|er|es|e|s|t|p|x)$/, '') : s;
};

/**
 * THE WORDS' TIMES, PURE: `pieces` the shown pieces in order (`{ text, math }` — a formula is ONE piece), `say` the
 * line as spoken, `said` each spoken word's [start, end]. Each shown piece is matched in order to a said word (a few
 * words ahead at most); a run of unmatched pieces (a formula, « 15 » said « quinze ») shares the time of the said words
 * between its two matched neighbours. → [{ s, e }] per piece, or null when the timings are of another wording.
 */
export function timeline(pieces, say, said) {
  const words = say.split(/\s+/).filter(Boolean).map(normWord);
  if (!said || said.length !== words.length) return null;
  const hit = pieces.map(() => -1);
  let j = 0;
  pieces.forEach((p, i) => {
    if (p.math) return;
    const w = normWord(p.text);
    if (!w) return;
    for (let k = j; k < Math.min(words.length, j + 8); k += 1)
      if (words[k] === w) {
        hit[i] = k;
        j = k + 1;
        return;
      }
  });
  const end = said.at(-1)[1];
  const out = [];
  let i = 0;
  while (i < pieces.length) {
    if (hit[i] >= 0) {
      out.push({ s: said[hit[i]][0], e: said[hit[i]][1] });
      i += 1;
      continue;
    }
    let b = i;
    while (b < pieces.length && hit[b] < 0) b += 1;
    const from = i > 0 ? said[hit[i - 1]][1] : 0;
    const to = b < pieces.length ? said[hit[b]][0] : end;
    const d = Math.max(0, to - from) / (b - i);
    for (let n = i; n < b; n += 1) out.push({ s: from + (n - i) * d, e: from + (n - i + 1) * d });
    i = b;
  }
  return out;
}

/**
 * IS A CLIP STALE? PURE. Once a world's `timings.json` is loaded (`loaded`), a clip is never played when its timings
 * entry `t` was made for another text (`t.say` — written by the generator since 2026-12-08 — differs from the line's
 * `say`), or when the file has no entry for it (a clip of unknown text). Timings without `say` (made before that
 * date) keep the old trust; with no timings file at all, nothing is judged.
 */
export const clipStale = (line, t, loaded) =>
  Boolean(loaded && line && (!t || (t.say !== undefined && t.say !== line.say)));

/** An automatic reading starts once its card or question has appeared (cards fade in over 0.3 s). */
export const LEAD = 450;
/** The clips downloaded ahead at the same time: the lesson's own files keep room on the line. */
export const WARM_AT_ONCE = 4;

export function createVoice({
  lines = {},
  clipUrl,
  timingsUrl = null,
  audio: A,
  root,
  later,
  prefix = 'k2',
  able = () => true,
  held = () => false,
  onPaint = () => {},
}) {
  const rootOf = () => (typeof root === 'function' ? root() : root);
  const READ = `data-${prefix}-read`;
  const TOK = `data-${prefix}-tok`;
  const W = `${prefix}-w`;
  const byScreen = new Map(
    Object.entries(lines)
      .filter(([, l]) => l.screen)
      .map(([id, l]) => [l.screen, id]),
  );
  const clips = {};
  const missing = new Set();
  // the files downloaded and not decoded yet: no audio context is needed, so they travel before his first gesture
  const files = {};
  const fileOf = (id, init) =>
    (files[id] ??= fetch(clipUrl(id), init)
      // a clip not made yet: the dev server answers with its HTML page — refused before it is decoded
      .then((r) =>
        r.ok && !/html/.test(r.headers.get('content-type') ?? '')
          ? r.arrayBuffer()
          : Promise.reject(new Error(`voice ${id}: ${r.status}`)),
      )
      .catch((err) => {
        delete files[id]; // a later play may try again
        throw err;
      }));
  const clipOf = (a, id) =>
    (clips[id] ??= fileOf(id)
      .then((data) => {
        delete files[id]; // decoding empties it
        return A.decode(a)(data);
      })
      .catch((err) => {
        delete clips[id]; // a later play may try again
        throw err;
      }));
  let queue = [];
  let travelling = 0;
  const pump = () => {
    while (travelling < WARM_AT_ONCE && queue.length) {
      const id = queue.shift();
      if (clips[id] || files[id]) continue;
      travelling += 1;
      fileOf(id, { priority: 'low' })
        .catch(() => {}) // not judged here: the play will ask again, and say what is missing
        .then(() => {
          travelling -= 1;
          pump();
        });
    }
  };
  const warm = (ids) => {
    queue = ids.filter((id) => lines[id] && !missing.has(id));
    const first = queue[0];
    pump();
    return Promise.resolve(first && (clips[first] ?? files[first])).then(
      () => {},
      () => {},
    );
  };
  let talkT = 0;
  /** While he speaks the music drops very low, and comes back 0.6 s after he stops. */
  const talk = (on) => {
    clearTimeout(talkT);
    if (on) {
      A.music.talking = true;
      A.music.fade(0.15);
    } else
      talkT = setTimeout(() => {
        A.music.talking = false;
        A.music.fade(0.5);
      }, 600);
  };

  let TIMES = {};
  let timed = false; // a timings file was read: from then on a clip of unknown or old text never plays
  // a clip waits for the timings (a stale one must never start before they are read)
  const ready = timingsUrl
    ? fetch(timingsUrl)
        .then((r) => (r.ok && /json/.test(r.headers.get('content-type') ?? '') ? r.json() : null))
        .then((j) => {
          if (j) {
            TIMES = j;
            timed = true;
          }
        })
        .catch(() => {})
    : Promise.resolve();
  const staleClip = (id) => clipStale(lines[id], TIMES[id], timed);
  const SKIP = `button, svg, [data-${prefix}-noread]`;
  const piecesOf = (el) => {
    if (el.getAttribute(TOK) !== '1') {
      const walk = (node) => {
        [...node.childNodes].forEach((c) => {
          if (c.nodeType === 1) {
            if (c.classList.contains('katex')) c.classList.add(W, `${W}--math`);
            else if (!c.matches(SKIP)) walk(c);
          } else if (c.nodeType === 3 && c.textContent.trim()) {
            const frag = document.createDocumentFragment();
            c.textContent.split(/(\s+)/).forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) frag.append(part);
              else {
                const s = document.createElement('span');
                s.className = W;
                s.textContent = part;
                frag.append(s);
              }
            });
            c.replaceWith(frag);
          }
        });
      };
      walk(el);
      el.setAttribute(TOK, '1');
    }
    return [...el.querySelectorAll(`.${W}`)];
  };
  const follow = {
    raf: 0,
    unread: new Set(),
    shown: [], // [{ node, s, e }]
    now: null,
    /** The line `id` starts: its element is found, its words get their times. */
    begin(id) {
      this.clear();
      const el = [...rootOf().querySelectorAll(`[${READ}]`)].find(
        (n) => n.getAttribute(READ).split(' ').includes(id) && n.offsetParent,
      );
      const said = TIMES[id]?.words;
      if (!el) this.unread.add(id); // a line said where no shown text carries it
      if (!el || !said) return;
      const words = lines[id].say.split(/\s+/).filter(Boolean);
      if (said.length !== words.length) return; // timings of another wording: no highlight, never a guess
      const nodes = piecesOf(el);
      const times = timeline(
        nodes.map((n) => ({ text: n.textContent, math: n.classList.contains(`${W}--math`) })),
        lines[id].say,
        said,
      );
      if (!times) return;
      this.shown = nodes.map((node, i) => ({ node, ...times[i] }));
      const tick = () => {
        if (voice.state !== 'speaking' || !A.ac) return;
        const t = A.ac.currentTime - voice.at;
        const cur = this.shown.findLast((w) => w.s <= t && w.e > w.s);
        if (cur?.node !== this.now) {
          this.now?.classList.remove('is-now');
          this.now = cur?.node ?? null;
          this.now?.classList.add('is-now');
        }
        this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    },
    clear() {
      cancelAnimationFrame(this.raf);
      this.now?.classList.remove('is-now');
      this.now = null;
      this.shown = [];
    },
  };

  // a sentence cut in its middle WITHOUT the student having just acted: recorded for the walk, which fails on one
  let lastInput = -1e9;
  const cuts = [];
  const voice = {
    /**
     * Before a new line or silence: was a line being said with NO gesture of his since it began? If he acted while
     * Zéro spoke (answered, clicked on), he chose to move on; if he did nothing, the lesson cut Zéro — a fault.
     */
    cut(by) {
      const id = this.seq[this.k];
      if ((this.state === 'speaking' || this.src) && id && id !== by && lastInput < this.askedAt)
        cuts.push(`${id} ← ${by ?? 'silence'}`);
    },
    began: 0,
    askedAt: 0,
    seq: [],
    ended: null,
    asked: [],
    heard: [],
    k: 0,
    src: null,
    at: 0,
    offset: 0,
    token: 0,
    state: 'idle',
    misses: new Set(),
    able: () => Boolean(able()),
    /** `lead` (ms): an automatic reading waits for its text to finish appearing. */
    play(ids, lead = 0) {
      this.cut(ids[0]);
      this.halt();
      follow.clear();
      this.ended = null;
      this.askedAt = performance.now();
      this.asked = [...ids];
      this.seq = ids.filter((id) => lines[id] && !missing.has(id));
      this.k = 0;
      this.offset = 0;
      if (!this.seq.length) this.idle();
      else if (!lead) this.go();
      else {
        const t = this.token;
        this.state = 'loading';
        onPaint();
        later(() => t === this.token && this.state === 'loading' && this.go(), lead);
      }
    },
    /** After what he is hearing (the next question waits for « Bonne réponse ! »). */
    then(ids) {
      if (!['loading', 'speaking', 'paused'].includes(this.state)) {
        this.play(ids, LEAD);
        return;
      }
      this.asked.push(...ids);
      this.seq.push(...ids.filter((id) => lines[id] && !missing.has(id)));
    },
    go() {
      const a = this.able() && A.mayPlay() ? A.context() : null;
      if (!a) {
        this.halt();
        this.state = this.able() ? 'blocked' : 'idle';
        talk(false);
        onPaint();
        return;
      }
      const t = ++this.token;
      const id = this.seq[this.k];
      this.state = 'loading';
      talk(true);
      onPaint();
      ready
        .then(() => (staleClip(id) ? Promise.reject(new Error(`voice ${id}: stale clip`)) : clipOf(a, id)))
        .then((buf) => {
          if (t !== this.token) return;
          const src = a.createBufferSource();
          src.buffer = buf;
          src.connect(A.voiceOut ? A.voiceOut(a) : a.destination);
          src.onended = () => {
            if (t !== this.token) return;
            this.src = null;
            this.offset = 0;
            this.k += 1;
            this.heard.push(id);
            follow.clear();
            if (this.k < this.seq.length) later(() => t === this.token && this.go(), 260);
            else {
              this.ended = id; // a window's next ▶ glows
              this.idle();
            }
          };
          const from = Math.min(this.offset, Math.max(0, buf.duration - 0.05));
          src.start(0, from);
          this.src = src;
          this.at = a.currentTime - from;
          this.state = 'speaking';
          this.began = performance.now();
          this.ended = null;
          // the words that light up are an extra: whatever goes wrong there, he goes on speaking
          try {
            follow.begin(id);
          } catch {
            follow.clear();
          }
          onPaint();
        })
        .catch(() => {
          // a line whose clip is missing, unreadable or stale: forgotten until the page reloads
          missing.add(id);
          if (t !== this.token) return;
          this.seq.splice(this.k, 1);
          this.offset = 0;
          if (this.k < this.seq.length) this.go();
          else this.idle();
        });
    },
    halt() {
      this.token += 1;
      cancelAnimationFrame(follow.raf);
      if (!this.src) return;
      this.src.onended = null;
      try {
        this.src.stop();
      } catch {
        /* already ended */
      }
      this.src = null;
    },
    idle() {
      this.state = 'idle';
      this.k = 0;
      this.offset = 0;
      follow.clear();
      talk(false);
      onPaint();
    },
    stop() {
      this.halt();
      this.ended = null;
      this.idle();
    },
    pause() {
      if (this.state !== 'speaking' && this.state !== 'loading') return;
      if (this.src && A.ac) this.offset = A.ac.currentTime - this.at;
      this.halt();
      this.state = 'paused';
      talk(false);
      onPaint();
    },
    again() {
      if (!this.seq.length) return;
      this.halt();
      follow.clear();
      this.k = 0;
      this.offset = 0;
      this.go();
    },
  };

  /**
   * The next step comes when Zéro has FINISHED his sentence — never on a fixed timer that cuts him. `fn` runs once he
   * is silent (paused by the student counts as silent), the lab closed, and not before `min` ms; 25 s at most.
   */
  const afterVoice = (fn, min = 0) => {
    const t0 = performance.now();
    const wait = () => {
      const busy = voice.state === 'speaking' || voice.state === 'loading';
      const age = performance.now() - t0;
      if (held() || age < min || (busy && age < 25000)) later(wait, 120);
      else fn();
    };
    later(wait, Math.min(min, 120));
  };

  return {
    voice,
    follow,
    afterVoice,
    cuts,
    clips,
    missing,
    byScreen,
    lines,
    times: () => TIMES,
    warm,
    touch: () => {
      lastInput = performance.now();
    },
    /** What a walk reads (`__<world>.voice()`). */
    report: (on = true) => ({
      state: voice.state,
      seq: [...voice.seq],
      k: voice.k,
      on,
      misses: [...voice.misses],
      asked: [...voice.asked],
      missing: [...missing],
      clips: Object.keys(clips).length,
      now: follow.now?.textContent ?? null,
      words: follow.shown.length,
      timed: Object.keys(TIMES).length,
      unread: [...follow.unread],
      // the lines whose timings were made for another wording (their words never light up until the clips are made
      // again), and the lines with no timings at all
      stale: Object.keys(lines).filter(
        (id) =>
          staleClip(id) ||
          (TIMES[id]?.words && TIMES[id].words.length !== lines[id].say.split(/\s+/).filter(Boolean).length),
      ),
      untimed: Object.keys(lines).filter((id) => !TIMES[id]?.words),
      cuts: [...cuts],
      heard: [...voice.heard],
    }),
    dispose() {
      clearTimeout(talkT);
      queue = [];
      voice.halt();
    },
  };
}
