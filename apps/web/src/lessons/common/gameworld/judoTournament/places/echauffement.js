/**
 * « Le tournoi de judo » — place B, « L’échauffement » (P2 and P3: factorise a difference of two squares). The
 * warm-up zone is a square of mats of side x with a square first-aid post in a corner; Mme Marchand's sheet gives its
 * AREA, x² − 16. VIVRE: he DRAGS the post's corner — magnetic, one metre at a time — until the post takes 16 m² (HIS
 * post is told by its own area: « 5 sur 5 : 25 m² »); the mats above the post are then laid under the zone: ONE
 * rectangle, whose sides he chooses, (x + 4) by (x − 4). DIRE (a² − b² = (a + b)(a − b)), PRÉVOIR (other zones
 * x² − 49…: the post's side typed; a new zone after a miss), the big zone 4x² − 49 (he drags the BIG square's corner
 * on a lattice of x until it holds 4 squares x², then types the post's side), the trap x² + 16 (a sum), VARIER
 * (Hugo's (x − 4)(x − 4)), ÉCRIRE (a brevet copy), the window `factoriser`.
 */
import {
  BIG_SIDES,
  LOOK,
  POST_SIDES,
  T0,
  U,
  XU,
  bigGhostSvg,
  bigHandle,
  bigPostSvg,
  bigSvg,
  gymSvg,
  handleSvg,
  matsSvg,
  personSvg,
  postGhostSvg,
  postHandle,
  rulerH,
  zeroSvg,
  zoneSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, clearVerdict, scene } from './common';

export default {
  enter(ctx) {
    const T = ctx.story.talk.echauffement;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: gymSvg() });
    const { sh } = sc;
    const st = {
      mode: 'zone', // 'zone': the square x by x and its post; 'big': the big square on the lattice of x
      c: S.zone.start, // the post's side
      k: 1, // the big square's side, in x
      handle: false, // the corner answers the hand
      set: false, // he has moved the corner
      rebuilt: false, // the mats lie as one rectangle
      sheet: `x^2 - ${S.zone.c * S.zone.c}`, // what Mme Marchand's sheet reads
      formula: '', // the formula line, once known
      post49: false, // the big zone's post is drawn
      plus: false, // the trap: a square ADDED beside the whole square
    };
    // what the walk reads (apps/web/e2e/judo-tournament.mjs)
    sh.view.jdState = () => ({ mode: st.mode, c: st.c, k: st.k, handle: st.handle, set: st.set, rebuilt: st.rebuilt });

    const paint = () => {
      let things = '';
      if (st.plus) {
        // the trap's sheet: the whole square, and a square of 16 mats MORE beside it — nothing is taken out
        const w = st.c * U;
        things += matsSvg(T0.x, T0.y, XU, XU, { cls: 'is-zone' }) + rulerH(T0.x, T0.x + XU, T0.y - 22, 'x');
        things += matsSvg(T0.x + XU + 36, T0.y + XU - w, w, w, { cls: 'is-add', cols: st.c, rows: st.c, id: 'plus' });
      } else if (st.mode === 'zone') things += zoneSvg({ c: st.c, rebuilt: st.rebuilt });
      else things += bigSvg(st.k) + (st.post49 ? bigPostSvg(st.k, `${S.big.c * S.big.c} m²`) : '');
      things += personSvg(700, 664, { name: 'Mme Marchand', ...LOOK['Mme Marchand'], s: 0.8 });
      things += zeroSvg(70, 690, 0.95);
      sc.set('things', things);
      const at = st.mode === 'zone' ? postHandle(st.c) : bigHandle(st.k);
      sc.set('pieces', st.handle ? handleSvg(...at, 'handle') : '');
      sc.plate('sheet', st.sheet ? `$${st.sheet}$` : '', 760, 150, 'jd-sheet');
      sc.plate('formula', st.formula ? `$${st.formula}$` : '', 480, 26, 'jd-formula');
    };

    // ── the carry: a square's corner, magnetic on whole sides ──
    carry(ctx, sc, {
      radius: 70,
      piece: (id) => {
        if (id !== 'handle' || !st.handle) return null;
        return st.mode === 'zone'
          ? { at: postHandle(st.c), svg: (x, y) => postGhostSvg(x, y) }
          : { at: bigHandle(st.k), svg: (x, y) => bigGhostSvg(x, y) };
      },
      targets: () =>
        st.mode === 'zone'
          ? POST_SIDES.map((c) => ({ c: postHandle(c), v: c }))
          : BIG_SIDES.map((k) => ({ c: bigHandle(k), v: k })),
      drop: (_, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        ctx.sfx.tap?.();
        if (st.mode === 'zone') st.c = slot.v;
        else st.k = slot.v;
        st.set = true;
        paint();
        return true;
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalPost, done: k > 0 },
          { text: T.goalRect, done: k > 1 },
        ],
        'L’échauffement',
      );
    const ask = (q, how) =>
      ctx.el(`<div class="jd-q k2-q" data-jd-q><p>${ctx.tex(q)}</p><small>${ctx.tex(how)}</small></div>`);

    /** The corner dragged, then « C’est réglé »: `ok()` tells whether HIS square is the sheet's; `no()` says his. */
    const setCorner = (tag, q, how, ok, no, done) => {
      st.handle = true;
      st.set = false;
      paint();
      const go = ctx.button(T.postBtn, `${tag}-set`, 'k2-btn--go');
      sh.setDock(ask(q, how), go);
      let tries = 0;
      go.onclick = () => {
        if (go.disabled) return;
        ctx.touch?.();
        tries += 1;
        if (!ok()) {
          ctx.sfx.bad();
          ctx.say(no(), 'bad');
          return;
        }
        go.disabled = true;
        st.handle = false;
        paint();
        ctx.sfx.good();
        done(tries === 1);
      };
    };

    // ── VIVRE: the post's side found by its area ──
    const live = (next) => {
      sh.goals(null);
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.post);
        setCorner(
          'ec-post',
          T.postQ,
          T.postHow,
          () => st.c === S.zone.c,
          () => {
            ctx.learn.miss('root', {});
            return T.postNo(st.c);
          },
          (first) => {
            ctx.evidence(true, 'factoriser', S.zone.c, st.c);
            if (first) ctx.learn.ok('factoriser', 'choose');
            goals(1);
            st.formula = `x^2 - ${S.zone.c}^2`;
            paint();
            ctx.say(T.postOk, 'good');
            ctx.afterVoice(next, 600);
          },
        );
      }, 300);
    };

    // ── the mats laid again as ONE rectangle; its sides chosen ──
    const rebuild = (next) => {
      sh.setDock();
      ctx.say(T.rebuild);
      ctx.afterVoice(() => {
        st.rebuilt = true;
        paint();
        ctx.sfx.whoosh?.();
        askChoice(ctx, sh, { q: T.sidesQ, id: 'ec-sides', list: S.sides, key: 'factoriser', form: 'choose' }, () => {
          goals(2);
          st.formula = `x^2 - ${S.zone.c * S.zone.c} = (x + ${S.zone.c})(x - ${S.zone.c})`;
          paint();
          ctx.say(T.rectOk, 'good');
          ctx.afterVoice(next, 700);
        });
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'ec-dire', list: S.dire, key: 'factoriser', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: other zones; the post's side typed before it is set ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length].c;
        const n = c * c;
        Object.assign(st, { c: 1, rebuilt: false, handle: false, sheet: `x^2 - ${n}`, formula: '' });
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(n),
            small: T.predictSmall,
            id: `ec-pred-${k}`,
            key: 'factoriser',
            form: 'predict',
            ev: ['factoriser', c],
            judge: (v) => {
              if (v === c) return true;
              ctx.later(() =>
                ctx.afterVoice(() => {
                  k += 1;
                  deal();
                }, 1200),
              );
              return { say: T.predMiss(v, n), next: true, family: v === n || v * 2 === n ? 'root' : null };
            },
          },
          () => {
            Object.assign(st, { c, rebuilt: true, formula: `x^2 - ${n} = (x + ${c})(x - ${c})` });
            paint();
            ctx.say(T.predOk(c), 'good');
            ctx.afterVoice(next, 900);
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── the big zone 4x² − 49: the big square's side found on the lattice of x, then the post's ──
    const big = (next) => {
      const B = S.big;
      Object.assign(st, { mode: 'big', k: 1, rebuilt: false, sheet: `${B.k * B.k}x^2 - ${B.c * B.c}`, formula: '' });
      st.post49 = false;
      paint();
      ctx.say(T.big);
      ctx.afterVoice(() => {
        setCorner(
          'ec-big',
          T.bigQ,
          T.bigHow,
          () => st.k === B.k,
          () => {
            ctx.learn.miss('root', {});
            return T.bigNo(st.k);
          },
          () => {
            st.post49 = true;
            st.formula = `(${B.k}x)^2 - ${B.c * B.c}`;
            paint();
            ctx.say(T.bigOk, 'good');
            ctx.afterVoice(() => {
              askNumber(
                ctx,
                sh,
                {
                  q: T.rootQ,
                  small: T.rootSmall,
                  id: 'ec-root',
                  key: 'factoriser',
                  form: 'vary',
                  ev: ['factoriser', B.c],
                  judge: (v) => (v === B.c ? true : { say: T.rootNo(v), family: 'root' }),
                },
                () => {
                  st.formula = `${B.k * B.k}x^2 - ${B.c * B.c} = (${B.k}x + ${B.c})(${B.k}x - ${B.c})`;
                  paint();
                  ctx.say(T.bigDone, 'good');
                  ctx.afterVoice(next, 800);
                },
              );
            }, 500);
          },
        );
      }, 300);
    };

    // ── the trap: x² + 16 is a sum ──
    const trap = (next) => {
      Object.assign(st, { mode: 'zone', c: S.zone.c, rebuilt: false, handle: false, plus: true, formula: '' });
      st.sheet = `x^2 + ${S.zone.c * S.zone.c}`;
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.trapQ, id: 'ec-trap', list: S.trap, key: 'factoriser', form: 'decide' }, () => {
          ctx.say(T.trapOk, 'good');
          ctx.afterVoice(next, 800);
        });
      }, 300);
    };

    // ── VARIER: Hugo's (x − 4)(x − 4) ──
    const hugo = (next) => {
      const c = S.zone.c;
      Object.assign(st, { mode: 'zone', c, rebuilt: true, plus: false, sheet: `x^2 - ${c * c}`, formula: '' });
      paint();
      sc.set('front', personSvg(840, 664, { name: 'Hugo', ...LOOK.Hugo, s: 0.78 }));
      ctx.say(T.hugo);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.hugoQ, id: 'ec-hugo', list: S.hugoWhy, key: 'factoriser', form: 'decide' }, () => {
          st.formula = `x^2 - ${c * c} = (x + ${c})(x - ${c})`;
          paint();
          ctx.say(T.hugoOk, 'good');
          ctx.afterVoice(() => {
            sc.set('front', '');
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
        if (first) ctx.learn.ok('factoriser', 'write');
        ctx.windowOf('factoriser', () => ctx.finish());
      });
    };

    paint();
    beats([live, rebuild, dire, predict, big, trap, hugo, ecrire]).start();
  },
};
