/**
 * « L’atelier des nichoirs » — place 1, « La scie » (P1: the common divisors, the greatest). The saw bench seen from
 * above: two BATTENS under ONE ruler (to scale), a STOP that slides along the ruler and sets the length of a piece
 * (dragged — it snaps to whole centimetres — or typed in the console), the saw that cuts both battens at once. Each sawn
 * batten says its number of pieces and its offcut in cm, and STAYS sawn until he moves the stop or types another length
 * (founder, 2026-12-11: no timer clears what he did). Under each batten the lengths that worked for it; the board « Longueurs sans chute » takes those that worked for both.
 * VIVRE: 20 and 30 until the longest, 10, is pinned; then 36 and 60 until the six lengths are on the board. DIRE (which
 * lengths go on the board; what the board shows — the words « diviseur commun » and « PGCD » are named here), PRÉVOIR
 * (the greatest length for 45 and 75, typed, then the saw cuts at HIS length; a new pair after a miss), VARIER (35 and
 * 48; 24 and 72; Maël's « 6 »), ÉCRIRE (a brevet copy), the window.
 */
import { KIT_SAY } from '../../kit2d/feedback';
import {
  BOARD,
  SAW,
  battenSvg,
  boardSvg,
  gcd,
  marksSvg,
  rulerSvg,
  sawCm,
  stopSvg,
  who,
  whole,
  workshopSvg,
  zeroSvg,
} from '../field';
import { ask, askChoice, askWhole, beats, clearVerdict, nextCase, refuse, scene, slide } from './common';

/** How long the saw runs before he can cut again. */
const SHOW = 1600;

export default {
  enter(ctx) {
    const T = ctx.story.talk.scie;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: workshopSvg([30, 92, 900, 492]) });
    const { sh } = sc;
    const st = {
      a: S.first[0],
      b: S.first[1],
      stop: 3,
      cut: null, // the length the battens lie sawn at (null: whole)
      live: false, // the stop and the saw answer the hand
      marksA: [],
      marksB: [],
      pinned: [],
      hooks: 0,
      formula: '',
      extra: '',
      field: null,
      busy: false,
      onCut: null, // what a cut of his hand does next (VIVRE)
    };
    // what the walk reads (apps/web/e2e/nest-boxes.mjs)
    sh.view.nxState = () => ({
      a: st.a,
      b: st.b,
      stop: st.stop,
      cut: st.cut,
      formula: st.formula,
      live: st.live,
      pinned: [...st.pinned],
      marksA: [...st.marksA],
      marksB: [...st.marksB],
      busy: st.busy,
    });
    const small = () => Math.min(st.a, st.b);

    const paint = () => {
      let things = rulerSvg(Math.max(st.a, st.b));
      things += battenSvg(st.a, SAW.a, st.cut);
      things += battenSvg(st.b, SAW.b, st.cut);
      things += boardSvg(st.pinned, st.hooks);
      things += who('M. Brunet', 110, 700) + zeroSvg(214, 706, 0.82);
      if (st.extra) things += who(st.extra, BOARD.x + BOARD.w + 150, 700);
      sc.set('things', things);
      sc.set('pieces', st.stop ? stopSvg(st.stop, st.live) : '');
      // over the stop's dashed line, which would cross their numbers
      sc.set('front', marksSvg(st.marksA, SAW.a + SAW.h + 8) + marksSvg(st.marksB, SAW.b + SAW.h + 8));
      sc.plate('formula', st.formula, 480, 30, 'nx-formula');
    };

    /** The sawn pieces whole again, the formula that spoke of them gone — by his hand: another length, never a timer. */
    const mend = () => {
      if (st.cut === null) return;
      st.cut = null;
      st.formula = '';
    };
    /** The stop set to `cm` (1 … the small batten), the console's field showing it. */
    const setStop = (cm) => {
      st.stop = Math.max(1, Math.min(small(), cm));
      if (st.cut !== st.stop) mend();
      if (st.field) {
        st.field.input.value = String(st.stop);
        st.field.node.classList.add('has-value');
        st.field.node.classList.remove('is-no');
      }
      paint();
    };
    slide(ctx, sc, {
      live: () => st.live && !st.busy,
      zone: (at) =>
        at[1] > SAW.ruler - 70 &&
        at[1] < SAW.b + SAW.h + 10 &&
        at[0] > SAW.x0 - 20 &&
        at[0] < SAW.x0 + small() * SAW.cm + 20
          ? 'stop'
          : null,
      move: (id, at) => {
        clearVerdict(ctx);
        setStop(sawCm(at[0], small()));
      },
    });

    let cuts = 0;
    /** THE SAW at `c` cm on both battens → { ra, rb } the offcuts (they stay cut until he changes the length). */
    const saw = (c) => {
      st.formula = ''; // the last try's: this one has not been judged yet
      const mine = (cuts += 1);
      st.cut = c;
      st.stop = c;
      st.busy = true;
      paint();
      ctx.sfx.tap?.();
      ctx.later(() => {
        if (mine !== cuts) return; // a later saw has run
        st.busy = false;
        paint();
      }, SHOW);
      return { ra: st.a % c, rb: st.b % c };
    };
    /** His cut at the stop (VIVRE): the marks, the board, the verdict. */
    const cutHere = () => {
      if (!st.live || st.busy) return;
      const v = st.field.value();
      if (v === null || !whole(v) || v > small()) {
        // the saw never cuts at another length than the one he typed
        refuse(ctx, st.field, v === null ? KIT_SAY.typeNumber : whole(v) ? T.long(v, small()) : T.whole);
        return;
      }
      ctx.touch?.();
      clearVerdict(ctx);
      if (v !== st.stop) setStop(v);
      const c = v;
      const { ra, rb } = saw(c);
      if (!ra && !st.marksA.includes(c)) st.marksA = [...st.marksA, c].sort((x, y) => x - y);
      if (!rb && !st.marksB.includes(c)) st.marksB = [...st.marksB, c].sort((x, y) => x - y);
      if (ra && rb) {
        ctx.sfx.bad();
        ctx.say(T.none(c), 'bad');
      } else if (ra || rb) {
        ctx.sfx.bad();
        ctx.say(ra ? T.one(ra, st.a) : T.one(rb, st.b), 'bad');
        ctx.learn.miss('un-seul', {});
      } else {
        ctx.sfx.good();
        const fresh = !st.pinned.includes(c);
        if (fresh) st.pinned = [...st.pinned, c];
        st.formula = `$${st.a} = ${c} \\times ${st.a / c} \\qquad ${st.b} = ${c} \\times ${st.b / c}$`;
        paint();
        st.onCut?.(c, fresh);
        return;
      }
      paint();
    };
    /** The console of the saw: the length typed (the stop follows) and « Scier ». */
    const sawDock = () => {
      const f = ctx.field(T.sawLabel, 'cm', 'nx-saw', {});
      st.field = f;
      ctx.on(f.input, 'input', () => {
        f.node.classList.remove('is-no');
        if (!st.live) return;
        const v = f.value();
        if (v !== st.cut) mend();
        if (v !== null && whole(v) && v <= small()) st.stop = v;
        paint();
      });
      ctx.on(f.input, 'keydown', (e) => e.key === 'Enter' && cutHere());
      const go = ctx.button(T.sawBtn, 'nx-saw-go', 'k2-btn--go');
      go.onclick = cutHere;
      sh.setDock(ask(ctx, T.sawQ(st.a, st.b), T.sawHow), f.node, go);
      setStop(st.stop);
      f.focus();
    };
    const battens = (a, b) => {
      cuts += 1;
      st.busy = false;
      st.a = a;
      st.b = b;
      st.marksA = [];
      st.marksB = [];
      st.cut = null;
      st.formula = '';
      st.stop = null; // `sawDock` puts the stop back; a question alone shows no length
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalCut, done: k > 0 },
          { text: T.goalAll, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: 20 and 30, until the longest length is pinned ──
    const live1 = (next) => {
      sh.goals(null);
      battens(...S.first);
      st.stop = 3;
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.first);
        st.live = true;
        const g = gcd(st.a, st.b);
        st.onCut = (c) => {
          if (c < g) {
            ctx.say(T.more, 'good');
            return;
          }
          st.live = false;
          st.onCut = null;
          st.field.lock(true);
          ctx.say(T.longest, 'good');
          goals(1);
          ctx.afterVoice(() => {
            sh.setDock();
            next();
          }, 900);
        };
        sawDock();
      }, 300);
    };
    // ── VIVRE 2: 36 and 60, every length without an offcut ──
    const live2 = (next) => {
      battens(...S.all);
      st.pinned = [];
      st.hooks = 6;
      st.stop = 5;
      paint();
      ctx.say(T.all);
      ctx.afterVoice(() => {
        st.live = true;
        const all = 6;
        st.onCut = (c, fresh) => {
          if (!fresh) {
            ctx.say(T.again(c), 'good');
            return;
          }
          if (st.pinned.length < all) {
            ctx.say(T.both(c, st.a, st.b), 'good');
            return;
          }
          st.live = false;
          st.onCut = null;
          st.field.lock(true);
          goals(2);
          ctx.say(T.allDone, 'good');
          ctx.afterVoice(() => {
            sh.setDock();
            next();
          }, 900);
        };
        sawDock();
      }, 300);
    };

    // ── DIRE: which lengths go on the board; what the board shows (the words are named) ──
    const dire = (next) => {
      sh.goals(null);
      st.formula = '';
      paint();
      ctx.say(T.dire);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.dire1Q, id: 'sc-dire1', list: S.board, key: KEY, form: 'explain' }, () => {
          ctx.say(T.named1, 'good');
          ctx.afterVoice(() => {
            askChoice(ctx, sh, { q: T.dire2Q, id: 'sc-dire2', list: S.notice, key: KEY, form: 'explain' }, () => {
              st.formula = '$\\text{PGCD}(36 ; 60) = 12$';
              paint();
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            });
          }, 500);
        });
      }, 300);
    };

    // ── PRÉVOIR: the greatest length, typed; the saw cuts at HIS length and keeps it; a new pair when he asks ──
    const predict = (next) => {
      sh.setDock();
      let k = 0;
      const deal = () => {
        const [a, b] = S.predict[k % S.predict.length];
        battens(a, b);
        st.pinned = [];
        st.hooks = 0;
        const right = gcd(a, b);
        paint();
        const id = `sc-pred-${k}`;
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
            whole: T.whole,
            id,
            unit: 'cm',
            key: KEY,
            form: 'predict',
            ev: [KEY, right],
            judge: (v) => {
              const fits = v <= Math.min(a, b);
              if (fits) {
                const { ra, rb } = saw(v);
                if (!ra && !rb) st.formula = `$${a} = ${v} \\times ${a / v} \\qquad ${b} = ${v} \\times ${b / v}$`;
                paint();
              }
              if (v === right) {
                ctx.later(() => ctx.afterVoice(next, 600), SHOW + 200);
                return true;
              }
              ctx.later(again, fits ? SHOW : 0);
              if (!fits) return { say: T.predLong(v, Math.min(a, b)), next: true };
              if (a % v || b % v) return { say: T.predNot(v), next: true, family: 'un-seul' };
              return { say: T.predSmaller(v), next: true, family: 'pas-le-plus-grand' };
            },
          },
          () => ctx.say(T.predOk, 'good'),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    /** VARIER: the greatest length for a pair, typed; the saw cuts at his length; HIS value stays when it is wrong. */
    const biggest = (pair, intro, ok, id) => (next) => {
      sh.setDock();
      battens(...pair);
      const [a, b] = pair;
      const right = gcd(a, b);
      paint();
      ctx.say(intro);
      ctx.afterVoice(() => {
        askWhole(
          ctx,
          sh,
          {
            q: T.biggestQ(a, b),
            small: T.biggestSmall,
            whole: T.whole,
            onEdit: () => {
              mend();
              st.stop = null;
              paint();
            },
            id,
            unit: 'cm',
            key: KEY,
            form: 'apply',
            ev: [KEY, right],
            judge: (v) => {
              if (v > Math.min(a, b)) return { say: T.long(v, Math.min(a, b)) };
              const { ra, rb } = saw(v);
              if (v === right) {
                st.formula = `$\\text{PGCD}(${a} ; ${b}) = ${right}$`;
                paint();
                return true;
              }
              paint();
              if (ra) return { say: T.bigNot(v, ra, a), family: 'un-seul' };
              if (rb) return { say: T.bigNot(v, rb, b), family: 'un-seul' };
              return { say: T.bigSmaller(v), family: 'pas-le-plus-grand' };
            },
          },
          () => {
            ctx.say(ok, 'good');
            ctx.afterVoice(next, 900);
          },
        );
      }, 300);
    };

    // ── VARIER: Maël's « 6 » ──
    const mael = (next) => {
      sh.setDock();
      battens(...S.all);
      st.pinned = [1, 2, 3, 4, 6, 12];
      st.hooks = 6;
      st.extra = 'Maël';
      st.formula = `$\\text{PGCD}(36 ; 60) = ${S.mael}$ ?`;
      paint();
      ctx.say(T.mael);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.maelQ, id: 'sc-mael', list: S.maelSays, key: KEY, form: 'decide' }, () => {
          ctx.say(T.maelOk, 'good');
          ctx.afterVoice(() => {
            st.extra = '';
            paint();
            next();
          }, 800);
        });
      }, 400);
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
    beats([
      live1,
      live2,
      dire,
      predict,
      biggest(S.coprime, T.coprime, T.coprimeOk, 'sc-coprime'),
      biggest(S.divides, T.divides, T.dividesOk, 'sc-divides'),
      mael,
      ecrire,
    ]).start();
  },
};
