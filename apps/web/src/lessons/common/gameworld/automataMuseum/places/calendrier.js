/**
 * « Le musée des automates » — place 4, « Le calendrier » (P3, K.equipes: several rhythms, counted from day 1). The
 * great hall's wall calendar, days in rows of 7 under the days of the week, 35 days a page; the old automata on their
 * stands, each with its coloured PEG. An old machine plays one day, then rests: a cycle is the rest + 1. He TAPS a day to
 * plant a peg; a typed day turns the pages up to HIS day, the pegs shown up to it, never further.
 * VIVRE: the magician (rest 3) and the acrobat (rest 9), pegs planted until day 21 holds both; then the dragon (rest 11):
 * the day all three play again, typed (61). DIRE (the dragon's cycle, « 1 day, then 11 of rest »; why day 21, not 20),
 * PRÉVOIR (two rests, the day typed, the calendar turns to HIS day; a new pair after a miss), VARIER (the weekday of day
 * 21; Nino's « day 27 »; how many times each played from day 1 to day 60), ÉCRIRE (a brevet copy), the window.
 */
import {
  AMBER,
  BLUE,
  CAL,
  GREEN,
  PAGE,
  calendarSvg,
  dayTogether,
  lcmOf,
  museumSvg,
  pageOf,
  playDays,
  playsOn,
  standSvg,
  who,
  zeroSvg,
} from '../field';
import { ask, askChoice, askWhole, askWholes, beats, clearVerdict, nextCase, scene, tap } from './common';

/** How long a page stays when the days pass (ms). */
const FLIP = 260;

export default {
  enter(ctx) {
    const T = ctx.story.talk.calendrier;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: museumSvg(600) });
    const { sh } = sc;
    const COLORS = [BLUE, AMBER, GREEN];
    const st = {
      autos: [], // [{ id, name, rest, color, days: [planted] | null (all its days) }]
      page: 0,
      upTo: PAGE, // the pegs are shown up to this day
      mine: null,
      bad: null,
      lit: [],
      live: false,
      busy: false,
      pager: false,
      formula: '',
      extra: '',
      onDay: null,
    };
    // what the walk reads (apps/web/e2e/automata-museum.mjs)
    sh.view.amState = () => ({
      page: st.page,
      mine: st.mine,
      upTo: st.upTo,
      autos: st.autos.map((a) => ({ name: a.name, rest: a.rest, days: a.days ? [...a.days] : null })),
      lit: [...st.lit],
      live: st.live,
      busy: st.busy,
      formula: st.formula,
    });
    const cycleOf = (a) => a.rest + 1;

    const paint = () => {
      const first = st.page * PAGE + 1;
      const last = Math.min(first + PAGE - 1, st.upTo);
      const pegs = st.autos.map((a) => ({
        id: a.id,
        color: a.color,
        days: (a.days ?? playDays(cycleOf(a), first, last)).filter((d) => d >= first && d <= last),
      }));
      let things = calendarSvg(st.page, pegs, { mine: st.mine, bad: st.bad, lit: st.lit, live: st.live });
      if (st.pager) {
        const y = CAL.y - 36;
        things += `<g class="am-pager" data-am-page="-1"><rect x="${CAL.x - 4}" y="${y - 20}" width="44" height="34" rx="10"/><text x="${CAL.x + 18}" y="${y + 4}" text-anchor="middle">◀</text></g>`;
        things += `<g class="am-pager" data-am-page="1"><rect x="${CAL.x + 7 * CAL.cw - 40}" y="${y - 20}" width="44" height="34" rx="10"/><text x="${CAL.x + 7 * CAL.cw - 18}" y="${y + 4}" text-anchor="middle">▶</text></g>`;
      }
      st.autos.forEach((a, i) => {
        things += standSvg(560, 96 + i * 104, a.name, a.color, T.standLine(a.rest), {
          on: st.mine !== null && playsOn(st.mine, cycleOf(a)),
        });
      });
      things += who('Mme Vidal', 820, 700) + zeroSvg(700, 706, 0.82);
      if (st.extra) things += who(st.extra, 900, 700);
      sc.set('things', things);
      sc.plate('formula', st.formula, 480, 30, 'am-formula');
    };

    tap(ctx, sc, 'day', (v) => {
      if (!st.live || st.busy || !st.onDay) return;
      ctx.touch?.();
      clearVerdict(ctx);
      st.bad = null;
      st.onDay(Number(v));
    });
    tap(ctx, sc, 'page', (v) => {
      if (!st.pager || st.busy) return;
      ctx.touch?.();
      st.page = Math.max(0, Math.min(5, st.page + Number(v)));
      ctx.sfx.page?.();
      paint();
    });

    /** The days pass, a page at a time, up to day `d` (his day): then `done()`. */
    const passTo = (d, done) => {
      st.busy = true;
      st.upTo = d;
      const to = pageOf(d);
      const step = () => {
        if (st.page < to) {
          st.page += 1;
          ctx.sfx.page?.();
          paint();
          ctx.later(step, FLIP);
          return;
        }
        if (st.page > to) st.page = to;
        st.mine = d;
        st.busy = false;
        paint();
        done();
      };
      st.page = 0;
      st.mine = null;
      paint();
      ctx.later(step, FLIP);
    };
    /** Who plays on day d, said: « le magicien et l’acrobate jouent ; le dragon se repose ». */
    const whoSays = (d) => {
      const on = st.autos.filter((a) => playsOn(d, cycleOf(a))).map((a) => a.name);
      const off = st.autos.filter((a) => !playsOn(d, cycleOf(a))).map((a) => a.name);
      return T.dayWho(d, on, off);
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalPegs, done: k > 0 },
          { text: T.goalThree, done: k > 1 },
        ],
        ctx.place.name,
      );
    const auto = (id, name, rest, i, days = [1]) => ({ id, name, rest, color: COLORS[i], days });

    // ── VIVRE 1: the magician's pegs, then the acrobat's, until day 21 holds both ──
    const live1 = (next) => {
      sh.goals(null);
      const [r1, r2] = S.first;
      st.autos = [auto('m', S.autos.magician, r1, 0)];
      st.page = 0;
      st.upTo = PAGE;
      paint();
      ctx.say(T.hello);
      const plant = (k, need, then) => {
        const a = st.autos[k];
        const c = cycleOf(a);
        st.live = true;
        st.onDay = (d) => {
          if (a.days.includes(d)) {
            ctx.say(T.already(d), 'good');
            return;
          }
          if (!playsOn(d, c)) {
            const p = 1 + Math.floor((d - 1) / c) * c;
            st.bad = d;
            ctx.sfx.bad();
            if (d === p + a.rest || d === c) ctx.learn.miss('repos', {});
            ctx.say(T.rests(d, a.name, p, a.rest), 'bad');
            paint();
            return;
          }
          a.days = [...a.days, d].sort((x, y) => x - y);
          ctx.sfx.tap?.();
          paint();
          if (a.days.length - 1 < need) {
            ctx.say(T.pegOk(d, a.name), 'good');
            return;
          }
          // the row completes itself
          st.live = false;
          st.onDay = null;
          const rest = playDays(c, 1, PAGE).filter((x) => !a.days.includes(x));
          st.busy = true;
          ctx.say(T.cycle(a.rest, c), 'good');
          st.formula = `$1 + ${a.rest} = ${c}$`;
          paint();
          const end = () => {
            a.days = null;
            st.busy = false;
            paint();
            ctx.afterVoice(then, 500);
          };
          if (!rest.length) {
            end();
            return;
          }
          rest.forEach((x, i) =>
            ctx.later(
              () => {
                a.days = [...a.days, x];
                ctx.sfx.tap?.();
                paint();
                if (i === rest.length - 1) end();
              },
              220 * (i + 1),
            ),
          );
        };
      };
      ctx.afterVoice(() => {
        goals(0);
        sh.setDock(ask(ctx, T.pegQ(S.autos.magician), T.pegHow));
        ctx.say(T.first);
        plant(0, 3, () => {
          st.autos = [...st.autos, auto('a', S.autos.acrobat, r2, 1)];
          st.formula = '';
          paint();
          sh.setDock(ask(ctx, T.pegQ(S.autos.acrobat), T.pegHow));
          ctx.say(T.acrobatGo);
          plant(1, 2, () => {
            const d = dayTogether([r1 + 1, r2 + 1]);
            st.lit = [d];
            st.formula = `$${d} = 1 + ${d - 1}$`;
            goals(1);
            paint();
            ctx.sfx.good();
            ctx.say(T.both, 'good');
            ctx.afterVoice(() => {
              sh.setDock();
              next();
            }, 1200);
          });
        });
      }, 300);
    };

    // ── VIVRE 2: the dragon joins; the day the three play together, typed ──
    const live2 = (next) => {
      const [r1, r2] = S.first;
      st.autos = [
        auto('m', S.autos.magician, r1, 0, null),
        auto('a', S.autos.acrobat, r2, 1, null),
        auto('d', S.autos.dragon, S.dragon, 2, null),
      ];
      st.lit = [];
      st.formula = '';
      paint();
      ctx.say(T.dragonGo);
      const cycles = st.autos.map(cycleOf);
      const right = dayTogether(cycles);
      const m = lcmOf(cycles);
      ctx.afterVoice(() => {
        askWhole(
          ctx,
          sh,
          {
            q: T.threeQ,
            small: T.daySmall,
            whole: T.wholeDay,
            min: 2,
            id: 'ca-three',
            onEdit: () => {
              if (st.busy) return;
              st.mine = null;
              st.upTo = PAGE;
              st.page = 0;
              paint();
            },
            judge: (v) => {
              if (v > 6 * PAGE) return { say: T.far(v) };
              passTo(v, () => {});
              if (v === right) return true;
              if (v === m) return { say: T.dayLcm(v), family: 'jour-un' };
              if (st.autos.every((a) => playsOn(v, cycleOf(a)))) return { say: T.dayLate(v), family: 'produit' };
              return { say: whoSays(v) };
            },
          },
          () => {
            const wait = () => {
              if (st.busy) {
                ctx.later(wait, 120);
                return;
              }
              st.lit = [right];
              st.formula = `$${m} = 2^{2} \\times 3 \\times 5$ et $${right} = 1 + ${m}$`;
              goals(2);
              paint();
              ctx.say(T.threeOk, 'good');
              ctx.afterVoice(() => {
                sh.setDock();
                next();
              }, 1200);
            };
            wait();
          },
        );
      }, 300);
    };

    // ── DIRE: a cycle; why day 21 ──
    const dire = (next) => {
      sh.goals(null);
      st.mine = null;
      st.page = 0;
      st.upTo = PAGE;
      st.lit = [21];
      st.formula = '';
      st.autos = st.autos.slice(0, 2);
      paint();
      ctx.say(T.dire);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.dire1Q, id: 'ca-dire1', list: S.cycle, key: KEY, form: 'explain' }, () => {
          ctx.say(T.named1, 'good');
          ctx.afterVoice(() => {
            askChoice(ctx, sh, { q: T.dire2Q, id: 'ca-dire2', list: S.day21, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            });
          }, 500);
        });
      }, 300);
    };

    // ── PRÉVOIR: two rests, the day typed; the calendar turns to HIS day; a new pair when he asks ──
    const predict = (next) => {
      sh.setDock();
      let k = 0;
      const deal = () => {
        const [r1, r2] = S.predict[k % S.predict.length];
        st.autos = [auto('p', S.autos.juggler, r1, 0, null), auto('q', S.autos.walker, r2, 1, null)];
        st.page = 0;
        st.upTo = 1;
        st.mine = null;
        st.lit = [];
        st.formula = '';
        paint();
        const cycles = [r1 + 1, r2 + 1];
        const m = lcmOf(cycles);
        const right = 1 + m;
        const id = `ca-pred-${k}`;
        const again = () =>
          nextCase(ctx, q, T.nextBtn, id, () => {
            k += 1;
            deal();
          });
        const q = askWhole(
          ctx,
          sh,
          {
            q: T.predictQ(r1, r2),
            small: T.daySmall,
            whole: T.wholeDay,
            min: 2,
            id,
            key: KEY,
            form: 'predict',
            ev: [KEY, right],
            judge: (v) => {
              if (v > 6 * PAGE) return { say: T.far(v) };
              const say =
                v === right
                  ? null
                  : v === m
                    ? T.dayLcm(v)
                    : st.autos.every((a) => playsOn(v, cycleOf(a)))
                      ? T.dayLate(v)
                      : whoSays(v);
              const fam =
                v === right
                  ? undefined
                  : v === m
                    ? 'jour-un'
                    : v === r1 * r2 || v === 1 + r1 * r2
                      ? 'repos'
                      : st.autos.every((a) => playsOn(v, cycleOf(a)))
                        ? 'produit'
                        : undefined;
              passTo(v, () => {
                if (!say) {
                  st.lit = [right];
                  st.formula = `$${right} = 1 + ${m}$`;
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

    // ── VARIER 1: the weekday of day 21 ──
    const weekday = (next) => {
      sh.setDock();
      const [r1, r2] = S.first;
      st.autos = [auto('m', S.autos.magician, r1, 0, null), auto('a', S.autos.acrobat, r2, 1, null)];
      st.page = 0;
      st.upTo = PAGE;
      st.mine = null;
      st.lit = [21];
      st.formula = '';
      paint();
      ctx.say(T.weekday);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.weekdayQ, id: 'ca-week', list: S.weekday, key: KEY, form: 'apply' }, () => {
          st.formula = '$20 = 2 \\times 7 + 6$';
          paint();
          ctx.say(T.weekdayOk, 'good');
          ctx.afterVoice(next, 900);
        });
      }, 300);
    };

    // ── VARIER 2: Nino's « day 27 » ──
    const nino = (next) => {
      sh.setDock();
      st.extra = 'Nino';
      st.lit = [];
      st.formula = '$3 \\times 9 = 27$';
      paint();
      ctx.say(T.nino);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.ninoQ, id: 'ca-nino', list: S.ninoSays, key: KEY, form: 'decide' }, () => {
          ctx.say(T.ninoOk, 'good');
          ctx.afterVoice(() => {
            st.extra = '';
            paint();
            next();
          }, 800);
        });
      }, 400);
    };

    // ── VARIER 3: how many times each played from day 1 to day 60 (the pages turned by hand) ──
    const counts = (next) => {
      sh.setDock();
      const [r1, r2] = S.first;
      st.autos = [
        auto('m', S.autos.magician, r1, 0, null),
        auto('a', S.autos.acrobat, r2, 1, null),
        auto('d', S.autos.dragon, S.dragon, 2, null),
      ];
      const end = S.countTo;
      st.page = 0;
      st.upTo = end;
      st.lit = [];
      st.pager = true;
      st.formula = '';
      paint();
      const rights = st.autos.map((a) => playDays(cycleOf(a), 1, end).length);
      ctx.say(T.counts);
      ctx.afterVoice(() => {
        askWholes(
          ctx,
          sh,
          {
            q: T.countsQ,
            small: T.countsHow,
            whole: T.wholeCount,
            fields: st.autos.map((a) => ({ label: a.name, unit: 'fois' })),
            id: 'ca-counts',
            key: KEY,
            form: 'apply',
            judge: (vs) => {
              const i = vs.findIndex((v, j) => v !== rights[j]);
              if (i < 0) return true;
              return {
                say: T.countOff(st.autos[i].name, vs[i], end),
                family: vs[i] === rights[i] + 1 ? 'jour-un' : undefined,
              };
            },
          },
          () => {
            st.pager = false;
            st.formula = st.autos.map((a, i) => `$${end} = ${cycleOf(a)} \\times ${rights[i]}$`).join(', ');
            paint();
            ctx.say(T.countsOk, 'good');
            ctx.afterVoice(next, 900);
          },
        );
      }, 300);
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.pager = false;
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, dire, predict, weekday, nino, counts, ecrire]).start();
  },
};
