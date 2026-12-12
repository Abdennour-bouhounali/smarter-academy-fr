/**
 * KIT2D GESTURES — code/runner.js: ▶ ⏭ ⏮ OVER A PROGRAMME'S STEPS (GESTURE_LIBRARY_DESIGN.md §6.9 « h.runner »: « ⏮ ◀ ▶
 * ⏭; scrub without re-running side effects »). The steps are computed ONCE (code/interp.js › trace); the runner only
 * moves a cursor k over them (k = how many steps are shown, 0 = nothing run yet): a world paints `steps[k − 1].state`,
 * never runs a block twice. Tape-safe (§3.2 C1): its only clock is `env.later` (a place's ctx.later is on the resume
 * tape), stale plans are dropped by a generation number; no Math.random, no Date.
 *
 *   createRunner(env, { steps, ms = 260, skip = (step) => false, onStep(k, step, info), onEnd?(info), onState?(r) })
 *     → Runner { play(), pause(), step(), back(), reset(), seek(k), toEnd(), at(), total(), playing(), done(),
 *                setSteps(steps), setMs(ms), dispose() }
 *     steps     the list (or a function returning it, read at each move)
 *     ms        the time between two steps while playing (a world's « ×1 / ×4 » is setMs)
 *     skip      a step the cursor passes without stopping on it in step() and play() (e.g. `(s) => s.control`)
 *     onStep    k, steps[k − 1] (null at 0), info = { source: 'play' | 'step' | 'back' | 'reset' | 'seek' | 'end' }
 *     onEnd     the last step was reached by play() or step()
 *     onState   the runner's own state changed (playing / done): a world refreshes its keys' looks
 *   runnerKeys(button, r, { ids, labels }) → { nodes: [⏮, ⏭, ▶], refresh() }   the three keys of the dock, made with the
 *     place's `ctx.button(label, id, cls)` (a click is on the tape as a click); ▶ becomes ⏸ while playing
 *   frameAt(steps, k, state0)  the state after k steps (PURE)
 */
import { generation } from '../core/timing';

export const frameAt = (steps, k, state0) => (k <= 0 ? state0 : steps[Math.min(k, steps.length) - 1].state);

export function createRunner(env, o = {}) {
  let list = o.steps;
  let ms = o.ms ?? 260;
  const skip = o.skip ?? (() => false);
  const gen = generation();
  let k = 0;
  let playing = false;
  const steps = () => (typeof list === 'function' ? list() : list) ?? [];
  const total = () => steps().length;
  const emit = (source) => o.onStep?.(k, k > 0 ? steps()[k - 1] : null, { source });
  const state = () => o.onState?.(api);

  /** The next k a forward move stops on (past skipped steps). */
  const nextK = (from) => {
    const s = steps();
    let n = from + 1;
    while (n < s.length && skip(s[n - 1])) n += 1;
    return Math.min(n, s.length);
  };
  const prevK = (from) => {
    const s = steps();
    let n = from - 1;
    while (n > 0 && skip(s[n - 1])) n -= 1;
    return Math.max(0, n);
  };

  function tick(g) {
    if (!gen.alive(g) || !playing) return;
    if (k >= total()) {
      playing = false;
      state();
      o.onEnd?.({ source: 'play' });
      return;
    }
    k = nextK(k);
    emit('play');
    if (k >= total()) {
      playing = false;
      state();
      o.onEnd?.({ source: 'play' });
      return;
    }
    env.later(() => tick(g), ms);
  }

  const api = {
    play() {
      if (playing) return;
      if (k >= total()) {
        k = 0;
        emit('reset');
      }
      playing = true;
      state();
      const g = gen.bump();
      env.later(() => tick(g), k === 0 ? 0 : ms);
    },
    pause() {
      if (!playing) return;
      playing = false;
      gen.bump();
      state();
    },
    step() {
      api.pause();
      if (k >= total()) return;
      k = nextK(k);
      emit('step');
      if (k >= total()) {
        state();
        o.onEnd?.({ source: 'step' });
      }
    },
    back() {
      api.pause();
      if (k <= 0) return;
      k = prevK(k);
      emit('back');
      state();
    },
    reset() {
      playing = false;
      gen.bump();
      k = 0;
      emit('reset');
      state();
    },
    seek(n) {
      api.pause();
      k = Math.max(0, Math.min(total(), Math.round(n)));
      emit('seek');
      state();
    },
    toEnd() {
      api.pause();
      k = total();
      emit('end');
      state();
    },
    at: () => k,
    total,
    playing: () => playing,
    done: () => k >= total(),
    setSteps(s) {
      api.pause();
      list = s;
      k = Math.min(k, total());
    },
    setMs(v) {
      ms = v;
    },
    dispose() {
      playing = false;
      gen.bump();
    },
  };
  return api;
}

/** ⏮ ⏭ ▶ made with the place's button maker; ▶ reads ⏸ while playing. */
export function runnerKeys(button, r, { ids = ['run-reset', 'run-step', 'run-play'], labels = {} } = {}) {
  const L = { reset: '⏮', step: '⏭', play: '▶ Lancer', pause: '⏸ Pause', ...labels };
  const reset = button(L.reset, ids[0], 'k2-btn--run');
  const step = button(L.step, ids[1], 'k2-btn--run');
  const play = button(L.play, ids[2], 'k2-btn--go');
  reset.title = 'Revenir au début';
  step.title = 'Un bloc';
  const refresh = () => {
    play.textContent = r.playing() ? L.pause : L.play;
    step.disabled = r.done();
    reset.disabled = r.at() === 0 && !r.playing();
  };
  reset.onclick = () => {
    r.reset();
    refresh();
  };
  step.onclick = () => {
    r.step();
    refresh();
  };
  play.onclick = () => {
    if (r.playing()) r.pause();
    else r.play();
    refresh();
  };
  refresh();
  return { nodes: [reset, step, play], refresh };
}
