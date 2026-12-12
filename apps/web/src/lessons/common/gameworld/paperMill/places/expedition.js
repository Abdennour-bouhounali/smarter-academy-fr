/**
 * « Le moulin à papier » — place 4, « L’expédition » (P4, beyond the programme: the exponent of a product, a quotient, a
 * power of a power COUNTED — too many factors to lay). The shipping hall: a giant roll of 10⁴ m on the left, the packing
 * table in the middle (a 10 × 10 block of 300 × 300 px: labels, then packs, then boxes), the pallet on the right. He
 * drags the lid over the block: it closes a level, the level shrinks into an icon and the next level's block is drawn
 * in its place; the formula line builds itself level by level. He pulls the roll's end along the hall (a tap ahead
 * unrolls it further). VIVRE (packs in packs; the roll), DIRE, PRÉVOIR (the hangar, then cases on the slate), VARIER
 * (10¹² on four levels, Hugo's « moins par moins », Hugo's (2³)⁴ = 2⁷), ÉCRIRE, the window.
 */
import {
  BLOCK,
  LID,
  blockSvg,
  caseExp,
  caseTex,
  expeditionDecor,
  levelsSvg,
  lidSvg,
  palletSvg,
  rollAt,
  rollSvg,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askEstimate,
  askNumber,
  beats,
  carry,
  clearVerdict,
  playSteps,
  pull,
  scene,
  showGesture,
} from './common';

const KINDS = ['label', 'pack', 'box'];

export default {
  enter(ctx) {
    const T = ctx.story.talk.expedition;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: expeditionDecor() });
    const { sh } = sc;
    const st = {
      level: 0, // levels closed
      block: 'label', // the block on the table (null: none)
      lid: false, // the lid answers
      boxes: 0, // boxes on the pallet
      tag: null, // { e, cls } the pallet's printed label
      roll: 0, // unrolled, 0 to 1
      rollLive: false,
      slate: '', // the slate's KaTeX
      formula: '',
      people: ['Mme Garnier'],
      onLid: null,
      onRoll: null,
    };
    // what the walk reads (apps/web/e2e/paper-mill.mjs)
    sh.view.pmState = () => ({
      level: st.level,
      lid: st.lid,
      tag: st.tag ? st.tag.e : null,
      roll: st.roll,
      rollLive: st.rollLive,
    });

    const paint = () => {
      let things = '';
      if (st.block) things += blockSvg(st.block, { live: st.lid });
      things += levelsSvg(st.level, KINDS);
      things += palletSvg({ a: 10, e: st.tag?.e ?? null, cls: st.tag?.cls ?? '', boxes: st.boxes });
      st.people.forEach((p, i) => (things += who(p, 700 + i * 80, 700, 0.55)));
      things += zeroSvg(700 + st.people.length * 80, 700, 0.6);
      sc.set('things', things);
      sc.set('pieces', `${rollSvg(st.roll, { live: st.rollLive })}${st.lid ? lidSvg(true) : ''}`);
      sc.plate('formula', st.formula, 480, 40, 'pm-formula');
      sc.plate('slate', st.slate, BLOCK.x + BLOCK.s / 2, BLOCK.y + BLOCK.s / 2, 'pm-slate');
    };

    // ── the lid carried over the block (a click closes it too) ──
    const close = () => {
      if (!st.lid) return false;
      st.lid = false;
      ctx.sfx.page?.();
      paint();
      st.onLid?.();
      return true;
    };
    carry(ctx, sc, {
      radius: 200,
      piece: (id) => (id === 'lid' && st.lid ? { at: [LID.x, LID.y], svg: (x, y) => lidSvg(false, [x, y]) } : null),
      targets: () => [{ c: [BLOCK.x + BLOCK.s / 2, BLOCK.y + BLOCK.s / 2] }],
      drop: () => {
        ctx.touch?.();
        clearVerdict(ctx);
        return close();
      },
      click: () => {
        ctx.touch?.();
        clearVerdict(ctx);
        close();
      },
    });
    // ── the roll's end pulled along the hall (a click unrolls a quarter more) ──
    const rolled = (v) => {
      st.roll = v;
      paint();
      if (v >= 1 && st.rollLive) {
        st.rollLive = false;
        paint();
        st.onRoll?.();
      }
    };
    pull(ctx, sc, 'roll', {
      live: () => st.rollLive,
      move: (id, at) => {
        const v = rollAt(at[0], st.roll);
        if (v !== st.roll) {
          st.roll = v;
          paint();
        }
      },
      end: (id, last, start, moved) => {
        if (!st.rollLive) return;
        clearVerdict(ctx);
        ctx.sfx.whoosh?.();
        rolled(moved ? rollAt(last[0], st.roll) : Math.min(1, st.roll + 0.25));
      },
    });

    const reset = (o = {}) => {
      Object.assign(st, {
        level: 0,
        block: null,
        lid: false,
        boxes: 0,
        tag: null,
        roll: 0,
        rollLive: false,
        slate: '',
        formula: '',
        onLid: null,
        onRoll: null,
        ...o,
      });
      paint();
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalPallet, done: k > 0 },
          { text: T.goalRoll, done: k > 1 },
        ],
        ctx.place.name,
      );
    /** The levels closed by his lid, `levels` of `a^m` each; the formula line grows a factor a level → then(). */
    const levels = ({ m, n, said = [] }, then) => {
      const lvl = (k) => {
        st.level = k;
        st.block = KINDS[Math.min(k, KINDS.length - 1)];
        st.lid = true;
        showGesture(ctx, sh, T.lidQ, T.lidHow);
        paint();
        st.onLid = () => {
          st.level = k + 1;
          const f = Array(k + 1)
            .fill(`10^{${m}}`)
            .join(' \\times ');
          st.formula = k + 1 === n ? `$${f} = (10^{${m}})^{${n}}$` : `$${f}$`;
          if (k + 1 === n) {
            st.block = null;
            st.boxes = 9;
          }
          paint();
          if (said[k]) ctx.say(said[k], 'good');
          if (k + 1 < n) ctx.afterVoice(() => lvl(k + 1), 300);
          else ctx.afterVoice(then, 600);
        };
      };
      lvl(0);
    };

    // ── VIVRE 1: packs in packs ──
    const live1 = (next) => {
      sh.goals(null);
      reset({ block: 'label' });
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.packs);
        ctx.afterVoice(
          () =>
            levels({ m: S.pallet.m, n: S.pallet.n, said: [T.pack, T.box, T.pallet] }, () => {
              ctx.say(T.wall);
              ctx.afterVoice(
                () =>
                  askNumber(
                    ctx,
                    sh,
                    {
                      q: T.palletQ,
                      small: T.palletSmall,
                      id: 'ex-pallet',
                      key: KEY,
                      form: 'explain',
                      ev: [KEY, S.pallet.m * S.pallet.n],
                      judge: (v) => {
                        st.tag = { e: v, cls: v === S.pallet.m * S.pallet.n ? '' : 'is-his' };
                        paint();
                        if (v === S.pallet.m * S.pallet.n) return true;
                        return {
                          say: T.palletNo(v),
                          family:
                            v === S.pallet.m + S.pallet.n || v === S.pallet.m ** S.pallet.n
                              ? 'paquets-ajoutes'
                              : undefined,
                        };
                      },
                    },
                    () => {
                      ctx.say(T.palletOk, 'good');
                      ctx.afterVoice(() => {
                        goals(1);
                        next();
                      }, 900);
                    },
                  ),
                300,
              );
            }),
          300,
        );
      }, 300);
    };
    // ── VIVRE 2: the roll ──
    const live2 = (next) => {
      const k = S.roll.len - S.roll.label;
      st.tag = null;
      st.formula = '';
      paint();
      ctx.say(T.roll);
      ctx.afterVoice(() => {
        st.rollLive = true;
        showGesture(ctx, sh, T.unrollQ, T.unrollHow);
        paint();
        st.onRoll = () => {
          st.formula = `$\\dfrac{10^{${S.roll.len}}}{10^{${S.roll.label}}}$`;
          paint();
          ctx.say(T.unrolled);
          askNumber(
            ctx,
            sh,
            {
              q: T.rollQ,
              small: T.palletSmall,
              id: 'ex-roll',
              key: KEY,
              form: 'explain',
              ev: [KEY, k],
              judge: (v) => {
                if (v === k) return true;
                return {
                  say: T.rollNo(v),
                  family: v === S.roll.len + S.roll.label ? 'cote' : Math.abs(v) === 8 ? 'multiplie' : undefined,
                };
              },
            },
            () => {
              st.formula = `$\\dfrac{10^{${S.roll.len}}}{10^{${S.roll.label}}} = 10^{${S.roll.len} - (${S.roll.label})} = 10^{${k}}$`;
              st.tag = { e: k, cls: 'is-lit' };
              paint();
              ctx.say(T.rollOk, 'good');
              ctx.afterVoice(() => {
                goals(2);
                next();
              }, 900);
            },
          );
        };
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      reset({ level: 3, boxes: 9, tag: { e: 6, cls: '' }, roll: 1 });
      st.formula = '$(10^{2})^{3}$';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'ex-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.formula = '$\\dfrac{10^{4}}{10^{-2}}$';
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'ex-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: the hangar first (by eye, then the exponent), then cases on the slate; the counter climbs ──
    const predict = (next) => {
      let k = 0;
      const said = [T.predict, T.case2, T.case3, T.case4];
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const e = caseExp(c);
        const t = caseTex(c);
        reset({ people: ['Mme Garnier', 'Hugo'], roll: c.hangar ? 1 : 0 });
        st.formula = `$${t}$`;
        st.slate = `$${t}$`;
        paint();
        ctx.say(said[k % said.length]);
        const ask = () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.predictQ(t, c.a),
              small: T.predictSmall,
              id: `ex-pred-${k}`,
              key: KEY,
              form: 'predict',
              ev: [KEY, e],
              judge: (v) => {
                const right = v === e;
                play(c, t, () => {
                  if (right) {
                    ctx.say(T.predOk, 'good');
                    ctx.afterVoice(next, 1200);
                    return;
                  }
                  ctx.afterVoice(() => {
                    k += 1;
                    deal();
                  }, 1800);
                });
                if (right) return true;
                return {
                  say: T.predNo(v),
                  next: true,
                  family:
                    c.op === '^' && v === c.x + c.y
                      ? 'paquets-ajoutes'
                      : c.op !== '^' && v === c.x * c.y
                        ? 'multiplie'
                        : v === -e
                          ? 'signes'
                          : undefined,
                };
              },
            },
            () => {},
          );
        ctx.afterVoice(
          () =>
            c.hangar ? askEstimate(ctx, sh, { q: T.estimateQ, choices: T.estimate, id: `ex-est-${k}` }, ask) : ask(),
          300,
        );
      };
      /** The counter of powers climbs (or falls) from 10⁰ to the case's exponent. */
      const play = (c, t, then) => {
        const e = caseExp(c);
        const dir = e >= 0 ? 1 : -1;
        const steps = Array.from({ length: Math.abs(e) + 1 }, (_, i) => () => {
          st.slate = `$${c.a}^{${dir * i}}$`;
          ctx.sfx.tap?.();
          paint();
        });
        steps.push(() => {
          st.slate = `$${t} = ${c.a}^{${e}}$`;
          ctx.sfx.bonus?.();
          paint();
        });
        playSteps(ctx, steps, then, 260);
      };
      deal();
    };

    // ── VARIER: the reverse — 10¹² on four levels ──
    const reverse = (next) => {
      const { total, levels: n } = S.reverse;
      reset({ people: ['Mme Garnier'] });
      st.formula = `$(10^{k})^{${n}} = 10^{${total}}$`;
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.reverseQ,
              small: T.reverseSmall,
              id: 'ex-reverse',
              key: KEY,
              form: 'reverse',
              ev: [KEY, total / n],
              judge: (v) => {
                if (!Number.isInteger(v) || Math.abs(v) > 12)
                  return { say: 'Tape un exposant entier, entre −12 et 12.' };
                st.level = n;
                st.boxes = 9;
                st.tag = { e: n * v, cls: n * v === total ? '' : 'is-his' };
                paint();
                return n * v === total
                  ? true
                  : { say: T.reverseNo(v), family: v === total - n ? 'paquets-ajoutes' : undefined };
              },
            },
            () => {
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── VARIER: the trap — « moins par moins » ──
    const trap = (next) => {
      const { x, y } = S.trap;
      reset({ people: ['Hugo'] });
      st.formula = `$10^{${x}} \\times 10^{${y}} = 10^{${S.trap.wrong}} \\;?$`;
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.trapQ, id: 'ex-trap', list: S.trapList, key: KEY, form: 'trap' }, () => {
            st.formula = `$10^{${x}} \\times 10^{${y}} = 10^{${x + y}}$ m`;
            st.slate = `$10^{${x}}\\text{ m} \\to 10^{${x + y}}\\text{ m}$`;
            paint();
            ctx.say(T.trapShow, 'good');
            ctx.afterVoice(next, 1200);
          }),
        300,
      );
    };

    // ── VARIER: Hugo's (2³)⁴ = 2⁷ ──
    const hugo = (next) => {
      const { a, m, n } = S.hugo;
      reset({ people: ['Hugo', 'Mme Garnier'] });
      st.formula = `$(${a}^{${m}})^{${n}} = ${a}^{${S.hugo.wrong}} \\;?$`;
      paint();
      ctx.say(T.hugo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.hugoQ, id: 'ex-hugo', list: S.hugoList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.hugoOk, 'good');
            ctx.afterVoice(
              () =>
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.hugoValQ,
                    small: T.palletSmall,
                    id: 'ex-hugo-val',
                    key: KEY,
                    form: 'decide',
                    judge: (v) =>
                      v === m * n ? true : { say: T.hugoValNo(v), family: v === m + n ? 'paquets-ajoutes' : undefined },
                  },
                  () => {
                    st.formula = `$(${a}^{${m}})^{${n}} = ${a}^{${m * n}}$`;
                    paint();
                    ctx.afterVoice(next, 700);
                  },
                ),
              400,
            );
          }),
        300,
      );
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
    beats([live1, live2, dire, predict, reverse, trap, hugo, ecrire]).start();
  },
};
