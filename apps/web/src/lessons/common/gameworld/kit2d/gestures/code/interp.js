/**
 * KIT2D GESTURES — code/interp.js: WHAT A PROGRAMME OF BLOCKS DOES, STEP BY STEP (GESTURE_LIBRARY_DESIGN.md §6.9
 * « h.runner »: « ast, interpreter, maxSteps »). PURE: no DOM, no clock; chance only from the injected `rand`. It names
 * no lesson and no world: the meaning of a world's blocks (a robot that paints, a ball machine, a sprite) is its OPS.
 *
 *   createInterp({ ops, defs, rand, maxSteps = 5000, maxTurns = 50 }) → { trace(script, state0), run(script, state0),
 *                                                                         evalArg(arg, scope, state) }
 *     ops      { <op>: (state, args, info) → state }   a world's atomic blocks; `args` are EVALUATED (numbers, strings,
 *              booleans); `info` = { block, path, frames, rand }; an op returns the NEW state (never mutates it)
 *     defs     { <name>: { name, params, body } }      the custom blocks (code/ast.js › define)
 *     trace(script, state0) → { steps, state, stopped, error }
 *              steps: [{ path, block, frames, loops, state, control? }] — ONE STEP PER BLOCK RUN, in order; a control
 *              block (répéter, si, jusqu'à) gives a `control: true` step at each turn's test, so the runner can light
 *              it; `path` is the block's path in the MAIN script (inside a custom block: the call's path), `frames`
 *              the call stack [{ script: 'main' | <name>, path }] (the last frame is the block itself);
 *              `loops` the loops around it, outer first [{ path, frames, i (1-based turn), n (null for jusqu'à) }];
 *              `stopped`: null, 'maxSteps' (the programme was stopped), 'maxTurns' (a loop that never ends), 'stop'
 *              (a « stop » block); `error`: a sentence when a block cannot run (an empty slot, an unknown block)
 *     run(script, state0) → the final state (trace(…).state)
 *
 * Built in (the « contrôle », « variables », « opérateurs » and « mes blocs » of Scratch):
 *   repeat [n] body · forever body (stopped after `maxTurns`) · until [cond] body (the condition is tested BEFORE each
 *   turn, as in Scratch) · if [cond] body · ifElse [cond] body else · call name [inputs] (its definition run with the
 *   inputs bound) · set [var, v] · change [var, dv] (variables live in `state.vars`) · stop · wait (a step, no time:
 *   the time is the multi-script machine's)
 *   expressions: + - * / > < = and or not random(a, b) (whole numbers from `rand`, as Scratch's) · { ref } an input of
 *   the custom block running · { var } a variable
 * An EMPTY slot (null) in a block that runs stops the run with `error` (« un bloc a une case vide »): the world shows
 * it, nothing is guessed.
 *
 *   createMachine(scripts, state0, { ops, defs, rand, fps = 30, maxTicks = 3000 }) → Machine   SEVERAL SCRIPTS AT ONCE
 *     scripts: [{ id, sprite?, blocks: [hat, …] }]   each script starts with a hat: whenFlag · whenKey [key] ·
 *              whenReceive [message]
 *     Machine = { start() (the green flag), press(key), tick() → steps of this tick, ticks(n), state(), running(),
 *                 log (every step since start, each with its tick and its script's id), done() }
 *     ONE TICK = each running script, in the order of `scripts`, runs ONE block (a step); « attendre n secondes »
 *     holds its script round(n × fps) ticks; « envoyer à tous m » starts (or restarts) every script whose hat
 *     receives m, at the next tick; a pressed key starts the scripts of its hat at the next tick. Deterministic: the same
 *     presses at the same ticks give the same log. Ops get `info.sprite` (the script's sprite) and `info.script`.
 */

class Stop extends Error {
  constructor(kind, msg) {
    super(msg ?? kind);
    this.kind = kind;
  }
}

/** A whole number in [a, b] from rand (Scratch's « nombre aléatoire » between two whole numbers). */
const randomInt = (rand, a, b) => {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  if (!Number.isInteger(lo) || !Number.isInteger(hi)) return lo + rand() * (hi - lo);
  return lo + Math.min(hi - lo, Math.floor(rand() * (hi - lo + 1)));
};

export function createInterp({ ops = {}, defs = {}, rand, maxSteps = 5000, maxTurns = 50 } = {}) {
  function evalArg(arg, scope, state) {
    if (arg === null || arg === undefined) throw new Stop('empty', 'un bloc a une case vide');
    if (typeof arg !== 'object') return arg;
    if ('ref' in arg) {
      if (!(arg.ref in scope)) throw new Stop('empty', `l’entrée « ${arg.ref} » n’a pas de valeur`);
      const v = scope[arg.ref];
      if (v === null || v === undefined) throw new Stop('empty', `l’entrée « ${arg.ref} » n’a pas de valeur`);
      return v;
    }
    if ('var' in arg) return state?.vars?.[arg.var] ?? 0;
    const a = (arg.args ?? []).map((x) => evalArg(x, scope, state));
    switch (arg.op) {
      case '+':
        return a[0] + a[1];
      case '-':
        return a[0] - a[1];
      case '*':
        return a[0] * a[1];
      case '/':
        return a[0] / a[1];
      case '>':
        return a[0] > a[1];
      case '<':
        return a[0] < a[1];
      case '=':
        return typeof a[0] === 'number' && typeof a[1] === 'number' ? Math.abs(a[0] - a[1]) < 1e-9 : a[0] === a[1];
      case 'and':
        return Boolean(a[0] && a[1]);
      case 'or':
        return Boolean(a[0] || a[1]);
      case 'not':
        return !a[0];
      case 'random':
        if (!rand) throw new Stop('error', 'le hasard n’est pas branché');
        return randomInt(rand, a[0], a[1]);
      default:
        if (ops[arg.op]) return ops[arg.op](state, a, { block: arg, rand, reporter: true });
        throw new Stop('error', `bloc inconnu : ${arg.op}`);
    }
  }

  /** The generator of one script: yields every step; `ctx` carries the state and the counters. */
  function* exec(list, scope, frames, loops, ctx) {
    for (let i = 0; i < list.length; i += 1) {
      const b = list[i];
      const top = frames[frames.length - 1];
      const fr = [...frames.slice(0, -1), { ...top, path: [...top.path, i] }];
      yield* one(b, scope, fr, loops, ctx);
    }
  }

  const stepOf = (b, frames, loops, ctx, extra = {}) => ({
    path: frames[0].path,
    block: b,
    frames,
    loops,
    state: ctx.state,
    ...extra,
  });

  function* loop(b, scope, frames, loops, ctx, n, test) {
    let turn = 0;
    for (;;) {
      turn += 1;
      if (n !== null && turn > n) return;
      const lp = [...loops, { path: frames[0].path, frames, i: turn, n }];
      if (test) {
        const done = evalArg(b.args?.[0], scope, ctx.state);
        yield stepOf(b, frames, lp, ctx, { control: true, test: Boolean(done) });
        if (done) return;
      } else yield stepOf(b, frames, lp, ctx, { control: true });
      if (n === null && turn > maxTurns) throw new Stop('maxTurns', 'une boucle ne s’arrête jamais');
      const last = frames[frames.length - 1];
      const inner = [...frames.slice(0, -1), { ...last, path: [...last.path, 'body'] }];
      yield* exec(b.body ?? [], scope, inner, lp, ctx);
    }
  }

  function* one(b, scope, frames, loops, ctx) {
    const mouth = (key) => [
      ...frames.slice(0, -1),
      { ...frames[frames.length - 1], path: [...frames[frames.length - 1].path, key] },
    ];
    switch (b.op) {
      case 'repeat': {
        const n = evalArg(b.args?.[0], scope, ctx.state);
        yield* loop(b, scope, frames, loops, ctx, Math.max(0, Math.round(n)), false);
        return;
      }
      case 'forever':
        yield* loop(b, scope, frames, loops, ctx, null, false);
        return;
      case 'until':
        yield* loop(b, scope, frames, loops, ctx, null, true);
        return;
      case 'if':
      case 'ifElse': {
        const c = Boolean(evalArg(b.args?.[0], scope, ctx.state));
        yield stepOf(b, frames, loops, ctx, { control: true, test: c });
        if (c) yield* exec(b.body ?? [], scope, mouth('body'), loops, ctx);
        else if (b.op === 'ifElse') yield* exec(b.else ?? [], scope, mouth('else'), loops, ctx);
        return;
      }
      case 'call': {
        const d = defs[b.name];
        if (!d) throw new Stop('error', `le bloc « ${b.name} » n’est pas défini`);
        const inner = Object.fromEntries(d.params.map((p, k) => [p, evalArg(b.args?.[k], scope, ctx.state)]));
        yield stepOf(b, frames, loops, ctx, { control: true, call: b.name, inputs: inner });
        if (frames.length > 32) throw new Stop('error', 'un bloc s’appelle lui-même sans fin');
        yield* exec(d.body, inner, [...frames, { script: b.name, path: [] }], loops, ctx);
        return;
      }
      case 'set':
      case 'change': {
        const name = b.args?.[0];
        const v = evalArg(b.args?.[1], scope, ctx.state);
        const vars = { ...(ctx.state?.vars ?? {}) };
        vars[name] = b.op === 'set' ? v : (vars[name] ?? 0) + v;
        ctx.state = { ...ctx.state, vars };
        yield stepOf(b, frames, loops, ctx);
        return;
      }
      case 'stop':
        yield stepOf(b, frames, loops, ctx);
        throw new Stop('stop');
      case 'wait': {
        const s = evalArg(b.args?.[0], scope, ctx.state);
        yield stepOf(b, frames, loops, ctx, { wait: s });
        return;
      }
      default: {
        const op = ops[b.op];
        if (!op) throw new Stop('error', `bloc inconnu : ${b.op}`);
        const args = (b.args ?? []).map((a) => evalArg(a, scope, ctx.state));
        ctx.state = op(ctx.state, args, { block: b, path: frames[0].path, frames, rand, scope, ...ctx.info });
        yield stepOf(b, frames, loops, ctx);
      }
    }
  }

  function trace(script, state0) {
    const ctx = { state: state0 };
    const steps = [];
    let stopped = null;
    let error = null;
    try {
      for (const s of exec(script, {}, [{ script: 'main', path: [] }], [], ctx)) {
        steps.push(s);
        if (steps.length >= maxSteps) {
          stopped = 'maxSteps';
          break;
        }
      }
    } catch (e) {
      if (!(e instanceof Stop)) throw e;
      if (e.kind === 'stop') stopped = 'stop';
      else if (e.kind === 'maxTurns') stopped = 'maxTurns';
      else error = e.message;
    }
    return { steps, state: ctx.state, stopped, error };
  }

  return { trace, run: (script, state0) => trace(script, state0).state, evalArg, exec, Stop };
}

// ───────────────────────── several scripts at once ─────────────────────────

const HATS = ['whenFlag', 'whenKey', 'whenReceive'];

export function createMachine(scripts, state0, { ops = {}, defs = {}, rand, fps = 30, maxTicks = 3000 } = {}) {
  // « envoyer à tous » is a block every world has: the machine starts its receivers, the state does not change
  const I = createInterp({
    ops: { broadcast: (st) => st, ...ops },
    defs,
    rand,
    maxSteps: Infinity,
    maxTurns: Infinity,
  });
  let state = state0;
  let tick = 0;
  const log = [];
  const threads = new Map(); // id → { gen, ctx, hold }
  let queued = [];
  const hatOf = (s) => (HATS.includes(s.blocks[0]?.op) ? s.blocks[0] : null);

  const startScript = (s) => {
    const ctx = {
      get state() {
        return state;
      },
      set state(v) {
        state = v;
      },
      info: { sprite: s.sprite, script: s.id },
    };
    const gen = I.exec(s.blocks.slice(1), {}, [{ script: s.id, path: [] }], [], ctx);
    threads.set(s.id, { gen, ctx, hold: 0, s });
  };
  const queueHat = (pred) => {
    for (const s of scripts) {
      const h = hatOf(s);
      if (h && pred(h)) queued.push(s);
    }
  };

  function stepThread(t) {
    if (t.hold > 0) {
      t.hold -= 1;
      return null;
    }
    let r;
    try {
      r = t.gen.next();
    } catch (e) {
      threads.delete(t.s.id);
      if (e instanceof I.Stop && e.kind === 'stop') {
        threads.clear();
        queued = [];
        return { script: t.s.id, stopped: 'stop', tick };
      }
      return { script: t.s.id, error: e.message, tick };
    }
    if (r.done) {
      threads.delete(t.s.id);
      return null;
    }
    // the hat is block 0 of the script: a step's path counts it
    const s = { ...r.value, script: t.s.id, tick, path: [r.value.path[0] + 1, ...r.value.path.slice(1)] };
    if (r.value.wait) t.hold = Math.max(0, Math.round(r.value.wait * fps) - 1);
    if (r.value.block.op === 'broadcast')
      queueHat((h) => h.op === 'whenReceive' && h.args?.[0] === r.value.block.args?.[0]);
    return s;
  }

  return {
    start() {
      threads.clear();
      queued = [];
      queueHat((h) => h.op === 'whenFlag');
    },
    press(key) {
      queueHat((h) => h.op === 'whenKey' && h.args?.[0] === key);
    },
    tick() {
      if (tick >= maxTicks) return [];
      tick += 1;
      for (const s of queued) startScript(s);
      queued = [];
      const out = [];
      for (const s of scripts) {
        const t = threads.get(s.id);
        if (!t) continue;
        const st = stepThread(t);
        if (st) {
          out.push(st);
          log.push(st);
        }
      }
      return out;
    },
    ticks(n) {
      const out = [];
      for (let i = 0; i < n; i += 1) out.push(...this.tick());
      return out;
    },
    state: () => state,
    running: () => [...threads.keys()],
    done: () => threads.size === 0 && queued.length === 0,
    now: () => tick,
    log,
  };
}
