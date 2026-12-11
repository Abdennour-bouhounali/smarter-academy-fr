/**
 * « L’atelier des nichoirs » — place 2, « Les sachets » (P4: identical lots; the most lots is the PGCD). The assembly
 * table: a tray of screws and a tray of hooks on the left, every piece drawn, each tray saying what is in it now; the row
 * of BAGS in the middle. The number of bags is set in the console (typed, or its − / + held: they repeat), then
 * « Distribuer »: the pieces travel from the trays to the bags, a full round at a time; what cannot make a full round
 * stays in its tray and blinks, counted. What he did STAYS on the table (founder, 2026-12-11): no timer clears it — the
 * pieces travel back to their trays when he changes the number, or before his next deal.
 * VIVRE: 30 screws and 18 hooks until 6 bags; then 45 and 30 until the most (15), and what one bag holds. DIRE (what the
 * number of bags must do; the most bags), PRÉVOIR (the most bags, typed, then the table deals into HIS number; a new
 * delivery after a miss), VARIER (35 and 24; Zoé's lightest bags of 48 and 32; Maël's 18 bags), ÉCRIRE, the window.
 */
import { attachHoldRepeat } from '../../../holdRepeat';
import { KIT_SAY } from '../../kit2d/feedback';
import {
  BAGS,
  TRAY,
  bagsSvg,
  flightsSvg,
  gcd,
  roadsOf,
  traySvg,
  wavesOf,
  who,
  whole,
  workshopSvg,
  zeroSvg,
} from '../field';
import { ask, askChoice, askWhole, beats, clearVerdict, nextCase, refuse, scene } from './common';

/** The most bags the table holds. */
const MAX_BAGS = 40;
/** How long the pieces take to travel back from the bags to their trays. */
const BACK_MS = 600;
/** How long one wave of pieces travels: the whole deal in about 3 s, a wave never too quick to be seen. */
const waveMs = (waves) => Math.max(250, Math.min(480, Math.round(2800 / Math.max(waves, 1))));
/** How long an unvoiced sentence stays before the next one takes its place. */
const READ = 3200;

export default {
  enter(ctx) {
    const T = ctx.story.talk.sachets;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: workshopSvg([30, 112, 900, 472]) });
    const { sh } = sc;
    attachHoldRepeat(sh.view, '[data-k2-btn="nx-dial-minus"], [data-k2-btn="nx-dial-plus"]');
    const st = {
      v: S.first[0], // screws
      c: S.first[1], // hooks
      k: 4, // the number of bags on the dial
      held: [], // what each bag holds: [screws, hooks]
      per: [0, 0], // what each bag holds at the end of the deal
      inV: S.first[0], // what is in the trays now
      inC: S.first[1],
      left: false, // the pieces in the trays are left over: counted, they blink
      live: false,
      busy: false,
      formula: '',
      extra: '',
      field: null,
      dial: null, // locks the dial once its goal is reached
      onDeal: null,
    };
    // what the walk reads (apps/web/e2e/nest-boxes.mjs)
    sh.view.nxState = () => ({
      v: st.v,
      c: st.c,
      k: st.k,
      held: st.held.map((h) => [...h]),
      inV: st.inV,
      inC: st.inC,
      left: st.left,
      formula: st.formula,
      live: st.live,
      busy: st.busy,
    });

    let run = 0; // the deal on the table: the timers of an older one do nothing
    let returning = false; // the pieces of the last try are on their way back to the trays
    let waiting = null; // what starts once they are back
    const paint = () => {
      let things = traySvg('vis', st.inV, TRAY.screws, { left: st.left, total: st.v });
      things += traySvg('crochets', st.inC, TRAY.hooks, { left: st.left, total: st.c });
      things += `<rect class="nx-table" x="${BAGS.x - 10}" y="${BAGS.y - 12}" width="${BAGS.w + 20}" height="${BAGS.h + 24}" rx="14"/>`;
      things += bagsSvg(st.k, st.held, { lit: st.live, per: st.per });
      things += who('Jules', 640, 704) + zeroSvg(744, 706, 0.82);
      if (st.extra) things += who(st.extra, 860, 704);
      sc.set('things', things);
      sc.plate('formula', st.formula, 480, 30, 'nx-formula');
    };
    /** Another delivery on the table, `k` empty bags beside it. */
    const delivery = (v, c, k) => {
      run += 1;
      returning = false;
      waiting = null;
      sc.set('front', '');
      st.busy = false;
      st.v = v;
      st.c = c;
      st.k = k;
      st.inV = v;
      st.inC = c;
      st.held = [];
      st.per = [0, 0];
      st.left = false;
      st.formula = '';
    };
    /** The table as a deal into `k` bags leaves it when nothing stays in the trays. */
    const dealt = (k) => {
      st.k = k;
      st.per = [st.v / k, st.c / k];
      st.held = Array.from({ length: k }, () => [...st.per]);
      st.inV = 0;
      st.inC = 0;
      st.formula = equalities(k);
    };
    const equalities = (k) => `$${st.v} = ${k} \\times ${st.v / k} \\qquad ${st.c} = ${k} \\times ${st.c / k}$`;
    /**
     * The pieces of the last try travel back to their trays, in front of him, its formula with them; then `then`. A deal
     * still running is dropped: its pieces go back too.
     */
    const gather = (then = null) => {
      run += 1;
      const mine = run;
      const roads = ['v', 'c'].flatMap((kind, m) =>
        st.held[0]?.[m] ? roadsOf({ kind, round: 0, n: st.held[0][m] }, st.k, st.per, st) : [],
      );
      const home = () => {
        returning = false;
        st.busy = false;
        st.inV = st.v;
        st.inC = st.c;
        sc.set('front', '');
        paint();
        const go = waiting;
        waiting = null;
        go?.();
      };
      waiting = then;
      st.held = [];
      st.left = false;
      st.formula = '';
      if (!roads.length) return home();
      returning = true;
      paint();
      sc.set('front', flightsSvg(roads, BACK_MS, true));
      ctx.later(() => mine === run && home(), BACK_MS);
    };

    /**
     * THE DEAL into k bags, once the pieces of the last try are back: the screws a full round at a time, then the hooks,
     * seen travelling from their tray to the bags (`wavesOf`). Calls `done({ rv, rc })` when the last piece has landed
     * (rv, rc: the pieces left in the trays — they stay there, counted).
     */
    const deal = (k, done) => {
      const start = () => {
        const mine = run;
        const rv = st.v % k;
        const rc = st.c % k;
        st.busy = true;
        st.k = k;
        st.per = [(st.v - rv) / k, (st.c - rc) / k];
        st.held = Array.from({ length: k }, () => [0, 0]);
        const waves = wavesOf(st.per);
        const ms = waveMs(waves.length);
        const send = (i) => {
          if (mine !== run) return;
          if (i === waves.length) {
            st.left = rv + rc > 0;
            st.busy = false;
            paint();
            done({ rv, rc });
            return;
          }
          const w = waves[i];
          const m = w.kind === 'v' ? 0 : 1;
          if (m) st.inC -= w.n * k;
          else st.inV -= w.n * k;
          paint();
          sc.set('front', flightsSvg(roadsOf(w, k, st.per, st), ms));
          ctx.later(() => {
            if (mine !== run) return;
            st.held = st.held.map((h) => (m ? [h[0], h[1] + w.n] : [h[0] + w.n, h[1]]));
            sc.set('front', '');
            ctx.sfx.tap?.();
            paint();
            send(i + 1);
          }, ms);
        };
        paint();
        ctx.later(() => send(0), 250);
      };
      st.busy = true;
      if (returning) waiting = start;
      else gather(start);
    };
    /** He changes his answer: what his last try left on the table goes back to the trays, by his hand. */
    const onEdit = () => !returning && st.held.length && gather();
    /** « Peut-on faire plus ? », once what HIS bags hold has been read (that sentence has his numbers: no voice). */
    const thenMore = () => {
      const mine = run;
      ctx.later(() => mine === run && ctx.say(T.more, 'good'), READ);
    };
    /** What is wrong with k bags (null: nothing is left). */
    const leftSay = (k, rv, rc) =>
      rv && rc ? T.leftBoth(rv, rc) : rv ? T.leftV(rv, k, st.v) : rc ? T.leftC(rc, k, st.c) : null;

    /** HIS deal (VIVRE): the dial's number of bags, « Distribuer ». */
    const dealHere = () => {
      if (!st.live || st.busy) return;
      const k = st.field.value();
      if (k === null || !whole(k) || k > MAX_BAGS) {
        refuse(ctx, st.field, k === null ? KIT_SAY.typeNumber : whole(k) ? T.tooMany(k) : T.whole);
        return;
      }
      ctx.touch?.();
      clearVerdict(ctx);
      deal(k, ({ rv, rc }) => {
        const bad = leftSay(k, rv, rc);
        if (bad) {
          ctx.sfx.bad();
          ctx.say(bad, 'bad');
          ctx.learn.miss('un-seul', {});
          return; // what he did stays: the pieces go back when he changes the number, or deals again
        }
        ctx.sfx.good();
        st.formula = equalities(k);
        paint();
        st.onDeal?.(k);
      });
    };
    /** The console of the table: the number of bags (typed, or − / + held) and « Distribuer ». */
    const dealDock = () => {
      const f = ctx.field(T.dealLabel, '', 'nx-bags', {});
      st.field = f;
      const bags = (k) => {
        onEdit();
        st.k = k;
        paint();
      };
      // once the goal is reached (`st.live` off) the dial is still: the bags he filled are what the next question is about
      const free = () => st.live && !st.busy;
      const set = (k) => {
        const n = Math.max(1, Math.min(MAX_BAGS, k));
        f.input.value = String(n);
        f.node.classList.add('has-value');
        f.node.classList.remove('is-no');
        bags(n);
      };
      ctx.on(f.input, 'input', () => {
        f.node.classList.remove('is-no');
        const k = f.value();
        if (!free()) return;
        if (k !== null && whole(k) && k <= MAX_BAGS) bags(k);
        else onEdit();
      });
      ctx.on(f.input, 'keydown', (e) => e.key === 'Enter' && dealHere());
      const minus = ctx.button('−', 'nx-dial-minus', 'nx-dial');
      const plus = ctx.button('+', 'nx-dial-plus', 'nx-dial');
      // from a number he typed that is no number of bags (empty, 2,5), − and + go on from the bags drawn
      const now = () => (whole(f.value()) ? f.value() : st.k);
      minus.onclick = () => free() && set(now() - 1);
      plus.onclick = () => free() && set(now() + 1);
      const row = ctx.el('<div class="nx-dialrow"></div>');
      row.append(minus, f.node, plus);
      const go = ctx.button(T.dealBtn, 'nx-deal', 'k2-btn--go');
      go.onclick = dealHere;
      st.dial = () => {
        f.lock(true);
        for (const b of [minus, plus, go]) b.disabled = true;
      };
      sh.setDock(ask(ctx, T.dealQ(st.v, st.c), T.dealHow), row, go);
      set(st.k);
      f.focus();
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalBags, done: k > 0 },
          { text: T.goalMost, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: 30 screws and 18 hooks, until 6 bags ──
    const live1 = (next) => {
      sh.goals(null);
      delivery(...S.first, 4);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.first);
        st.live = true;
        const g = gcd(st.v, st.c);
        st.onDeal = (k) => {
          if (k < g) {
            ctx.say(T.works(k, st.v / k, st.c / k), 'good');
            thenMore();
            return;
          }
          st.live = false;
          st.onDeal = null;
          st.dial();
          goals(1);
          ctx.say(T.six, 'good');
          ctx.afterVoice(() => {
            sh.setDock();
            next();
          }, 900);
        };
        dealDock();
      }, 300);
    };
    // ── VIVRE 2: 45 and 30, the most bags; then what one bag holds ──
    const live2 = (next) => {
      delivery(...S.most, 5);
      paint();
      ctx.say(T.mostSay);
      ctx.afterVoice(() => {
        st.live = true;
        const g = gcd(st.v, st.c);
        st.onDeal = (k) => {
          if (k < g) {
            ctx.say(T.works(k, st.v / k, st.c / k), 'good');
            thenMore();
            return;
          }
          st.live = false;
          st.onDeal = null;
          st.dial();
          ctx.say(T.most15, 'good');
          ctx.afterVoice(() => holds(g, next), 600);
        };
        dealDock();
      }, 300);
    };
    /** What one of the g bags holds: the screws, then the hooks, typed. */
    const holds = (g, next) => {
      const one = (q, total, id, then) =>
        askWhole(
          ctx,
          sh,
          {
            q,
            small: T.holdSmall,
            whole: T.wholeOne,
            id,
            key: KEY,
            form: 'apply',
            ev: [KEY, total / g],
            judge: (x) => (x * g === total ? true : { say: T.holdNo(x, g, total) }),
          },
          then,
        );
      one(T.holdQ, st.v, 'sa-hold-v', () =>
        one(T.holdCQ, st.c, 'sa-hold-c', () => {
          goals(2);
          ctx.say(T.holdOk, 'good');
          ctx.afterVoice(next, 800);
        }),
      );
    };

    // ── DIRE: what the number of bags must do; the most bags — over the delivery the questions name, in its 6 bags ──
    const dire = (next) => {
      sh.goals(null);
      sh.setDock();
      delivery(...S.first, 1);
      dealt(gcd(...S.first));
      paint();
      ctx.say(T.dire);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.dire1Q, id: 'sa-dire1', list: S.must, key: KEY, form: 'explain' }, () => {
          ctx.say(T.named1, 'good');
          ctx.afterVoice(() => {
            askChoice(ctx, sh, { q: T.dire2Q, id: 'sa-dire2', list: S.mostIs, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            });
          }, 500);
        });
      }, 300);
    };

    // ── PRÉVOIR: the most bags, typed; the table deals into HIS number and keeps it; a new delivery when he asks ──
    const predict = (next) => {
      let k = 0;
      const round = () => {
        const [v, c] = S.predict[k % S.predict.length];
        delivery(v, c, 1);
        const right = gcd(v, c);
        paint();
        const id = `sa-pred-${k}`;
        const again = () =>
          nextCase(ctx, q, T.nextBtn, id, () => {
            k += 1;
            round();
          });
        const q = askWhole(
          ctx,
          sh,
          {
            q: T.predictQ(v, c),
            small: T.predictSmall,
            whole: T.whole,
            id,
            key: KEY,
            form: 'predict',
            ev: [KEY, right],
            judge: (x) => {
              if (x === right) return true;
              if (x > MAX_BAGS) {
                ctx.later(again, 0);
                return { say: T.predMany(x), next: true };
              }
              deal(x, again);
              if (v % x || c % x) return { say: T.predNot(x), next: true, family: 'un-seul' };
              return { say: T.predSmaller(x), next: true, family: 'pas-le-plus-grand' };
            },
          },
          () =>
            deal(right, () => {
              st.formula = equalities(right);
              paint();
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(next, 900);
            }),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(round, 300);
    };

    // ── VARIER: 35 screws and 24 hooks ──
    const coprime = (next) => {
      sh.setDock();
      delivery(...S.coprime, 1);
      const [v, c] = S.coprime;
      const right = gcd(v, c);
      paint();
      ctx.say(T.coprime);
      ctx.afterVoice(() => {
        askWhole(
          ctx,
          sh,
          {
            q: T.mostQ(v, c),
            small: T.mostSmall,
            whole: T.whole,
            onEdit,
            id: 'sa-coprime',
            key: KEY,
            form: 'apply',
            ev: [KEY, right],
            judge: (x) => {
              if (x === right) return true;
              if (x > MAX_BAGS) return { say: T.tooMany(x) };
              deal(x, () => {}); // his bags stay, with what they leave, until he changes his number
              return { say: T.mostNot(x), family: 'un-seul' };
            },
          },
          () =>
            deal(right, () => {
              ctx.say(T.coprimeOk, 'good');
              ctx.afterVoice(next, 900);
            }),
        );
      }, 300);
    };

    // ── VARIER: Zoé's lightest bags, 48 screws and 32 hooks ──
    const light = (next) => {
      sh.setDock();
      delivery(...S.light, 1);
      st.extra = 'Zoé';
      const [v, c] = S.light;
      const g = gcd(v, c);
      const right = (v + c) / g;
      paint();
      ctx.say(T.light);
      ctx.afterVoice(() => {
        askWhole(
          ctx,
          sh,
          {
            q: T.lightQ,
            small: T.lightSmall,
            whole: T.wholeOne,
            id: 'sa-light',
            key: KEY,
            form: 'apply',
            ev: [KEY, right],
            judge: (x) => {
              if (x === right) return true;
              const k = (v + c) % x === 0 ? (v + c) / x : 0;
              if (k && v % k === 0 && c % k === 0) return { say: T.lightMore(x, k), family: 'pas-le-plus-grand' };
              return { say: T.lightNo(x) };
            },
          },
          () =>
            deal(g, () => {
              st.formula = equalities(g);
              paint();
              ctx.say(T.lightOk, 'good');
              ctx.afterVoice(() => {
                st.extra = '';
                paint();
                next();
              }, 900);
            }),
        );
      }, 300);
    };

    // ── VARIER: Maël's 18 bags ──
    const mael = (next) => {
      sh.setDock();
      delivery(...S.first, S.mael); // the 18 bags he speaks of
      st.extra = 'Maël';
      paint();
      ctx.say(T.mael);
      ctx.afterVoice(() => {
        deal(S.mael, () => {
          askChoice(ctx, sh, { q: T.maelQ, id: 'sa-mael', list: S.maelSays, key: KEY, form: 'decide' }, () => {
            ctx.say(T.maelOk, 'good');
            ctx.afterVoice(() => {
              st.extra = '';
              paint();
              next();
            }, 800);
          });
        });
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
    beats([live1, live2, dire, predict, coprime, light, mael, ecrire]).start();
  },
};
