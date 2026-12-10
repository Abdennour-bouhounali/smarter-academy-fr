/**
 * « Le tournoi de judo » — place C, « La finale » (P4, beyond the programme: the square of a sum, of a difference).
 * The final's tatami, a square of side x, must grow by 3 m on two sides and stay a square. VIVRE: he BUILDS the
 * square of side x + 3 with COPIES from the rack — a strip of 3 by x along each side, a corner of 3 by 3 — then says
 * « C’est construit »: an unfinished square is told as HIS (a hole in the corner, a side not edged). He TYPES the
 * number of x in the two strips (6) and the corner's mats (9): (x + 3)² = x² + 6x + 9. DIRE, VARIER (Hugo's
 * (x + 5)² = x² + 25). Then the children's tatami SHRINKS by 3 on two sides: he lays a red FILM on each strip that
 * leaves; the films OVERLAP on the corner — it is taken off twice, so it is put back once: (x − 3)² = x² − 6x + 9.
 * PRÉVOIR (other squares: the number of x typed with its sign; a new square after a miss), ÉCRIRE (a brevet copy),
 * the window `carres`.
 */
import {
  LOOK,
  RACK,
  T0,
  XU,
  cutSlots,
  cutSvg,
  growSlots,
  growSvg,
  gymSvg,
  personSvg,
  polyTex,
  rackCornerSvg,
  rackStripSvg,
  rackSvg,
  squareOf,
  sumTex,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, clearVerdict, scene } from './common';

/** A strip in the hand lies flat once it is carried lower than the tatami's last metre. */
const flatAt = (y) => y > T0.y + XU - 40;

export default {
  enter(ctx) {
    const T = ctx.story.talk.finale;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: gymSvg() });
    const { sh } = sc;
    const st = {
      mode: 'grow', // 'grow': the square that grows; 'cut': the square that shrinks
      b: S.grow.b,
      laid: {}, // grow: { right, bottom, corner }; cut: { right, bottom }
      rack: false, // the rack's pieces answer the hand
      shown: true, // the rack is in the scene (not while another square is only shown)
      formula: '',
      onLaid: null,
    };
    // what the walk reads (apps/web/e2e/judo-tournament.mjs)
    sh.view.jdState = () => ({ mode: st.mode, b: st.b, laid: { ...st.laid }, rack: st.rack });

    const paint = () => {
      const b = st.b;
      let things = st.shown ? rackSvg() : '';
      things += st.mode === 'grow' ? growSvg({ b, laid: st.laid }) : cutSvg({ b, laid: st.laid });
      things += personSvg(600, 664, { name: 'Mme Marchand', ...LOOK['Mme Marchand'], s: 0.8 });
      things += zeroSvg(70, 690, 0.95);
      sc.set('things', things);
      let pieces = '';
      if (!st.shown) pieces = '';
      else if (st.mode === 'grow') {
        pieces += rackStripSvg(...RACK.strip, b, false, st.rack ? 'strip' : '');
        pieces += rackCornerSvg(...RACK.corner, b, st.rack ? 'corner' : '');
      } else pieces += rackStripSvg(...RACK.strip, b, false, st.rack ? 'film' : '', 'is-film');
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula ? `$${st.formula}$` : '', 480, 26, 'jd-formula');
    };

    // ── the carry: COPIES of the rack's pieces into the outline (grow), films onto the sides (cut) ──
    const free = (id) => {
      if (st.mode === 'grow') {
        const g = growSlots(st.b);
        if (id === 'corner') return st.laid.corner ? [] : [{ c: g.corner, v: 'corner' }];
        return ['right', 'bottom'].filter((s) => !st.laid[s]).map((s) => ({ c: g[s], v: s }));
      }
      const c = cutSlots(st.b);
      return ['right', 'bottom'].filter((s) => !st.laid[s]).map((s) => ({ c: c[s], v: s }));
    };
    carry(ctx, sc, {
      radius: 130,
      copy: () => true,
      piece: (id) => {
        if (!st.rack || !free(id).length) return null;
        if (id === 'corner') return { at: RACK.corner, svg: (x, y) => rackCornerSvg(x, y, st.b) };
        const cls = id === 'film' ? 'is-film' : 'is-add';
        return { at: RACK.strip, svg: (x, y) => rackStripSvg(x, y, st.b, flatAt(y), '', cls) };
      },
      targets: (id) => free(id),
      drop: (_, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        ctx.sfx.tap?.();
        st.laid[slot.v] = true;
        paint();
        ctx.later(() => st.onLaid?.(), 350);
        return true;
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalBuild, done: k > 0 },
          { text: T.goalRead, done: k > 1 },
          { text: T.goalCut, done: k > 2 },
        ],
        'La finale',
      );
    const ask = (q, how) =>
      ctx.el(`<div class="jd-q k2-q" data-jd-q><p>${ctx.tex(q)}</p><small>${ctx.tex(how)}</small></div>`);

    // ── VIVRE: the square of side x + 3, built ──
    const build = (next) => {
      sh.goals(null);
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        st.rack = true;
        paint();
        ctx.say(T.build);
        const go = ctx.button(T.buildBtn, 'fi-built', 'k2-btn--go');
        sh.setDock(ask(T.buildQ, T.buildHow), go);
        let tries = 0;
        go.onclick = () => {
          if (go.disabled) return;
          ctx.touch?.();
          tries += 1;
          const { right, bottom, corner } = st.laid;
          const no =
            !right && !bottom && !corner
              ? T.buildNone
              : !right || !bottom
                ? T.buildNoStrip
                : !corner
                  ? T.buildNoCorner
                  : '';
          if (no) {
            ctx.sfx.bad();
            if (no !== T.buildNone) ctx.learn.miss('middle', {});
            ctx.say(no, 'bad');
            return;
          }
          go.disabled = true;
          st.rack = false;
          paint();
          ctx.sfx.good();
          if (tries === 1) ctx.learn.ok('carres', 'choose');
          goals(1);
          ctx.say(T.buildOk, 'good');
          ctx.afterVoice(next, 600);
        };
      }, 300);
    };

    // ── the big square read: 6 x in the strips, 9 mats in the corner ──
    const read = (next) => {
      const b = st.b;
      askNumber(
        ctx,
        sh,
        {
          q: T.a1Q,
          small: T.a1Small,
          id: 'fi-a1',
          ev: ['carres', 2 * b],
          judge: (v) => (v === 2 * b ? true : { say: T.a1No(v), family: 'middle' }),
        },
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.a0Q,
              small: T.a0Small,
              id: 'fi-a0',
              judge: (v) => (v === b * b ? true : { say: T.a0No(v), family: v === 2 * b ? 'double' : null }),
            },
            () => {
              goals(2);
              st.formula = `(x + ${b})^2 = ${polyTex(squareOf(b))}`;
              paint();
              ctx.say(T.readOk, 'good');
              ctx.afterVoice(next, 700);
            },
          ),
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'fi-dire', list: S.dire, key: 'carres', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── VARIER: Hugo's (x + 5)² = x² + 25 ──
    const hugo = (next) => {
      Object.assign(st, { b: 5, laid: { right: true, bottom: true, corner: true }, shown: false, formula: '' });
      paint();
      sc.set('front', personSvg(760, 664, { name: 'Hugo', ...LOOK.Hugo, s: 0.78 }));
      ctx.say(T.hugo);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.hugoQ, id: 'fi-hugo', list: S.hugoWhy, key: 'carres', form: 'decide' }, () => {
          st.formula = `(x + 5)^2 = ${polyTex(squareOf(5))}`;
          paint();
          ctx.say(T.hugoOk, 'good');
          ctx.afterVoice(() => {
            sc.set('front', '');
            next();
          }, 800);
        });
      }, 400);
    };

    // ── the children's tatami shrinks: two films that overlap on the corner ──
    const cut = (next) => {
      Object.assign(st, { mode: 'cut', b: S.grow.b, laid: {}, rack: true, shown: true, formula: '' });
      paint();
      ctx.say(T.cut);
      sh.setDock(ask(T.cutQ, T.cutHow));
      st.onLaid = () => {
        if (!st.laid.right || !st.laid.bottom) return;
        st.onLaid = null;
        st.rack = false;
        paint();
        const b = st.b;
        ctx.say(T.cutOk, 'good');
        ctx.afterVoice(() => {
          askNumber(
            ctx,
            sh,
            {
              q: T.cutA1Q,
              small: T.cutA1Small,
              id: 'fi-cut-a1',
              judge: (v) => (v === 2 * b ? true : { say: T.cutA1No(v), family: 'middle' }),
            },
            () =>
              askChoice(ctx, sh, { q: T.twiceQ, id: 'fi-twice', list: S.twice, key: 'carres', form: 'vary' }, () => {
                goals(3);
                st.formula = `(x - ${b})^2 = ${polyTex(squareOf(-b))}`;
                paint();
                ctx.say(T.cutDone, 'good');
                ctx.afterVoice(next, 800);
              }),
          );
        }, 500);
      };
    };

    // ── PRÉVOIR: other squares; the number of x typed with its sign ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const right = 2 * c.b;
        const size = Math.abs(c.b);
        Object.assign(st, {
          mode: c.b > 0 ? 'grow' : 'cut',
          b: size,
          laid: {},
          rack: false,
          shown: false,
          formula: '',
        });
        st.formula = `(${sumTex(c.b)})^2`;
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(`(${sumTex(c.b)})^2`),
            small: T.predictSmall,
            id: `fi-pred-${k}`,
            key: 'carres',
            form: 'predict',
            ev: ['carres', right],
            judge: (v) => {
              if (v === right) return true;
              ctx.later(() =>
                ctx.afterVoice(() => {
                  k += 1;
                  deal();
                }, 1200),
              );
              return { say: T.predMiss(v), next: true, family: v === -right ? 'sign' : 'middle' };
            },
          },
          () => {
            st.laid = c.b > 0 ? { right: true, bottom: true, corner: true } : { right: true, bottom: true };
            st.formula = `(${sumTex(c.b)})^2 = ${polyTex(squareOf(c.b))}`;
            paint();
            ctx.say(T.predOk(right), 'good');
            ctx.afterVoice(next, 900);
          },
        );
      };
      sh.goals(null);
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('carres', 'write');
        ctx.windowOf('carres', () => ctx.finish());
      });
    };

    paint();
    beats([build, read, dire, hugo, cut, predict, ecrire]).start();
  },
};
