/**
 * « Le cadre extensible » — place B, « Le cadre raccourci » (P3: develop and reduce with MINUS signs). A customer
 * wants a cake (x + 4) by (x − 1): Mme Petit's frame is set to (x + 4) by x — one too deep. VIVRE: he carries the
 * knife onto the dashed line one from the top; the strip of 1 lifts: its two parts turn RED, −x and −4 — they LEAVE
 * the cake. He carries the strip into the scraps bin. What stays is x² + 4x − x − 4: he TYPES the number of x (3) then
 * the number alone (−4) — a miss is told by HIS number (« avec 5x, la bande serait ajoutée »), it stays. DIRE (a minus
 * sign travels with its term), PRÉVOIR (other short cakes: the number alone typed before the knife passes), VARIER
 * (Hugo's x² + 3x + 4), ÉCRIRE (a brevet copy with brackets after a minus), the window `signes`.
 */
import {
  BIN,
  CAKE,
  KNIFE_HOME,
  LOOK,
  STRIP_AT,
  STRIP_LINE,
  U,
  XU,
  bakerySvg,
  binSvg,
  frameSvg,
  knifeSvg,
  personSvg,
  shortCakeSvg,
  stripSvg,
  sumTex,
  worktopSvg,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, clearVerdict, scene } from './common';

export default {
  enter(ctx) {
    const T = ctx.story.talk.cadre;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: bakerySvg() });
    const { sh } = sc;
    const st = {
      p: S.cake.p, // the frame (x + p) by x; the cake (x + p)(x − 1)
      knife: false,
      cut: false,
      gone: false,
      onCut: null,
      onBin: null,
    };
    // what the walk reads (apps/web/e2e/cake-frame.mjs)
    sh.view.ckState = () => ({ knife: st.knife, cut: st.cut, gone: st.gone, p: st.p });

    const paint = () => {
      const [x0, y0] = [CAKE.x0, CAKE.y0];
      const w = XU + st.p * U;
      let things = worktopSvg(x0 - 70, y0 - 70, w + 110, XU + 110);
      things += frameSvg(st.p, 0, { joints: false });
      things += shortCakeSvg(st.p, { cut: st.cut });
      if (!st.cut) things += `<path d="M${x0 - 22} ${y0 + U}h${w + 44}" class="ck-joint"/>`;
      things += `<text x="${x0 - 50}" y="${y0 + U / 2 + 7}" text-anchor="middle" class="ck-side">1</text>`;
      if (st.gone)
        things += `<text x="${x0 + w / 2}" y="${y0 + XU + 40}" text-anchor="middle" class="ck-side">${sumTex(st.p)} sur x − 1</text>`;
      things += binSvg();
      things += personSvg(600, 664, { name: 'Mme Petit', ...LOOK['Mme Petit'], s: 0.8 });
      things += zeroSvg(70, 690, 0.95);
      sc.set('things', things);
      let pieces = st.knife ? knifeSvg(...KNIFE_HOME, 'knife') : '';
      if (st.cut && !st.gone) pieces += stripSvg(...STRIP_AT(st.p), st.p, 'strip');
      sc.set('pieces', pieces);
    };

    // ── the carry: the knife onto the dashed line; the strip into the bin ──
    carry(ctx, sc, {
      radius: 120,
      piece: (id) => {
        if (id === 'knife' && st.knife) return { at: KNIFE_HOME, svg: (x, y) => knifeSvg(x, y) };
        if (id === 'strip' && st.cut && !st.gone) return { at: STRIP_AT(st.p), svg: (x, y) => stripSvg(x, y, st.p) };
        return null;
      },
      targets: (id) => (id === 'knife' ? [{ c: STRIP_LINE(st.p) }] : [{ c: BIN }]),
      drop: (id) => {
        ctx.touch?.();
        clearVerdict(ctx);
        ctx.sfx.tap?.();
        if (id === 'knife') {
          st.knife = false;
          st.cut = true;
          paint();
          ctx.later(() => st.onCut?.(), 350);
          return true;
        }
        st.gone = true;
        paint();
        ctx.later(() => st.onBin?.(), 350);
        return true;
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalCut, done: k > 0 },
          { text: T.goalBin, done: k > 1 },
          { text: T.goalRead, done: k > 2 },
        ],
        'Le cadre raccourci',
      );
    const ask = (q, how) =>
      ctx.el(`<div class="ck-q k2-q" data-ck-q><p>${ctx.tex(q)}</p><small>${ctx.tex(how)}</small></div>`);

    // ── VIVRE: the strip of 1 cut off and thrown ──
    const live = (next) => {
      sh.goals(null);
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        st.knife = true;
        paint();
        ctx.say(T.cut);
        sh.setDock(ask(T.cutQ, T.cutHow));
        st.onCut = () => {
          st.onCut = null;
          goals(1);
          ctx.say(T.strip);
          sh.setDock(ask(T.binQ, T.binHow));
          st.onBin = () => {
            st.onBin = null;
            goals(2);
            ctx.say(T.binOk, 'good');
            ctx.afterVoice(next, 600);
          };
        };
      }, 300);
    };

    // ── what stays, read: x² + 3x − 4 ──
    const read = (next) => {
      const p = st.p;
      askNumber(
        ctx,
        sh,
        {
          q: T.a1Q,
          small: T.a1Small,
          id: 'ca-a1',
          ev: ['signes', p - 1],
          judge: (v) =>
            v === p - 1 ? true : { say: T.a1No(v), family: v === p + 1 ? 'sign' : v === p ? 'cross' : null },
        },
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.a0Q,
              small: T.a0Small,
              id: 'ca-a0',
              judge: (v) => (v === -p ? true : { say: T.a0No(v), family: v === p ? 'sign' : null }),
            },
            (_, first) => {
              if (first) ctx.learn.ok('signes', 'choose');
              goals(3);
              ctx.say(T.readOk, 'good');
              ctx.afterVoice(next, 700);
            },
          ),
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'ca-dire', list: S.dire, key: 'signes', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: other products with a minus; the number alone typed ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const right = c.p * c.q;
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(`(${sumTex(c.p)})(${sumTex(c.q)})`),
            small: T.predictSmall,
            id: `ca-pred-${k}`,
            key: 'signes',
            form: 'predict',
            ev: ['signes', right],
            judge: (v) => {
              if (v === right) return true;
              ctx.later(() =>
                ctx.afterVoice(() => {
                  k += 1;
                  deal();
                }, 1200),
              );
              return { say: T.predMiss(v), next: true, family: v === -right ? 'sign' : 'cross' };
            },
          },
          () => {
            ctx.say(T.predOk(right), 'good');
            ctx.afterVoice(next, 900);
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: Hugo's x² + 3x + 4 ──
    const hugo = (next) => {
      sc.set('front', personSvg(720, 664, { name: 'Hugo', ...LOOK.Hugo, s: 0.78 }));
      ctx.say(T.hugo);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.hugoQ, id: 'ca-hugo', list: S.hugoWhy, key: 'signes', form: 'decide' }, () => {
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
        if (first) ctx.learn.ok('signes', 'write');
        ctx.windowOf('signes', () => ctx.finish());
      });
    };

    paint();
    beats([live, read, dire, predict, hugo, ecrire]).start();
  },
};
