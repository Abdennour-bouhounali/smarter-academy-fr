/**
 * « Le musée des automates » — place 3, « Les engrenages » (P3, K.rendezvous: a meeting read as a number of turns or a
 * duration). The dancer's mechanism, open: two MESHED WHEELS drawn to scale (one pitch: a wheel's radius follows its
 * teeth), a red mark on each, face to face at the start; a CRANK on the small wheel, turned by the pointer around it
 * (forward only — or → held); the counters: teeth passed, each wheel's turns and the teeth at each full turn.
 * VIVRE: 14 and 35 teeth cranked until the marks meet again (70 teeth: 5 turns and 2); then 20 and 32, the crank
 * locked: two numbers of turns typed, the mechanism plays them (8 and 5). DIRE (what the smallest common multiple counts;
 * which wheel turns more), PRÉVOIR (the turns of one wheel until the first meeting, typed — the small or the large one in
 * turn —, the mechanism plays HIS turns; a new pair after a miss), VARIER (two turntables of 48 s and 64 s and the
 * room's clock: 192 s, then 3 min 12 s; Nino's « 192 tours »; a meeting or a sharing, two notes hung on two hooks),
 * ÉCRIRE (a brevet copy), the window.
 */
import {
  INK,
  centresOf,
  clockAfter,
  clockSvg,
  countersSvg,
  gearsSvg,
  hookSvg,
  lcm,
  meshAt,
  museumSvg,
  noteSvg,
  turntableSvg,
  who,
  zeroSvg,
} from '../field';
import { ask, askChoice, askWhole, askWholes, beats, carry, clearVerdict, nextCase, scene, slide } from './common';

/** The steps of a played motion, and a step's length (ms). */
const STEPS = 30;
const TICK = 50;
/** The most a crank's move may turn at once (degrees): a jump of the pointer never skips the meeting. */
const MAX_TURN = 60;

/** The place open now: the module's `key` reaches it (→ held turns the crank). */
let here = null;

export default {
  key(e) {
    here?.key(e);
  },
  leave() {
    here = null;
  },
  enter(ctx) {
    const T = ctx.story.talk.roues;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: museumSvg(600) });
    const { sh } = sc;
    const st = {
      na: S.first[0],
      nb: S.first[1],
      t: 0,
      tMax: Infinity,
      crank: false,
      live: false,
      busy: false,
      show: true, // the counters show their numbers
      gears: true,
      tables: null, // VARIER: { secs }
      notes: null, // VARIER: { meet, share, hung: { meet, share } }
      formula: '',
      extra: '',
      onTurn: null,
    };
    // what the walk reads (apps/web/e2e/automata-museum.mjs)
    sh.view.amState = () => ({
      na: st.na,
      nb: st.nb,
      t: Math.round(st.t * 100) / 100,
      turns: [meshAt(st.na, st.nb, st.t).turnsA, meshAt(st.na, st.nb, st.t).turnsB],
      face: meshAt(st.na, st.nb, st.t).face,
      live: st.live,
      busy: st.busy,
      crank: st.crank,
      secs: st.tables?.secs ?? null,
      hung: st.notes ? { ...st.notes.hung } : null,
      formula: st.formula,
      centres: centresOf(st.na, st.nb),
    });

    const NOTE = { x: 250, meet: 210, share: 400, w: 400 };
    const HOOKS = { meet: [690, 250], share: [690, 470], w: 400 };
    const paint = () => {
      let things = '';
      if (st.gears) {
        things += gearsSvg(st.na, st.nb, st.t, { crank: st.crank, live: st.live && !st.busy });
        things += countersSvg(st.na, st.nb, st.t, { show: st.show });
      }
      if (st.tables) {
        const s = st.tables.secs;
        things += turntableSvg(190, 400, 120, (360 * s) / S.duration[0], S.tables[0], '#3b6cf6');
        things += turntableSvg(470, 400, 120, (360 * s) / S.duration[1], S.tables[1], '#d9822b');
        things += clockSvg(640, 120, ...clockAfter(S.start, s));
        things += `<text class="am-table__secs" x="755" y="230" text-anchor="middle" fill="${INK}">${s} s depuis ${S.start} h</text>`;
      }
      if (st.notes) {
        const { hung } = st.notes;
        things += hookSvg(...HOOKS.meet, HOOKS.w, T.hookMeetLabel, { on: hung.meet === 'meet', id: 'meet' });
        things += hookSvg(...HOOKS.share, HOOKS.w, T.hookShareLabel, { on: hung.share === 'share', id: 'share' });
      }
      things += who('Karim', 820, 700) + zeroSvg(700, 706, 0.82);
      if (st.extra) things += who(st.extra, 900, 700);
      sc.set('things', things);
      let pieces = '';
      if (st.notes) {
        const at = (id) => noteAt(id);
        for (const id of ['meet', 'share']) {
          const [x, y] = at(id);
          pieces += noteSvg(x, y, NOTE.w - 20, S.notes[id], {
            piece: st.live && !Object.values(st.notes.hung).includes(id) ? id : '',
            cls: Object.values(st.notes.hung).includes(id) ? 'is-hung' : '',
          });
        }
      }
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 30, 'am-formula');
    };
    const noteAt = (id) => {
      const hook = Object.entries(st.notes.hung).find(([, v]) => v === id)?.[0];
      if (hook) return [HOOKS[hook][0], HOOKS[hook][1] + 4];
      return [NOTE.x, NOTE[id]];
    };

    /** The crank turned to t teeth (forward only, up to `tMax`): a wheel's full turn rings. */
    const turnTo = (t) => {
      const before = meshAt(st.na, st.nb, st.t);
      st.t = Math.max(st.t, Math.min(st.tMax, t));
      const after = meshAt(st.na, st.nb, st.t);
      if (after.turnsA > before.turnsA) ctx.sfx.tap?.();
      if (after.turnsB > before.turnsB) ctx.sfx.bell?.();
      paint();
      st.onTurn?.(after);
    };
    /** The pointer's angle around the small wheel's centre (degrees, clockwise on the screen). */
    const angleAt = (at) => {
      const { A } = centresOf(st.na, st.nb);
      return (Math.atan2(at[1] - A[1], at[0] - A[0]) * 180) / Math.PI;
    };
    let last = null;
    slide(ctx, sc, {
      live: (id) => id === 'crank' && st.crank && st.live && !st.busy,
      zone: (at) => {
        if (!st.crank) return null;
        const { A, ra } = centresOf(st.na, st.nb);
        return Math.hypot(at[0] - A[0], at[1] - A[1]) < ra + 30 ? 'crank' : null;
      },
      start: (id, at) => {
        last = angleAt(at);
      },
      move: (id, at) => {
        const a = angleAt(at);
        let d = a - last;
        if (d > 180) d -= 360;
        if (d < -180) d += 360;
        last = a;
        if (d <= 0) return; // the crank turns forward only
        turnTo(st.t + (Math.min(d, MAX_TURN) / 360) * st.na);
      },
    });
    here = {
      key: (e) => {
        if (e.key !== 'ArrowRight' || !st.crank || !st.live || st.busy) return;
        e.preventDefault?.();
        ctx.touch?.();
        turnTo(st.t + 1);
      },
    };

    /** The mechanism PLAYS from t0 to t1 teeth (a motion of planned steps), then `done()`. */
    const run = (t0, t1, done) => {
      st.busy = true;
      st.t = t0;
      let k = 0;
      const tick = () => {
        k += 1;
        const before = meshAt(st.na, st.nb, st.t);
        st.t = t0 + ((t1 - t0) * k) / STEPS;
        const after = meshAt(st.na, st.nb, st.t);
        if (after.turnsA > before.turnsA) ctx.sfx.tap?.();
        if (after.turnsB > before.turnsB) ctx.sfx.bell?.();
        paint();
        if (k < STEPS) {
          ctx.later(tick, TICK);
          return;
        }
        st.t = t1;
        st.busy = false;
        paint();
        ctx.later(done, 250);
      };
      paint();
      ctx.later(tick, TICK);
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalCrank, done: k > 0 },
          { text: T.goalSet, done: k > 1 },
        ],
        ctx.place.name,
      );
    /** Two wheels, the marks face to face, nothing passed. */
    const wheels = (na, nb) => {
      st.na = na;
      st.nb = nb;
      st.t = 0;
      st.tMax = Infinity;
      st.crank = false;
      st.gears = true;
      st.show = true;
      st.formula = '';
    };

    // ── VIVRE 1: 14 and 35, the crank turned until the marks meet again ──
    const live1 = (next) => {
      sh.goals(null);
      wheels(...S.first);
      st.crank = true;
      st.tMax = lcm(st.na, st.nb);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        st.live = true;
        paint();
        ctx.say(T.first);
        sh.setDock(ask(ctx, T.crankQ, T.crankHow));
        st.onTurn = (m) => {
          if (!m.face) return;
          st.live = false;
          st.onTurn = null;
          st.formula = `$70 = 14 \\times ${m.turnsA}$ et $70 = 35 \\times ${m.turnsB}$`;
          goals(1);
          paint();
          ctx.sfx.good();
          ctx.say(T.met, 'good');
          ctx.afterVoice(() => {
            sh.setDock();
            next();
          }, 1200);
        };
      }, 300);
    };

    // ── VIVRE 2: 20 and 32, the crank locked: the turns typed, the mechanism plays them ──
    const live2 = (next) => {
      wheels(...S.set);
      paint();
      ctx.say(T.set);
      const [na, nb] = S.set;
      ctx.afterVoice(() => {
        st.live = true;
        const q = askWholes(
          ctx,
          sh,
          {
            q: T.setQ,
            small: T.setHow,
            whole: T.wholeTurns,
            fields: [
              { label: T.turnsSmallLabel, unit: '' },
              { label: T.turnsLargeLabel, unit: '' },
            ],
            go: T.playBtn,
            id: 'ro-set',
            onEdit: () => {
              if (st.busy) return;
              st.t = 0;
              paint();
            },
            judge: ([x, y]) => {
              const ta = na * x;
              const tb = nb * y;
              if (ta !== tb) {
                // the same teeth pass on both wheels: the mechanism cannot play it
                st.t = 0;
                paint();
                return { say: T.impossible(ta, tb), family: 'unite' };
              }
              run(0, ta, () => {
                if (ta !== lcm(na, nb)) ctx.say(T.before, 'bad');
              });
              if (ta !== lcm(na, nb)) {
                ctx.learn.miss('produit', {});
                return { quiet: true };
              }
              return true;
            },
          },
          () => {
            // the turns he typed are being played: the verdict once the marks face each other
            const wait = () => {
              if (st.busy) {
                ctx.later(wait, 120);
                return;
              }
              st.live = false;
              st.formula = `$160 = 20 \\times 8$ et $160 = 32 \\times 5$`;
              goals(2);
              paint();
              ctx.say(T.setOk, 'good');
              ctx.afterVoice(() => {
                sh.setDock();
                next();
              }, 1200);
            };
            wait();
          },
        );
        q.fields[0].focus();
      }, 300);
    };

    // ── DIRE: what the smallest common multiple counts; which wheel turns more ──
    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.dire1Q, id: 'ro-dire1', list: S.counts, key: KEY, form: 'explain' }, () => {
          ctx.say(T.named1, 'good');
          ctx.afterVoice(() => {
            askChoice(ctx, sh, { q: T.dire2Q, id: 'ro-dire2', list: S.more, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            });
          }, 500);
        });
      }, 300);
    };

    // ── PRÉVOIR: the turns of one wheel until the first meeting; the mechanism plays HIS turns ──
    const predict = (next) => {
      sh.setDock();
      let k = 0;
      const deal = () => {
        const [na, nb, which] = S.predict[k % S.predict.length];
        wheels(na, nb);
        paint();
        const n = which === 'a' ? na : nb;
        const m = lcm(na, nb);
        const right = m / n;
        const id = `ro-pred-${k}`;
        const again = () =>
          nextCase(ctx, q, T.nextBtn, id, () => {
            k += 1;
            deal();
          });
        const q = askWhole(
          ctx,
          sh,
          {
            q: which === 'a' ? T.predictSmallQ(na, nb) : T.predictLargeQ(na, nb),
            small: T.predictSmall,
            whole: T.wholeTurns,
            id,
            key: KEY,
            form: 'predict',
            ev: [KEY, right],
            judge: (v) => {
              const t = v * n;
              const say = v === right ? null : t % (which === 'a' ? nb : na) ? T.predOff(v) : T.predLate(v);
              const fam = v === m ? 'unite' : say && !(t % (which === 'a' ? nb : na)) ? 'produit' : undefined;
              run(0, t, () => {
                if (!say) {
                  st.formula = `$${m} = ${na} \\times ${m / na}$ et $${m} = ${nb} \\times ${m / nb}$`;
                  paint();
                  ctx.say(T.predOk, 'good');
                  ctx.afterVoice(next, 900);
                  return;
                }
                ctx.say(say, 'bad');
                again();
              });
              return say ? { next: true, ...(fam ? { family: fam } : {}) } : true;
            },
          },
          () => {},
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER 1: two turntables and the room's clock: a duration, then minutes and seconds ──
    const duration = (next) => {
      sh.setDock();
      st.gears = false;
      st.tables = { secs: 0 };
      paint();
      const [d1, d2] = S.duration;
      const right = lcm(d1, d2);
      /** The turntables and the clock run from s0 to s1 seconds. */
      const play = (s0, s1, done) => {
        st.busy = true;
        let k = 0;
        const tick = () => {
          k += 1;
          st.tables.secs = Math.round(s0 + ((s1 - s0) * k) / STEPS);
          paint();
          if (k < STEPS) ctx.later(tick, TICK);
          else {
            st.busy = false;
            ctx.later(done, 250);
          }
        };
        ctx.later(tick, TICK);
      };
      ctx.say(T.duration);
      ctx.afterVoice(() => {
        askWhole(
          ctx,
          sh,
          {
            q: T.durationQ,
            small: T.durationSmall,
            whole: T.wholeSecs,
            id: 'ro-duration',
            unit: 's',
            key: KEY,
            form: 'apply',
            ev: [KEY, right],
            onEdit: () => {
              if (st.busy) return;
              st.tables.secs = 0;
              paint();
            },
            judge: (v) => {
              if (v === right) return true;
              st.tables.secs = Math.min(v, 99999);
              paint();
              if (v % d1) return { say: T.durOff(v, S.tables[0]), family: v === d1 + d2 ? 'somme' : undefined };
              if (v % d2) return { say: T.durOff(v, S.tables[1]), family: v === d1 + d2 ? 'somme' : undefined };
              return { say: T.durLate(v), family: 'produit' };
            },
          },
          () => {
            play(0, right, () => {
              st.formula = `$192 = 48 \\times 4$ et $192 = 64 \\times 3$`;
              paint();
              ctx.say(T.durationOk, 'good');
              ctx.afterVoice(() => {
                askWholes(
                  ctx,
                  sh,
                  {
                    q: T.clockQ,
                    small: T.clockSmall,
                    whole: T.wholeSecs,
                    min: 0,
                    fields: [
                      { label: T.minLabel, unit: 'min' },
                      { label: T.secLabel, unit: 's' },
                    ],
                    id: 'ro-clock',
                    key: KEY,
                    form: 'apply',
                    judge: ([m, s]) => {
                      if (s >= 60) return { say: T.sixty };
                      if (m * 60 + s !== right) return { say: T.clockOff(m, s), family: 'unite' };
                      return true;
                    },
                  },
                  () => {
                    st.formula = `$192 = 3 \\times 60 + 12$`;
                    paint();
                    ctx.say(T.clockOk, 'good');
                    ctx.afterVoice(next, 900);
                  },
                );
              }, 400);
            });
          },
        );
      }, 300);
    };

    // ── VARIER 2: Nino's « 192 tours » ──
    const nino = (next) => {
      sh.setDock();
      st.extra = 'Nino';
      paint();
      ctx.say(T.nino);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.ninoQ, id: 'ro-nino', list: S.ninoSays, key: KEY, form: 'decide' }, () => {
          ctx.say(T.ninoOk, 'good');
          ctx.afterVoice(() => {
            st.extra = '';
            paint();
            next();
          }, 800);
        });
      }, 400);
    };

    // ── VARIER 3: a meeting, or a sharing? Two notes hung on two hooks ──
    const notes = (next) => {
      sh.setDock();
      st.tables = null;
      st.formula = '';
      st.notes = { hung: { meet: null, share: null } };
      st.live = true;
      paint();
      let done = false;
      const hang = (id, hook) => {
        if (!st.live || done) return false;
        clearVerdict(ctx);
        if (st.notes.hung[hook]) return false;
        if (id !== hook) {
          ctx.sfx.bad();
          ctx.learn.miss('partage', {});
          ctx.say(id === 'meet' ? T.meetAsShare : T.shareAsMeet, 'bad');
          return false;
        }
        st.notes.hung[hook] = id;
        ctx.sfx.good();
        paint();
        if (!st.notes.hung.meet || !st.notes.hung.share) {
          ctx.say(id === 'meet' ? T.meetOk : T.shareOk, 'good');
          return true;
        }
        done = true;
        st.live = false;
        ctx.learn.ok(KEY, 'decide');
        st.formula = `$\\text{PGCD}(${S.share[0]} ; ${S.share[1]}) = ${S.shareGcd}$`;
        paint();
        ctx.say(T.notesOk, 'good');
        ctx.afterVoice(next, 1200);
        return true;
      };
      let pick = null;
      carry(ctx, sc, {
        radius: 230,
        piece: (id) => {
          if (!st.notes || !st.live || done || Object.values(st.notes.hung).includes(id)) return null;
          return { at: noteAt(id), svg: (x, y) => noteSvg(x, y, NOTE.w - 20, S.notes[id], { cls: 'is-lifted' }) };
        },
        targets: () => [
          { c: HOOKS.meet, hook: 'meet' },
          { c: HOOKS.share, hook: 'share' },
        ],
        drop: (id, slot) => hang(id, slot.hook),
        click: (id) => {
          if (!st.live || done) return;
          pick = pick === id ? null : id;
          ctx.sfx.tap?.();
        },
      });
      // a click on a hook hangs the note he clicked first (a mouse-only student)
      ctx.on(sh.svg, 'click', (e) => {
        const h = e.target.closest?.('[data-am-hook]');
        if (!h || !pick) return;
        const id = pick;
        pick = null;
        hang(id, h.dataset.amHook);
      });
      ctx.say(T.notes);
      ctx.afterVoice(() => sh.setDock(ask(ctx, T.notesQ, T.notesHow)), 300);
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.notes = null;
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, dire, predict, duration, nino, notes, ecrire]).start();
  },
};
