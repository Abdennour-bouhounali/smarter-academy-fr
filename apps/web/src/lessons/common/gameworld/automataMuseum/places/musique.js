/**
 * « Le musée des automates » — place 1, « La boîte à musique » (P1, K.pilier: a problem of repetitions is a common
 * multiple). The music box and its paper tape of 100 notches, numbered from 0: the drum's row and the bell's row. A
 * PUNCH slid along the tape (it snaps from notch to notch, its number read big above it — or typed in the console), «
 * Percer » makes a hole there; the tape is PLAYED under the reader: where two holes stand one above the other, a double
 * sound and a light column. Then the SCISSORS: the tape cut at L notches is played again after itself — the second
 * turn's holes, and the rings where the rhythm wants them.
 * VIVRE: 12 and 16, punched (three right holes, then the row completes itself), played (0, 48, 96); then the shortest
 * loop (48). DIRE (when they strike together — « multiple commun » named; how 48, 96, 144 follow), PRÉVOIR (the first
 * double notch, typed, then the tape plays up to HIS notch; a new pair after a miss), VARIER (7 and 11; Nino's « 192 »;
 * two common multiples greater than 100, on the tape from 100), ÉCRIRE (a brevet copy), the window.
 */
import { KIT_SAY } from '../../kit2d/feedback';
import {
  TAPE,
  lcm,
  loopOf,
  multiplesIn,
  museumSvg,
  musicBoxSvg,
  notchAt,
  punchSvg,
  readerSvg,
  scissorsSvg,
  tapeSvg,
  who,
  whole,
  zeroSvg,
} from '../field';
import { ask, askChoice, askWhole, askWholes, beats, clearVerdict, nextCase, refuse, scene, slide } from './common';

/** The notches the reader plays at each step, and the step's length (ms). */
const STEP = 3;
const TICK = 50;

export default {
  enter(ctx) {
    const T = ctx.story.talk.musique;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: museumSvg(600) });
    const { sh } = sc;
    const st = {
      a: S.first[0],
      b: S.first[1],
      from: 0,
      ha: [0],
      hb: [0],
      bad: null, // { n, row } a hole refused: a red ring until his next gesture
      lit: [],
      mine: null,
      loop: null, // { L, fault: loopOf(…) } the tape cut and played again after itself
      punch: null, // the notch the punch hangs over (null: no punch)
      kind: 'a',
      L: null, // the scissors' notch (null: no scissors)
      live: false,
      busy: false,
      hit: '',
      reader: null,
      formula: '',
      extra: '',
      field: null,
      onPunch: null,
      onCut: null,
    };
    // what the walk reads (apps/web/e2e/automata-museum.mjs)
    sh.view.amState = () => ({
      a: st.a,
      b: st.b,
      from: st.from,
      ha: [...st.ha],
      hb: [...st.hb],
      lit: [...st.lit],
      mine: st.mine,
      punch: st.punch,
      kind: st.kind,
      L: st.L,
      loop: st.loop ? st.loop.L : null,
      live: st.live,
      busy: st.busy,
      formula: st.formula,
    });

    const paint = () => {
      let things = musicBoxSvg(30, 170, st.hit);
      things += tapeSvg({
        from: st.from,
        ha: st.ha,
        hb: st.hb,
        bad: st.bad,
        lit: st.lit,
        mine: st.mine,
        loop: st.loop,
      });
      things += who('Mme Vidal', 760, 700) + zeroSvg(640, 706, 0.82);
      if (st.extra) things += who(st.extra, 880, 700);
      sc.set('things', things);
      let pieces = '';
      if (st.punch !== null) pieces = punchSvg(st.punch, st.kind, st.live && !st.busy, st.from);
      else if (st.L !== null) pieces = scissorsSvg(st.L, st.live && !st.busy, st.from);
      sc.set('pieces', pieces);
      sc.set('front', readerSvg(st.reader, st.from));
      sc.plate('formula', st.formula, 560, 30, 'am-formula');
    };

    /** The rows as the rhythms punch them, notches `from` … `to`. */
    const rows = (to = st.from + TAPE.n - 1) => {
      st.ha = multiplesIn(st.a, st.from, to);
      st.hb = multiplesIn(st.b, st.from, to);
    };

    /**
     * THE READER plays the tape from `from` to `to`: each notch with a hole strikes its automaton, a double one lights
     * a column; `each(n)` first (a hole punched as it passes, in PRÉVOIR); `done()` once it has stopped.
     */
    const sweep = (from, to, each, done) => {
      st.busy = true;
      let n = from;
      const tick = () => {
        st.hit = '';
        const end = Math.min(to, n + STEP - 1);
        for (let k = n; k <= end; k += 1) {
          each?.(k);
          const ia = st.ha.includes(k);
          const ib = st.hb.includes(k);
          if (ia && ib) {
            st.hit = 'ab';
            if (!st.lit.includes(k)) st.lit = [...st.lit, k];
            ctx.sfx.stomp?.();
          } else if (ia) {
            st.hit = 'a';
            ctx.sfx.tap?.();
          } else if (ib) {
            st.hit = 'b';
            ctx.sfx.bell?.();
          }
        }
        st.reader = end;
        paint();
        n = end + 1;
        if (n > to) {
          ctx.later(() => {
            st.reader = null;
            st.hit = '';
            st.busy = false;
            paint();
            done?.();
          }, 320);
          return;
        }
        ctx.later(tick, TICK);
      };
      tick();
    };

    /** Where a notch strikes or not, said by HIS notch (null: both strike there). */
    const notchSay = (v) => {
      if (v % st.a && v % st.b) return T.neither(v);
      if (v % st.a) return T.notA(v);
      if (v % st.b) return T.notB(v);
      return null;
    };
    const family = (v) =>
      v === st.a + st.b ? 'somme' : v === st.a * st.b && v !== lcm(st.a, st.b) ? 'produit' : undefined;
    /** His notch shown by itself: a hole in each row whose automaton strikes there, a red ring where it does not. */
    const showNotch = (v) => {
      st.mine = v;
      st.ha = v % st.a === 0 ? [v] : [];
      st.hb = v % st.b === 0 ? [v] : [];
      st.bad = v % st.a ? { n: v, row: 'a' } : v % st.b ? { n: v, row: 'b' } : null;
    };

    slide(ctx, sc, {
      live: () => st.live && !st.busy && (st.punch !== null || st.L !== null),
      zone: (at) =>
        at[1] > TAPE.top - 100 && at[1] < TAPE.top + TAPE.h && at[0] > TAPE.x0 - 20 && at[0] < TAPE.x0 + 100 * TAPE.step
          ? st.punch !== null
            ? 'punch'
            : st.L !== null
              ? 'cut'
              : null
          : null,
      move: (id, at) => {
        clearVerdict(ctx);
        if (id === 'punch') setPunch(notchAt(at[0], st.from, 1));
        else setCut(notchAt(at[0] + TAPE.step / 2, st.from, 1));
      },
    });

    /** The punch over notch n, the console's field showing it; his last refused hole goes (his gesture). */
    const setPunch = (n) => {
      st.punch = Math.max(1, Math.min(99, n));
      st.bad = null;
      if (st.field) {
        st.field.input.value = String(st.punch);
        st.field.node.classList.add('has-value');
        st.field.node.classList.remove('is-no');
      }
      paint();
    };
    /** The scissors at L: the loop he played goes (another length), the rows back as punched. */
    const setCut = (n) => {
      st.L = Math.max(1, Math.min(99, n));
      if (st.loop && st.loop.L !== st.L) {
        st.loop = null;
        rows();
      }
      if (st.field) {
        st.field.input.value = String(st.L);
        st.field.node.classList.add('has-value');
        st.field.node.classList.remove('is-no');
      }
      paint();
    };

    /** « Percer »: the punch at the notch typed (or slid to). */
    const punchHere = () => {
      if (!st.live || st.busy) return;
      const v = st.field.value();
      if (v === null || !whole(v) || v > 99) {
        refuse(ctx, st.field, v === null ? KIT_SAY.typeNumber : T.notch);
        return;
      }
      ctx.touch?.();
      clearVerdict(ctx);
      if (v !== st.punch) setPunch(v);
      st.onPunch?.(v);
    };
    /** The console of the punch: the notch typed (the punch follows) and « Percer ». */
    const punchDock = (q) => {
      const f = ctx.field(T.punchLabel, '', 'am-punch', {});
      st.field = f;
      ctx.on(f.input, 'input', () => {
        f.node.classList.remove('is-no');
        const v = f.value();
        if (st.live && v !== null && whole(v) && v <= 99) {
          st.punch = v;
          st.bad = null;
          paint();
        }
      });
      ctx.on(f.input, 'keydown', (e) => e.key === 'Enter' && punchHere());
      const go = ctx.button(T.punchBtn, 'am-punch-go', 'k2-btn--go');
      go.onclick = punchHere;
      sh.setDock(ask(ctx, q, T.punchHow), f.node, go);
      setPunch(st.punch);
      f.focus();
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalPunch, done: k > 0 },
          { text: T.goalLoop, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: the drum's row, then the bell's; the tape played ──
    const live1 = (next) => {
      sh.goals(null);
      st.ha = [0];
      st.hb = [0];
      paint();
      ctx.say(T.hello);
      const row = (kind, then) => {
        const r = kind === 'a' ? st.a : st.b;
        const name = kind === 'a' ? S.names[0] : S.names[1];
        st.kind = kind;
        st.punch = kind === 'a' ? 5 : 7;
        st.live = true;
        st.onPunch = (v) => {
          const holes = kind === 'a' ? st.ha : st.hb;
          if (holes.includes(v)) {
            ctx.say(T.already(v), 'good');
            return;
          }
          if (v % r) {
            st.bad = { n: v, row: kind };
            ctx.sfx.bad();
            ctx.say(T.notMultiple(v, r), 'bad');
            paint();
            return;
          }
          if (kind === 'a') st.ha = [...st.ha, v].sort((x, y) => x - y);
          else st.hb = [...st.hb, v].sort((x, y) => x - y);
          ctx.sfx.tap?.();
          paint();
          const right = (kind === 'a' ? st.ha : st.hb).length - 1;
          if (right < 3) {
            ctx.say(T.holeOk(v, name), 'good');
            return;
          }
          // three right holes: the punch completes its row by itself
          st.live = false;
          st.field.lock(true);
          ctx.say(T.rowAuto(name), 'good');
          const rest = multiplesIn(r, 0, 99).filter((k) => !(kind === 'a' ? st.ha : st.hb).includes(k));
          st.busy = true;
          rest.forEach((k, i) =>
            ctx.later(
              () => {
                if (kind === 'a') st.ha = [...st.ha, k].sort((x, y) => x - y);
                else st.hb = [...st.hb, k].sort((x, y) => x - y);
                st.punch = k;
                ctx.sfx.tap?.();
                paint();
                if (i === rest.length - 1) {
                  st.busy = false;
                  ctx.afterVoice(then, 400);
                }
              },
              140 * (i + 1),
            ),
          );
        };
        punchDock(kind === 'a' ? T.drumQ : T.bellQ);
      };
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.first);
        row('a', () => {
          ctx.say(T.bellGo);
          row('b', () => {
            sh.setDock();
            st.punch = null;
            st.onPunch = null;
            ctx.say(T.play);
            ctx.afterVoice(
              () =>
                sweep(0, 99, null, () => {
                  st.formula = `$48 = 12 \\times 4$ et $48 = 16 \\times 3$`;
                  goals(1);
                  paint();
                  ctx.say(T.together, 'good');
                  ctx.afterVoice(next, 900);
                }),
              300,
            );
          });
        });
      }, 300);
    };

    // ── VIVRE 2: the shortest loop ──
    const live2 = (next) => {
      rows();
      st.lit = [];
      st.formula = '';
      st.L = 30;
      st.live = true;
      paint();
      ctx.say(T.loop);
      const cutHere = () => {
        if (!st.live || st.busy) return;
        const v = st.field.value();
        if (v === null || !whole(v) || v > 99) {
          refuse(ctx, st.field, v === null ? KIT_SAY.typeNumber : T.notch);
          return;
        }
        ctx.touch?.();
        clearVerdict(ctx);
        setCut(v);
        const fault = loopOf(st.a, st.b, v);
        st.loop = { L: v, fault };
        st.ha = [...multiplesIn(st.a, 0, v - 1), ...fault.a.played];
        st.hb = [...multiplesIn(st.b, 0, v - 1), ...fault.b.played];
        st.lit = [];
        paint();
        sweep(v, 99, null, () => {
          const m = lcm(st.a, st.b);
          if (fault.right && v === m) {
            st.live = false;
            st.field.lock(true);
            st.formula = `$48 = 12 \\times 4$ et $48 = 16 \\times 3$`;
            goals(2);
            paint();
            ctx.sfx.good();
            ctx.say(T.loopOk, 'good');
            ctx.afterVoice(() => {
              sh.setDock();
              next();
            }, 900);
            return;
          }
          ctx.sfx.bad();
          if (fault.right) {
            ctx.learn.miss('produit', {});
            ctx.say(T.loopLong, 'bad');
          } else if (v % st.a && v % st.b) ctx.say(T.loopBoth(v), 'bad');
          else ctx.say(v % st.b ? T.loopOffB(v) : T.loopOffA(v), 'bad');
        });
      };
      ctx.afterVoice(() => {
        const f = ctx.field(T.cutLabel, S.unit, 'am-cut', {});
        st.field = f;
        ctx.on(f.input, 'input', () => {
          f.node.classList.remove('is-no');
          const v = f.value();
          if (st.live && v !== null && whole(v) && v <= 99) {
            st.L = v;
            if (st.loop && st.loop.L !== v) {
              st.loop = null;
              rows();
            }
            paint();
          }
        });
        ctx.on(f.input, 'keydown', (e) => e.key === 'Enter' && cutHere());
        const go = ctx.button(T.cutBtn, 'am-cut-go', 'k2-btn--go');
        go.onclick = cutHere;
        sh.setDock(ask(ctx, T.cutQ, T.cutHow), f.node, go);
        setCut(st.L);
        f.focus();
      }, 300);
    };

    // ── DIRE: when they strike together; how the common multiples follow (the words are named) ──
    const dire = (next) => {
      sh.goals(null);
      st.L = null;
      st.loop = null;
      rows();
      st.lit = [0, 48, 96];
      st.formula = '';
      paint();
      ctx.say(T.dire);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.dire1Q, id: 'mu-dire1', list: S.together, key: KEY, form: 'explain' }, () => {
          ctx.say(T.named1, 'good');
          ctx.afterVoice(() => {
            st.formula = '$0 \\quad 48 \\quad 96 \\quad 144 \\quad \\ldots$';
            paint();
            askChoice(ctx, sh, { q: T.dire2Q, id: 'mu-dire2', list: S.step, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            });
          }, 500);
        });
      }, 300);
    };

    /** A new tape: the rhythms a and b, no hole but at 0. */
    const tape = (a, b) => {
      st.a = a;
      st.b = b;
      st.from = 0;
      st.ha = [0];
      st.hb = [0];
      st.lit = [];
      st.mine = null;
      st.bad = null;
      st.loop = null;
      st.L = null;
      st.punch = null;
      st.formula = '';
    };

    // ── PRÉVOIR: the first double notch, typed; the tape plays up to HIS notch; a new pair when he asks ──
    const predict = (next) => {
      sh.setDock();
      let k = 0;
      const deal = () => {
        const [a, b] = S.predict[k % S.predict.length];
        tape(a, b);
        paint();
        const right = lcm(a, b);
        const id = `mu-pred-${k}`;
        const again = () =>
          nextCase(ctx, q, T.nextBtn, id, () => {
            k += 1;
            deal();
          });
        const q = askWhole(
          ctx,
          sh,
          {
            q: T.predictQ(a, b),
            small: T.predictSmall,
            whole: T.wholeNotch,
            id,
            key: KEY,
            form: 'predict',
            ev: [KEY, right],
            judge: (v) => {
              if (v > 99) return { say: T.past(v) };
              st.mine = v;
              st.ha = [];
              st.hb = [];
              paint();
              const say = v === right ? null : (notchSay(v) ?? T.notFirst(v));
              const fam = v === right ? undefined : family(v);
              sweep(
                0,
                v,
                (n) => {
                  if (n % a === 0) st.ha = [...st.ha, n];
                  if (n % b === 0) st.hb = [...st.hb, n];
                },
                () => {
                  if (!say) {
                    st.formula = `$${right} = ${a} \\times ${right / a}$ et $${right} = ${b} \\times ${right / b}$`;
                    paint();
                    ctx.say(T.predOk, 'good');
                    ctx.afterVoice(next, 900);
                    return;
                  }
                  ctx.say(say, 'bad');
                  again();
                },
              );
              return say ? { next: true, ...(fam ? { family: fam } : {}) } : true;
            },
          },
          () => {},
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER 1: no common factor, 7 and 11 — his notch alone, the tape played only when it is right ──
    const coprime = (next) => {
      sh.setDock();
      tape(...S.coprime);
      paint();
      const [a, b] = S.coprime;
      const right = lcm(a, b);
      ctx.say(T.coprime);
      ctx.afterVoice(() => {
        askWhole(
          ctx,
          sh,
          {
            q: T.predictQ(a, b),
            small: T.predictSmall,
            whole: T.wholeNotch,
            id: 'mu-coprime',
            key: KEY,
            form: 'apply',
            ev: [KEY, right],
            onEdit: () => {
              st.mine = null;
              st.bad = null;
              st.ha = [0];
              st.hb = [0];
              paint();
            },
            judge: (v) => {
              if (v > 99) return { say: T.past(v) };
              showNotch(v);
              paint();
              if (v === right) return true;
              return { say: notchSay(v) ?? T.notFirst(v), family: family(v) };
            },
          },
          () => {
            st.bad = null;
            st.mine = null;
            rows();
            paint();
            sweep(0, 99, null, () => {
              st.formula = `$77 = 7 \\times 11$`;
              paint();
              ctx.say(T.coprimeOk, 'good');
              ctx.afterVoice(next, 900);
            });
          },
        );
      }, 300);
    };

    // ── VARIER 2: Nino's « 192 » ──
    const nino = (next) => {
      sh.setDock();
      tape(...S.first);
      rows();
      st.lit = [0, 48, 96];
      st.extra = 'Nino';
      st.formula = `$12 \\times 16 = ${S.nino}$`;
      paint();
      ctx.say(T.nino);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.ninoQ, id: 'mu-nino', list: S.ninoSays, key: KEY, form: 'decide' }, () => {
          ctx.say(T.ninoOk, 'good');
          ctx.afterVoice(() => {
            st.extra = '';
            paint();
            next();
          }, 800);
        });
      }, 400);
    };

    // ── VARIER 3: two common multiples greater than 100, on the tape from 100 ──
    const beyond = (next) => {
      sh.setDock();
      tape(...S.first);
      st.from = 100;
      st.ha = [];
      st.hb = [];
      paint();
      ctx.say(T.beyond);
      const [a, b] = S.first;
      const sayOf = (v) => {
        if (v <= 100) return T.notBeyond(v);
        if (v % a) return T.notMultiple(v, a);
        if (v % b) return T.notMultiple(v, b);
        return null;
      };
      ctx.afterVoice(() => {
        askWholes(
          ctx,
          sh,
          {
            q: T.beyondQ,
            small: T.beyondSmall,
            whole: T.wholeNotch,
            fields: [
              { label: T.beyondFirstLabel, unit: '' },
              { label: T.beyondSecondLabel, unit: '' },
            ],
            id: 'mu-beyond',
            key: KEY,
            form: 'apply',
            onEdit: () => {
              st.lit = [];
              st.ha = [];
              st.hb = [];
              st.bad = null;
              paint();
            },
            judge: ([u, v]) => {
              const shown = [u, v].filter((x) => x >= 100 && x <= 199);
              st.ha = shown.filter((x) => x % a === 0);
              st.hb = shown.filter((x) => x % b === 0);
              st.lit = shown;
              const off = shown.find((x) => x % a || x % b);
              st.bad = off === undefined ? null : { n: off, row: off % a ? 'a' : 'b' };
              paint();
              if (u === v) return { say: T.same };
              return sayOf(u) || sayOf(v) ? { say: sayOf(u) ?? sayOf(v) } : true;
            },
          },
          ([u, v]) => {
            st.bad = null;
            rows();
            st.lit = multiplesIn(48, 100, 199);
            st.mine = null;
            st.formula = `$${u} = 48 \\times ${u / 48}$ et $${v} = 48 \\times ${v / 48}$`;
            paint();
            ctx.say(T.beyondOk, 'good');
            ctx.afterVoice(next, 900);
          },
        );
      }, 300);
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, dire, predict, coprime, nino, beyond, ecrire]).start();
  },
};
