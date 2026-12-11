/**
 * « L’atelier des nichoirs » — place 3, « Les cartons » (P2: the PGCD from the two decompositions, each common prime at
 * its smaller exponent). The delivery shelf: two CARTONS whose labels are rows of PRIME CARDS (lesson 1's
 * decompositions), the tray « commun » between them.
 * VIVRE 1: a card carried onto the same card of the other carton (or two clicks): the pair clips and one copy lands in
 * the tray; two different primes go back; « J’ai fini » while a pair is left is answered; the cards left (7 and 5) are
 * what one bag holds — the proof. VIVRE 2: 504 and 540 as STACKS by prime, a LEVEL LINE per prime slid to the height
 * both stacks reach (a level above the smaller stack is kept and answered; « J’ai fini » judges every column, a line he
 * never touched standing at height 0). DIRE (the exponent kept; a prime of one side),
 * PRÉVOIR (the PGCD of two decompositions, typed; the cards pair by themselves; a new pair after a miss), VARIER (28 and
 * 15; 30 and 300; Maël's greatest exponents), ÉCRIRE, the window.
 */
import {
  STACK,
  cardAt,
  cardSvg,
  cartonSvg,
  commonAt,
  commonSvg,
  gcd,
  judgeLevels,
  levelAt,
  levelY,
  pairsOf,
  powTex,
  powersOf,
  primeFactors,
  productTex,
  stackX,
  stacksSvg,
  who,
  workshopSvg,
  zeroSvg,
} from '../field';
import { ask, askChoice, askWhole, beats, carry, clearVerdict, nextCase, scene, slide } from './common';

/** How long each pair takes when the cards pair by themselves. */
const STEP = 650;

export default {
  enter(ctx) {
    const T = ctx.story.talk.cartons;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: workshopSvg([24, 100, 912, 470]) });
    const { sh } = sc;
    const st = {
      mode: 'pairs', // 'pairs' (the cartons and their cards) | 'stacks' (the levels)
      names: ['', ''], // what each carton's label says
      L: [], // the left row of cards: { p, paired }
      R: [],
      common: [], // the cards in the tray « commun »
      pick: null, // a card clicked first: 'L-i' | 'R-j'
      live: false,
      busy: false,
      formula: '',
      extra: '',
      // the stacks: [{ p, e1, e2, level, cls }]
      stacks: [],
      onPair: null,
      onLevels: null,
    };
    // what the walk reads (apps/web/e2e/nest-boxes.mjs)
    sh.view.nxState = () => ({
      mode: st.mode,
      L: st.L.map((c) => (c.paired ? 0 : c.p)),
      R: st.R.map((c) => (c.paired ? 0 : c.p)),
      common: [...st.common],
      live: st.live,
      busy: st.busy,
      stacks: st.stacks.map(({ p, e1, e2, level, cls }) => ({ p, e1, e2, level, cls })),
    });

    const paint = () => {
      let things = '';
      let pieces = '';
      if (st.mode === 'pairs') {
        things += cartonSvg('L', st.names[0], '') + cartonSvg('R', st.names[1], '') + commonSvg(T.rule);
        for (const side of ['L', 'R'])
          st[side].forEach((c, i) => {
            const [x, y] = cardAt(side, i, st[side].length);
            if (c.paired) things += cardSvg(x, y, c.p, { cls: 'is-paired' });
            else
              pieces += cardSvg(x, y, c.p, {
                piece: st.live ? `${side}-${i}` : '',
                cls: st.pick === `${side}-${i}` ? 'is-picked' : '',
              });
          });
        st.common.forEach((p, k) => {
          const [x, y] = commonAt(k, st.common.length);
          things += cardSvg(x, y, p, { cls: 'is-common' });
        });
        things += who('M. Brunet', 110, 700) + zeroSvg(214, 706, 0.82);
      } else {
        st.stacks.forEach((t, i) => {
          things += stacksSvg(t.p, t.e1, t.e2, i, st.stacks.length, t.level, {
            cls: t.cls,
            live: st.live,
            names: st.names,
          });
        });
        things += zeroSvg(900, 706, 0.7);
      }
      if (st.extra) things += who(st.extra, st.mode === 'stacks' ? 790 : 840, 704);
      sc.set('things', things);
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 30, 'nx-formula');
    };

    /** Two cartons on the shelf: their names and their rows of prime cards. */
    const cartons = (a, b, names = [String(a), String(b)]) => {
      st.mode = 'pairs';
      st.names = names;
      st.L = primeFactors(a).map((p) => ({ p, paired: false }));
      st.R = primeFactors(b).map((p) => ({ p, paired: false }));
      st.common = [];
      st.pick = null;
      st.formula = '';
    };
    const free = (side) => st[side].map((c) => (c.paired ? null : c.p));
    const commonTex = () => (st.common.length ? productTex(st.common) : '1');

    /** Card i of `side` laid on card j of the other side: a pair, or the two go back. */
    const pair = (side, i, j) => {
      const other = side === 'L' ? 'R' : 'L';
      const a = st[side][i];
      const b = st[other][j];
      if (!a || !b || a.paired || b.paired || !st.live) return false;
      ctx.touch?.();
      clearVerdict(ctx);
      st.pick = null;
      if (a.p !== b.p) {
        ctx.sfx.bad();
        ctx.say(T.noPair(a.p, b.p), 'bad');
        paint();
        return false;
      }
      a.paired = true;
      b.paired = true;
      st.common = [...st.common, a.p];
      st.formula = `$${commonTex()}$`;
      ctx.sfx.good();
      ctx.say(T.paired(a.p), 'good');
      paint();
      st.onPair?.();
      return true;
    };
    carry(ctx, sc, {
      radius: 70,
      piece: (id) => {
        const [side, v] = id.split('-');
        const i = Number(v);
        const c = st[side]?.[i];
        if (!st.live || st.busy || !c || c.paired) return null;
        const at = cardAt(side, i, st[side].length);
        return { at, svg: (x, y) => cardSvg(x, y, c.p, { cls: 'is-lifted' }) };
      },
      targets: (id) => {
        const other = id[0] === 'L' ? 'R' : 'L';
        return st[other]
          .map((c, j) => (c.paired ? null : { c: cardAt(other, j, st[other].length), j }))
          .filter(Boolean);
      },
      drop: (id, slot) => pair(id[0], Number(id.slice(2)), slot.j),
      click: (id) => {
        if (!st.live || st.busy) return;
        if (!st.pick || st.pick[0] === id[0]) {
          st.pick = st.pick === id ? null : id;
          ctx.sfx.tap?.();
          paint();
          return;
        }
        const first = st.pick;
        pair(first[0], Number(first.slice(2)), Number(id.slice(2)));
      },
    });

    /** The cards pair by themselves, one pair at a time → `done()` once the tray is full. */
    const autoPair = (done) => {
      st.busy = true;
      const pairs = pairsOf(free('L'), free('R'));
      pairs.forEach(([i, j], k) =>
        ctx.later(() => {
          st.L[i].paired = true;
          st.R[j].paired = true;
          st.common = [...st.common, st.L[i].p];
          st.formula = `$${commonTex()}$`;
          ctx.sfx.tap?.();
          paint();
        }, k * STEP),
      );
      ctx.later(
        () => {
          st.busy = false;
          done();
        },
        pairs.length * STEP + 300,
      );
    };

    // ── the levels of the stacks ──
    const columnAt = (at) => {
      const n = st.stacks.length;
      const i = st.stacks.findIndex((_, k) => Math.abs(at[0] - stackX(k, n)) < 90);
      if (i < 0 || at[1] < levelY(STACK.top) - 40 || at[1] > STACK.floor + 24) return null;
      return `lvl-${st.stacks[i].p}`;
    };
    /** What is wrong with the line of a column (its verdict is set by `judgeLevels`). */
    const levelWrong = (t) => {
      ctx.sfx.bad();
      if (t.level > Math.min(t.e1, t.e2)) {
        ctx.say(T.tooHigh(t.e1 <= t.e2 ? 'gauche' : 'droite', t.p, t.level), 'bad');
        ctx.learn.miss('grand-exposant', {});
      } else ctx.say(T.tooLow(t.p), 'bad');
    };
    /** « J’ai fini »: every column judged, an untouched line standing at height 0; the first wrong one is answered. */
    const levelsDone = () => {
      if (!st.live || st.busy) return;
      ctx.touch?.();
      clearVerdict(ctx);
      st.stacks = judgeLevels(st.stacks);
      paint();
      const off = st.stacks.find((t) => t.cls === 'is-no');
      if (off) return levelWrong(off);
      ctx.sfx.good();
      st.onLevels?.();
    };
    slide(ctx, sc, {
      live: () => st.mode === 'stacks' && st.live && !st.busy,
      zone: columnAt,
      move: (id, at) => {
        const t = st.stacks.find((x) => `lvl-${x.p}` === id);
        if (!t) return;
        clearVerdict(ctx);
        t.level = levelAt(at[1], STACK.top);
        t.cls = '';
        paint();
      },
      end: (id) => {
        const t = st.stacks.find((x) => `lvl-${x.p}` === id);
        if (!t || t.level === null) return;
        t.cls = judgeLevels([t])[0].cls;
        if (t.cls === 'is-ok') ctx.sfx.good();
        else levelWrong(t);
        paint();
        if (st.stacks.every((x) => x.cls === 'is-ok')) st.onLevels?.();
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalPairs, done: k > 0 },
          { text: T.goalLevels, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: the pairs of 126 and 90; « J’ai fini »; the proof with the cards left ──
    const live1 = (next) => {
      sh.goals(null);
      const [a, b] = S.pairs;
      cartons(a, b, [`${a} vis`, `${b} crochets`]);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.brunet);
        ctx.afterVoice(() => {
          goals(0);
          st.live = true;
          paint();
          const done = ctx.button(T.doneBtn, 'nx-done', 'k2-btn--go');
          done.onclick = () => {
            if (!st.live || st.busy) return;
            ctx.touch?.();
            clearVerdict(ctx);
            const left = pairsOf(free('L'), free('R'));
            if (left.length) {
              ctx.sfx.bad();
              ctx.say(T.notDone(st.L[left[0][0]].p), 'bad');
              ctx.learn.miss('pas-le-plus-grand', {});
              return;
            }
            st.live = false;
            const g = gcd(a, b);
            st.formula = `$${a} = ${g} \\times ${a / g} \\qquad ${b} = ${g} \\times ${b / g}$`;
            paint();
            sh.setDock();
            ctx.sfx.good();
            ctx.say(T.rest, 'good');
            ctx.afterVoice(() => {
              ctx.say(T.proof, 'good');
              goals(1);
              ctx.afterVoice(next, 900);
            }, 300);
          };
          sh.setDock(ask(ctx, T.pairQ, T.pairHow), done);
        }, 300);
      }, 300);
    };

    // ── VIVRE 2: the stacks of 504 and 540, a level line per prime ──
    const stacksOf = (a, b) => {
      const xa = powersOf(a);
      const xb = powersOf(b);
      const primes = [...new Set([...xa, ...xb].map((x) => x.p))].sort((x, y) => x - y);
      const e = (xs, p) => xs.find((x) => x.p === p)?.e ?? 0;
      return primes.map((p) => ({ p, e1: e(xa, p), e2: e(xb, p), level: null, cls: '' }));
    };
    const live2 = (next) => {
      const [a, b] = S.powers;
      st.mode = 'stacks';
      st.names = [String(a), String(b)];
      st.stacks = stacksOf(a, b);
      st.formula = `$${a} = ${powTex(powersOf(a))} \\qquad ${b} = ${powTex(powersOf(b))}$`;
      st.live = false;
      paint();
      ctx.say(T.stacks);
      ctx.afterVoice(() => {
        st.live = true;
        paint();
        st.onLevels = () => {
          st.onLevels = null;
          st.live = false;
          const kept = st.stacks.filter((t) => t.level > 0).map((t) => ({ p: t.p, e: t.level }));
          st.formula = `$\\text{PGCD}(${a} ; ${b}) = ${powTex(kept)} = ${gcd(a, b)}$`;
          paint();
          sh.setDock();
          goals(2);
          ctx.say(T.levels, 'good');
          ctx.afterVoice(next, 900);
        };
        const done = ctx.button(T.doneBtn, 'nx-levels-done', 'k2-btn--go');
        done.onclick = levelsDone;
        sh.setDock(ask(ctx, T.levelQ, T.levelHow), done);
      }, 300);
    };

    // ── DIRE: the exponent kept; a prime of one side only ──
    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.dire1Q, id: 'ca-dire1', list: S.exponent, key: KEY, form: 'explain' }, () => {
          ctx.say(T.named1, 'good');
          ctx.afterVoice(() => {
            askChoice(ctx, sh, { q: T.dire2Q, id: 'ca-dire2', list: S.seven, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            });
          }, 500);
        });
      }, 300);
    };

    // ── PRÉVOIR: the PGCD of two decompositions, typed; the cards pair by themselves; a new pair when he asks ──
    const predict = (next) => {
      sh.setDock();
      let k = 0;
      const round = () => {
        const [a, b] = S.predict[k % S.predict.length];
        cartons(a, b, ['A', 'B']);
        st.live = false;
        const right = gcd(a, b);
        paint();
        const id = `ca-pred-${k}`;
        const q = askWhole(
          ctx,
          sh,
          {
            q: T.predictQ(powTex(powersOf(a)), powTex(powersOf(b))),
            small: T.predictSmall,
            whole: T.whole,
            id,
            key: KEY,
            form: 'predict',
            ev: [KEY, right],
            judge: (v) => {
              autoPair(() => {
                // after a miss the tray shows the common cards; their product is his to find
                if (v === right) st.formula = `$${commonTex()} = ${right}$`;
                paint();
                if (v === right) ctx.afterVoice(next, 900);
                else
                  nextCase(ctx, q, T.nextBtn, id, () => {
                    k += 1;
                    round();
                  });
              });
              if (v === right) return true;
              if (a % v || b % v)
                return v % right === 0
                  ? { say: T.predBig(v), next: true, family: 'grand-exposant' }
                  : { say: T.predNot(v), next: true, family: 'un-seul' };
              return { say: T.predSmaller(v), next: true, family: 'pas-le-plus-grand' };
            },
          },
          () => ctx.say(T.predOk, 'good'),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(round, 300);
    };

    /** VARIER: the PGCD of two cartons, typed; the cards pair by themselves once he is right; HIS value stays. */
    const pgcd = (pairNums, intro, ok, id) => (next) => {
      sh.setDock();
      const [a, b] = pairNums;
      cartons(a, b, [`${a} vis`, `${b} crochets`]);
      st.live = false;
      const right = gcd(a, b);
      paint();
      ctx.say(intro);
      ctx.afterVoice(() => {
        askWhole(
          ctx,
          sh,
          {
            q: T.pgcdQ(a, b),
            small: T.pgcdSmall,
            whole: T.whole,
            id,
            key: KEY,
            form: 'apply',
            ev: [KEY, right],
            judge: (v) => {
              if (v === right) return true;
              if (a % v || b % v) return { say: T.pgNot(v), family: 'un-seul' };
              return { say: T.pgSmaller(v), family: 'pas-le-plus-grand' };
            },
          },
          () =>
            autoPair(() => {
              st.formula = `$\\text{PGCD}(${a} ; ${b}) = ${right}$`;
              paint();
              ctx.say(ok, 'good');
              ctx.afterVoice(next, 900);
            }),
        );
      }, 300);
    };

    // ── VARIER: Maël's greatest exponents ──
    const mael = (next) => {
      sh.setDock();
      const [a, b] = S.powers;
      st.mode = 'stacks';
      st.names = [String(a), String(b)];
      st.stacks = stacksOf(a, b).map((t) => ({ ...t, level: t.p < 5 ? Math.max(t.e1, t.e2) : 0 }));
      st.live = false;
      st.extra = 'Maël';
      st.formula = '$\\text{PGCD}(504 ; 540) = 2^3 \\times 3^3$ ?';
      paint();
      ctx.say(T.mael);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.maelQ, id: 'ca-mael', list: S.maelSays, key: KEY, form: 'decide' }, () => {
          st.stacks = st.stacks.map((t) => ({ ...t, level: Math.min(t.e1, t.e2), cls: 'is-ok' }));
          st.formula = '$\\text{PGCD}(504 ; 540) = 2^2 \\times 3^2 = 36$';
          paint();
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
      pgcd(S.coprime, T.coprime, T.coprimeOk, 'ca-coprime'),
      pgcd(S.divides, T.divides, T.dividesOk, 'ca-divides'),
      mael,
      ecrire,
    ]).start();
  },
};
