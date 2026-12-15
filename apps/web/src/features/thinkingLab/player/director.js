/**
 * THE DIRECTOR OF A VOICED CHALLENGE (THINKING_LAB.md « Voiced challenges », 2026-12-14) — PURE: no DOM, no sound, no
 * React. A challenge's presentation and its guided session are SCRIPTS, lists of beats written in the challenge's file
 * (its `voiced` block, served by the API); this plays one, beat after beat, on two things it is handed:
 *
 *   ui     the screen:  say(id, mood) → a promise held until the sentence's LAST word (a step never cuts the voice —
 *                       owner, 2026-12-07) or until HIS gesture (`hush`) · hush() · wait(ms) · thought(i) ·
 *                       jot({ text, as, tone }) · strike(as) · statement() · search() · card() ·
 *                       zone(what | null)  what the student is offered: { kind: 'next' } · { kind: 'press', label } ·
 *                         { kind: 'choose', options: [{ text, state }] } · { kind: 'type', label } ·
 *                       pick() → a promise of his next gesture in the zone (an option's index, a typed number, true) ·
 *                       mark(index, 'yes' | 'no') · fx(name)
 *   scene  the challenge's living scene (a family of `scenes/`): do(name, args) → a promise (an animation) ·
 *                       act(name, args, ctx) → a promise held until he has done what the scene asks
 *
 * The beats (one verb each; the validator refuses anything else):
 *   { say, mood?, with?: [beats] }   a sentence; `with` plays beside it (the snail climbs while Zéro tells it)
 *   { scene, args? } · { wait }      the scene moves · a pause
 *   { statement } · { search }       presentation: the statement appears · the search opens
 *   { thought } · { jot, as?, tone? } · { strike }     session: the thinker's rail, her notebook
 *   { next } · { press }             he goes on · he starts something
 *   { choose: [{ text, ok?, say }] } dealt anew each time (owner, 2026-12-02); a wrong choice hears what is wrong
 *                                    with HIS choice and stays wrong on screen — never the right one
 *   { type: { label, answer, wrong, right, wrongs? } }   a number he TYPES (no number press by press); `wrongs`
 *                                    names the line of a wrong value he is likely to give ([{ is: "24", say: "q1card" }])
 *   { act, args? }                   the scene's own question (touch a height, run the days)
 *   { card }                         the tool card he wins
 *   { rule: { title, items } | null } · { reveal: n }   the big window that STATES what he has just lived (a lesson's
 *                                    rule, after the experience — owner, 2026-12-03); `reveal` shows its n-th line
 *
 * `run(beats, { from })` — HE COMES BACK WHERE HE LEFT (owner, 2026-12-11): the beats before `from` are replayed at
 * once and unheard — the scene's moves with `instant: true`, the notebook, the rule window, the last sentence shown
 * without its voice; what he had to do is not asked again (`scene.settle(act, args)` puts the scene in the state his
 * gesture left). `ui.at(i)` is told each time a top-level beat starts to WAIT for him, and `ui.at(i + 1)` once he has
 * done it: the last index told is where to return.
 *
 * `run(beats)` resolves true at the end, false when another run or `cut()` took over: a new scene drops everything
 * that was waiting.
 */
const CUT = Symbol('cut');

export function shuffled(list, random = Math.random) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A typed answer: digits only, an optional minus. → the integer, or null. */
export function typedInteger(raw) {
  const s = String(raw ?? '').trim().replace(/\s+/g, '').replace('−', '-');
  return /^-?\d+$/.test(s) ? Number(s) : null;
}

export function createDirector({ ui, scene, random = Math.random }) {
  let tok = 0;

  function cut() {
    tok += 1;
    ui.hush();
  }

  async function run(beats, { from = 0 } = {}) {
    cut();
    const my = tok;
    /** Everything awaited goes through here: after a cut, nothing of the old run acts again. */
    const live = async (promise) => {
      const value = await promise;
      if (my !== tok) throw CUT;
      return value;
    };

    async function choose(options) {
      const order = shuffled(options, random);
      ui.zone({ kind: 'choose', options: order.map((o) => ({ text: o.text, state: '' })) });
      for (;;) {
        const i = await live(ui.pick());
        const o = order[i];
        if (!o) continue;
        ui.hush();
        if (o.ok) {
          ui.mark(i, 'yes');
          await live(ui.say(o.say, 'good'));
          return;
        }
        ui.mark(i, 'no');
        ui.say(o.say, 'bad'); // not awaited: his next gesture may come before the end, and cuts it
      }
    }

    async function type(spec) {
      ui.zone({ kind: 'type', label: spec.label });
      for (;;) {
        const value = typedInteger(await live(ui.pick()));
        if (value === null) continue;
        ui.hush();
        if (value === Number(spec.answer)) {
          ui.zone({ kind: 'type', label: spec.label, done: String(value) });
          await live(ui.say(spec.right, 'good'));
          return;
        }
        ui.say(spec.wrongs?.find((w) => Number(w.is) === value)?.say ?? spec.wrong, 'bad');
      }
    }

    const WAITS = ['next', 'press', 'choose', 'type', 'act'];
    /** A beat he already went through: its trace on the screen, at once, unheard, nothing asked. */
    async function quiet(b) {
      if ('say' in b) {
        ui.show?.(b.say, b.mood);
        if (b.with) for (const w of b.with) await quiet(w);
      } else if ('scene' in b) await live(scene.do(b.scene, { ...(b.args ?? {}), instant: true }));
      else if ('act' in b) await live(scene.settle?.(b.act, b.args ?? {}) ?? null);
      else if ('choose' in b || 'type' in b) {
        const end = 'choose' in b ? b.choose.find((o) => o.ok)?.say : b.type.right;
        if (end) ui.show?.(end, 'good');
      } else if (!('wait' in b || 'next' in b || 'press' in b || 'card' in b)) await step(b);
    }

    async function step(b) {
      if ('say' in b) {
        await live(Promise.all([ui.say(b.say, b.mood), b.with ? list(b.with) : null]));
      } else if ('scene' in b) await live(scene.do(b.scene, b.args ?? {}));
      else if ('wait' in b) await live(ui.wait(b.wait));
      else if ('statement' in b) ui.statement();
      else if ('search' in b) ui.search();
      else if ('thought' in b) ui.thought(b.thought);
      else if ('jot' in b) ui.jot({ text: b.jot, as: b.as ?? null, tone: b.tone ?? null });
      else if ('strike' in b) ui.strike(b.strike);
      else if ('next' in b) {
        ui.zone({ kind: 'next' });
        await live(ui.pick());
        ui.fx('tap');
        ui.zone(null);
      } else if ('press' in b) {
        ui.zone({ kind: 'press', label: b.press });
        await live(ui.pick());
        ui.fx('tap');
        ui.zone(null);
      } else if ('choose' in b) await choose(b.choose);
      else if ('type' in b) await type(b.type);
      else if ('act' in b) {
        ui.zone(null);
        await live(scene.act(b.act, b.args ?? {}, { say: ui.say, hush: ui.hush, zone: ui.zone, fx: ui.fx, wait: ui.wait }));
      } else if ('card' in b) ui.card();
      else if ('rule' in b) ui.rule(b.rule);
      else if ('reveal' in b) ui.reveal(b.reveal);
    }

    async function list(beats_) {
      for (const b of beats_) await step(b);
    }

    try {
      for (let i = 0; i < beats.length; i += 1) {
        if (i < from) await quiet(beats[i]);
        else {
          const waits = WAITS.some((v) => v in beats[i]);
          if (waits) ui.at?.(i);
          await step(beats[i]);
          // Done: he must not be asked again if he leaves during the sentences that follow his gesture (walk of
          // « Tester », 2026-12-14 — the card already stamped, the stamp asked again).
          if (waits && i + 1 < beats.length) ui.at?.(i + 1);
        }
      }
      return true;
    } catch (e) {
      if (e === CUT) return false;
      throw e;
    }
  }

  return { run, cut };
}
